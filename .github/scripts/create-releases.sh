#!/bin/bash
set -e

# Creates a GitHub release and tag for each published package.
#
# Usage: create-releases.sh "<package>|<version>|<is-prerelease>[|<target-sha>];..."
#
# In GitHub Actions each release targets GITHUB_SHA. To create releases from
# your own machine (for example when the workflow was blocked), add the commit
# that published each version as a fourth field, or set GITHUB_SHA:
#
#   GH_TOKEN=... .github/scripts/create-releases.sh "@iress-oss/ids-components|6.7.0|false|de7527ce"
#
# Releases that already exist are skipped, so the script is safe to re-run.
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

# Records a release that could not be created, so the job summary lists it
# with a retry command, and the other packages still get theirs.
record_failure() {
  local output=$1
  echo "$output"
  FAILED+=("${PACKAGE}|${VERSION}|${IS_PRERELEASE}|${TARGET_SHA}")
  if echo "$output" | grep -q "IP allow list"; then
    echo "::error::The iress organisation's IP allow list blocked $TAG_NAME. Check this job ran on the iress-actions-runners group, or create the release from an allowed machine (see the job summary)."
  else
    echo "::error::Failed to create the release for $TAG_NAME."
  fi
}

echo "Creating GitHub releases and tags..."

IFS=';' read -ra RELEASES <<< "$RELEASE_INFO"
FAILED=()

for RELEASE_ENTRY in "${RELEASES[@]}"; do
  if [ -z "$RELEASE_ENTRY" ]; then continue; fi

  IFS='|' read -r PACKAGE VERSION IS_PRERELEASE TARGET_SHA <<< "$RELEASE_ENTRY"
  TAG_NAME="${PACKAGE}@${VERSION}"
  TARGET_SHA="${TARGET_SHA:-$GITHUB_SHA}"

  if [ -z "$TARGET_SHA" ]; then
    echo "❌ Error: no target commit for $TAG_NAME. Add it as a fourth field or set GITHUB_SHA."
    exit 1
  fi

  if [ -z "$DRY_RUN" ] && gh release view "$TAG_NAME" > /dev/null 2>&1; then
    echo "  ⏭️  $TAG_NAME already has a release, skipping"
    continue
  fi

  echo "Creating release for $TAG_NAME..."

  if [ "$IS_PRERELEASE" = "true" ]; then
    PRERELEASE_FLAG="--prerelease"
    RELEASE_TYPE="Pre-release"
  else
    PRERELEASE_FLAG=""
    RELEASE_TYPE="Release"
  fi

  PREV_TAG=$(previous_tag "$PACKAGE" "$VERSION")

  NOTES_FILE=$(mktemp)
  {
    echo "**$RELEASE_TYPE** of \`$PACKAGE\` version \`$VERSION\`"
    echo ""
    echo "## Installation"
    echo ""
    echo "\`\`\`bash"
    echo "npm install ${PACKAGE}@${VERSION}"
    echo "\`\`\`"
    echo ""
    echo "📦 [View on npm](https://www.npmjs.com/package/${PACKAGE}/v/${VERSION})"
    echo ""
    echo "---"
  } > "$NOTES_FILE"

  if [ -n "$PREV_TAG" ]; then
    echo "  Generating release notes from $PREV_TAG to $TARGET_SHA..."
  else
    echo "  First release - generating notes..."
  fi

  # Grouped by type, without maintenance pull requests (chore, ci, test, style)
  if ! RAW_NOTES=$(generated_notes "$TAG_NAME" "$TARGET_SHA" "$PREV_TAG" 2>&1); then
    record_failure "$RAW_NOTES"
    rm -f "$NOTES_FILE"
    continue
  fi
  GENERATED=$(echo "$RAW_NOTES" | bash "$SCRIPT_DIR/group-release-notes.sh")
  UPGRADE_NOTES=$(upgrade_notes "$(echo "$RAW_NOTES" | bash "$SCRIPT_DIR/group-release-notes.sh" --pull-requests)")
  {
    if [ -n "$UPGRADE_NOTES" ]; then
      echo ""
      echo "## ⚠️ Upgrade notes"
      echo ""
      echo "$UPGRADE_NOTES"
      echo ""
      echo "---"
    fi
    echo ""
    echo "$GENERATED"
  } >> "$NOTES_FILE"

  if [ -n "$DRY_RUN" ]; then
    echo "  DRY_RUN: notes for $TAG_NAME:"
    echo ""
    cat "$NOTES_FILE"
    echo ""
    rm -f "$NOTES_FILE"
    continue
  fi

  if OUTPUT=$(gh release create "$TAG_NAME" \
    --title "$PACKAGE $VERSION" \
    --notes-file "$NOTES_FILE" \
    $PRERELEASE_FLAG \
    --target "$TARGET_SHA" 2>&1); then
    echo "  ✅ Created release and tag: $TAG_NAME"
  else
    record_failure "$OUTPUT"
  fi
  rm -f "$NOTES_FILE"
done

if [ ${#FAILED[@]} -gt 0 ]; then
  RETRY_INFO=$(IFS=';'; echo "${FAILED[*]}")
  summary "## ❌ GitHub releases not created"
  summary ""
  summary "The packages are published to npm, but these GitHub releases and tags are missing:"
  summary ""
  for ENTRY in "${FAILED[@]}"; do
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
