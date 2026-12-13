#!/bin/bash
set -e

# Creates one GitHub release for the packages published together, and a git
# tag for each package.
#
# Usage: create-releases.sh "<package>|<version>|<is-prerelease>[|<target-sha>];..."
#
# The release is on the tag of the main package published (components, then
# tokens, then theme-preset, then the first given), and lists every package.
# The other packages get their tags only, so there is one release (and one
# notification) per publish, and Renovate and Dependabot still find the
# release notes of the packages consumers upgrade most. Packages published from
# different commits get a release each.
#
# In GitHub Actions each release targets GITHUB_SHA. To create releases from
# your own machine (for example when the workflow was blocked), add the commit
# that published each version as a fourth field, or set GITHUB_SHA:
#
#   GH_TOKEN=... .github/scripts/create-releases.sh "@iress-oss/ids-components|6.7.0|false|de7527ce"
#
# Releases and tags that already exist are skipped, so the script is safe to
# re-run.
#
# The notes are GitHub's generated list of pull requests, grouped by their
# Conventional Commits type without maintenance ones (chore, ci, test, style),
# with any "Release notes" sections from their descriptions added at the top.
# To see a release's notes without creating it, set DRY_RUN=1 (this also works
# for releases that already exist):
#
#   DRY_RUN=1 .github/scripts/create-releases.sh "@iress-oss/ids-components|6.7.3|false|<sha>"

RELEASE_INFO=$1

if [ -z "$RELEASE_INFO" ]; then
  echo "❌ Error: no release info given."
  echo "   Usage: $0 \"<package>|<version>|<is-prerelease>[|<target-sha>];...\""
  exit 1
fi

# Writes to the job summary in GitHub Actions, and to stdout locally
summary() {
  if [ -n "$GITHUB_STEP_SUMMARY" ]; then
    echo "$1" >> "$GITHUB_STEP_SUMMARY"
  else
    echo "$1"
  fi
}

# The highest existing tag for a package that sorts before the given version.
# "~" sorts before everything in `sort -V`, so 6.0.0-beta.9 sorts before 6.0.0.
previous_tag() {
  local package=$1 version=$2
  { git tag -l "${package}@*"; echo "${package}@${version}"; } |
    sed "s|^${package}@||" | sed 's/-/~/' | sort -V -u | sed 's/~/-/' |
    awk -v current="$version" '$0 == current { print prev; exit } { prev = $0 }' |
    sed "/./s|^|${package}@|"
}

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
REPOSITORY="${GITHUB_REPOSITORY:-$(gh repo view --json nameWithOwner --jq .nameWithOwner)}"

# GitHub's generated release notes: the pull requests merged since the previous tag
generated_notes() {
  local tag=$1 target=$2 previous=$3
  local args=(-f "tag_name=$tag" -f "target_commitish=$target")
  if [ -n "$previous" ]; then args+=(-f "previous_tag_name=$previous"); fi
  gh api "repos/${REPOSITORY}/releases/generate-notes" "${args[@]}" --jq .body
}

# The "Release notes" sections of the given pull requests. Best effort: a pull
# request that can't be read is skipped with a warning, so the release is
# still created.
upgrade_notes() {
  local numbers=$1 number pr title section
  for number in $(echo "$numbers" | sort -n -u); do
    # One call per pull request: the title (never multi-line), then the description
    if ! pr=$(gh pr view "$number" --repo "$REPOSITORY" --json title,body --jq '.title + "\n" + .body' 2>&1); then
      echo "::warning::Could not read #$number for its release notes: $pr" >&2
      continue
    fi
    title=${pr%%$'\n'*}
    section=$(echo "${pr#*$'\n'}" | bash "$SCRIPT_DIR/release-notes-section.sh")
    if [ -n "$section" ]; then
      echo "### $title (#$number)"
      echo ""
      echo "$section"
      echo ""
    fi
  done
}

# Reports a release or tag that could not be created. The caller adds the
# packages to MISSING, for the job summary, and their whole commit's packages
# to RETRY: re-running only a missing tag would make that package the main one
# and create a second release.
record_failure() {
  local output=$1 label=$2
  echo "$output"
  if echo "$output" | grep -q "IP allow list"; then
    echo "::error::The iress organisation's IP allow list blocked $label. Check this job ran on the iress-actions-runners group, or create the release from an allowed machine (see the job summary)."
  else
    echo "::error::Failed to create $label."
  fi
}

# Lower is more important. The release is on the most important package's tag.
package_rank() {
  case $1 in
    @iress-oss/ids-components) echo 1 ;;
    @iress-oss/ids-tokens) echo 2 ;;
    @iress-oss/ids-theme-preset) echo 3 ;;
    *) echo 9 ;;
  esac
}

# Whether a version is the highest stable version of a package, counting its
# existing tags and every version being released, so a 5.x release doesn't
# become "Latest" over 6.x, and nor does 6.7.4 when backfilling 6.7.5 first.
is_highest_version() {
  local package=$1 version=$2 highest entry name other
  highest=$({
    git tag -l "${package}@*" | sed "s|^${package}@||"
    for entry in "${ENTRIES[@]}"; do
      IFS='|' read -r name other _ _ <<< "$entry"
      if [ "$name" = "$package" ]; then echo "$other"; fi
    done
    echo "$version"
  } | grep -v -- '-' | sort -V | tail -1)
  [ "$highest" = "$version" ]
}

tag_exists() {
  gh api "repos/${REPOSITORY}/git/ref/tags/$1" > /dev/null 2>&1
}

# Creates the release for entries published from one commit
release_commit() {
  local target=$1
  shift
  local entries=("$@") entry package version is_prerelease best_rank=99 rank
  local main_package main_version main_prerelease

  for entry in "${entries[@]}"; do
    IFS='|' read -r package version is_prerelease _ <<< "$entry"
    rank=$(package_rank "$package")
    if [ "$rank" -lt "$best_rank" ]; then
      best_rank=$rank
      main_package=$package main_version=$version main_prerelease=$is_prerelease
    fi
  done

  local tag_name="${main_package}@${main_version}"
  local release_type="Release" flags=()
  if [ "$main_prerelease" = "true" ]; then
    release_type="Pre-release"
    flags+=(--prerelease)
  fi
  # Only the highest stable components version is "Latest", whichever package
  # was released last
  if [ "$main_package" = "@iress-oss/ids-components" ] &&
    [ "$main_prerelease" != "true" ] &&
    is_highest_version "$main_package" "$main_version"; then
    flags+=(--latest)
  else
    flags+=(--latest=false)
  fi

  if [ -z "$DRY_RUN" ] && gh release view "$tag_name" > /dev/null 2>&1; then
    echo "  ⏭️  $tag_name already has a release, skipping"
  else
    echo "Creating release for $tag_name..."
    local previous notes_file raw_notes generated upgrade
    previous=$(previous_tag "$main_package" "$main_version")
    notes_file=$(mktemp)
    {
      echo "**$release_type** of \`$main_package\` version \`$main_version\`"
      if [ ${#entries[@]} -gt 1 ]; then
        echo ""
        echo "## Packages"
        echo ""
        echo "| Package | Version |"
        echo "| --- | --- |"
        # The main package first
        for entry in "${entries[@]}"; do
          IFS='|' read -r package version _ _ <<< "$entry"
          echo "$([ "$package" = "$main_package" ] && echo 0 || echo 1)|$package|$version"
        done | sort -t '|' -k1,1 -k2,2 | while IFS='|' read -r _ package version; do
          echo "| [\`$package\`](https://www.npmjs.com/package/${package}/v/${version}) | \`$version\` |"
        done
      fi
      echo ""
      echo "## Installation"
      echo ""
      echo "\`\`\`bash"
      echo "npm install ${main_package}@${main_version}"
      echo "\`\`\`"
      echo ""
      echo "📦 [View on npm](https://www.npmjs.com/package/${main_package}/v/${main_version})"
      echo ""
      echo "---"
    } > "$notes_file"

    if [ -n "$previous" ]; then
      echo "  Generating release notes from $previous to $target..."
    else
      echo "  First release - generating notes..."
    fi

    # Grouped by type, without maintenance pull requests (chore, ci, test, style)
    if ! raw_notes=$(generated_notes "$tag_name" "$target" "$previous" 2>&1); then
      record_failure "$raw_notes" "the release for $tag_name"
      MISSING+=("${entries[@]}")
      RETRY+=("${entries[@]}")
      rm -f "$notes_file"
      return
    fi
    generated=$(echo "$raw_notes" | bash "$SCRIPT_DIR/group-release-notes.sh")
    upgrade=$(upgrade_notes "$(echo "$raw_notes" | bash "$SCRIPT_DIR/group-release-notes.sh" --pull-requests)")
    {
      if [ -n "$upgrade" ]; then
        echo ""
        echo "## ⚠️ Upgrade notes"
        echo ""
        echo "$upgrade"
        echo ""
        echo "---"
      fi
      echo ""
      echo "$generated"
    } >> "$notes_file"

    if [ -n "$DRY_RUN" ]; then
      echo "  DRY_RUN: notes for $tag_name (${flags[*]}):"
      echo ""
      cat "$notes_file"
      echo ""
    elif output=$(gh release create "$tag_name" \
      --title "$main_package $main_version" \
      --notes-file "$notes_file" \
      "${flags[@]}" \
      --target "$target" 2>&1); then
      echo "  ✅ Created release and tag: $tag_name"
    else
      record_failure "$output" "the release for $tag_name"
      MISSING+=("${entries[@]}")
      RETRY+=("${entries[@]}")
      rm -f "$notes_file"
      return
    fi
    rm -f "$notes_file"
  fi

  # The other packages get their tags only. The refs API needs the full SHA.
  local sha output retry=""
  for entry in "${entries[@]}"; do
    IFS='|' read -r package version _ _ <<< "$entry"
    [ "$package" = "$main_package" ] && continue
    tag_name="${package}@${version}"
    if [ -n "$DRY_RUN" ]; then
      echo "  DRY_RUN: would tag $tag_name"
    elif tag_exists "$tag_name"; then
      echo "  ⏭️  $tag_name already exists, skipping"
    elif ! sha=$(git rev-parse --verify "${target}^{commit}" 2>&1) ||
      ! output=$(gh api "repos/${REPOSITORY}/git/refs" \
        -f "ref=refs/tags/${tag_name}" -f "sha=${sha}" 2>&1); then
      record_failure "${output:-$sha}" "the tag $tag_name"
      MISSING+=("$entry")
      retry=1
    else
      echo "  ✅ Created tag: $tag_name"
    fi
  done
  # The release exists, so re-running the whole commit only adds missing tags
  if [ -n "$retry" ]; then RETRY+=("${entries[@]}"); fi
}

echo "Creating GitHub releases and tags..."

IFS=';' read -ra RELEASES <<< "$RELEASE_INFO"
MISSING=()
RETRY=()
ENTRIES=()
TARGETS=()

for RELEASE_ENTRY in "${RELEASES[@]}"; do
  if [ -z "$RELEASE_ENTRY" ]; then continue; fi

  IFS='|' read -r PACKAGE VERSION IS_PRERELEASE TARGET_SHA <<< "$RELEASE_ENTRY"
  TARGET_SHA="${TARGET_SHA:-$GITHUB_SHA}"

  if [ -z "$TARGET_SHA" ]; then
    echo "❌ Error: no target commit for ${PACKAGE}@${VERSION}. Add it as a fourth field or set GITHUB_SHA."
    exit 1
  fi

  ENTRIES+=("${PACKAGE}|${VERSION}|${IS_PRERELEASE}|${TARGET_SHA}")
  case " ${TARGETS[*]} " in
    *" $TARGET_SHA "*) ;;
    *) TARGETS+=("$TARGET_SHA") ;;
  esac
done

# One release per commit: normally every package was published from one
for TARGET in "${TARGETS[@]}"; do
  GROUP=()
  for ENTRY in "${ENTRIES[@]}"; do
    [ "${ENTRY##*|}" = "$TARGET" ] && GROUP+=("$ENTRY")
  done
  release_commit "$TARGET" "${GROUP[@]}"
done

if [ ${#MISSING[@]} -gt 0 ]; then
  RETRY_INFO=$(IFS=';'; echo "${RETRY[*]}")
  summary "## ❌ GitHub releases not created"
  summary ""
  summary "The packages are published to npm, but these GitHub releases or tags are missing:"
  summary ""
  for ENTRY in "${MISSING[@]}"; do
    IFS='|' read -r PACKAGE VERSION _ TARGET <<< "$ENTRY"
    summary "- \`${PACKAGE}@${VERSION}\` (commit \`${TARGET}\`)"
  done
  summary ""
  summary "Create them from a machine on the organisation's IP allow list:"
  summary ""
  summary '```bash'
  summary "git fetch --tags && .github/scripts/create-releases.sh \"${RETRY_INFO}\""
  summary '```'
  exit 1
fi

if [ -n "$DRY_RUN" ]; then
  echo "DRY_RUN: no releases were created"
else
  echo "✅ All GitHub releases created successfully"
fi
