#!/usr/bin/env bash
# Publishes the guidelines site to the gh-pages branch, which GitHub Pages
# serves. main is served at the site root, and every other branch at
# preview/<branch-slug>/.
#
# Usage:
#   publish-guidelines.sh base <branch>               # prints the site's base path
#   publish-guidelines.sh publish <branch> <site-dir> # adds or replaces a site
#   publish-guidelines.sh remove <branch>             # removes a branch preview
#
# Run it from a checkout of this repository that can push (in CI, the
# workflow's GITHUB_TOKEN). publish prints the site URL as `url=<url>`, and
# appends it to $GITHUB_OUTPUT when that is set.
#
# gh-pages is kept to a single commit, so old builds don't pile up in the
# repository. Each update replaces that commit with --force-with-lease, and
# starts again if another job updated gh-pages in the meantime.

set -euo pipefail

PAGES_BRANCH=${PAGES_BRANCH:-gh-pages}
SITE_URL=${SITE_URL:-https://iress.github.io/design-system}
BASE_PATH=/design-system
MAX_ATTEMPTS=5

ACTION=${1:-}
BRANCH=${2:-}
SITE_DIR=${3:-}

usage() {
  sed -n '7,9p' "$0" | sed 's/^# *//' >&2
  exit 2
}

[ -n "$ACTION" ] && [ -n "$BRANCH" ] || usage

# Same slug as the Storybook branch in apps/guidelines/vite.config.ts.
slug() {
  printf '%s' "$1" | sed 's/[^a-zA-Z0-9-]/-/g'
}

if [ "$BRANCH" = "main" ]; then
  TARGET=""
else
  TARGET="preview/$(slug "$BRANCH")"
fi

case "$ACTION" in
  base)
    echo "${BASE_PATH}/${TARGET:+$TARGET/}"
    exit 0
    ;;
  publish)
    [ -n "$SITE_DIR" ] && [ -f "$SITE_DIR/index.html" ] || {
      echo "::error::No built site at '$SITE_DIR'" >&2
      exit 1
    }
    SITE_DIR=$(cd "$SITE_DIR" && pwd)
    ;;
  remove)
    [ -n "$TARGET" ] || {
      echo "::error::Refusing to remove the main site" >&2
      exit 1
    }
    ;;
  *)
    usage
    ;;
esac

WORK=$(mktemp -d)
cleanup() {
  git worktree remove --force "$WORK" >/dev/null 2>&1 || rm -rf "$WORK"
}
trap cleanup EXIT

export GIT_AUTHOR_NAME='github-actions[bot]'
export GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com'
export GIT_COMMITTER_NAME=$GIT_AUTHOR_NAME
export GIT_COMMITTER_EMAIL=$GIT_AUTHOR_EMAIL

# Checks out the current gh-pages into $WORK and sets LEASE to its commit
# (empty when gh-pages doesn't exist yet).
checkout_pages() {
  git worktree remove --force "$WORK" >/dev/null 2>&1 || true
  rm -rf "$WORK"
  if git fetch --quiet --no-tags --depth=1 origin "$PAGES_BRANCH" 2>/dev/null; then
    LEASE=$(git rev-parse FETCH_HEAD)
    git worktree add --quiet --detach "$WORK" "$LEASE"
  else
    LEASE=""
    git worktree add --quiet --detach "$WORK"
    git -C "$WORK" rm -rfq --ignore-unmatch .
  fi
}

# Applies this change to the files in $WORK.
apply_change() {
  if [ -z "$TARGET" ]; then
    # main: replace everything except the branch previews.
    find "$WORK" -mindepth 1 -maxdepth 1 ! -name .git ! -name preview \
      -exec rm -rf {} +
    cp -R "$SITE_DIR"/. "$WORK"/
  else
    rm -rf "${WORK:?}/$TARGET"
    if [ "$ACTION" = "publish" ]; then
      mkdir -p "$WORK/$TARGET"
      cp -R "$SITE_DIR"/. "$WORK/$TARGET"/
    fi
  fi
  # Stop Pages running Jekyll, which skips files starting with an underscore.
  touch "$WORK/.nojekyll"
}

ATTEMPT=1
while :; do
  checkout_pages
  apply_change
  git -C "$WORK" add -A

  if [ -n "$LEASE" ] && git -C "$WORK" diff --cached --quiet "$LEASE"; then
    echo "gh-pages already up to date for $BRANCH"
    break
  fi

  TREE=$(git -C "$WORK" write-tree)
  COMMIT=$(git -C "$WORK" commit-tree "$TREE" \
    -m "Guidelines: $ACTION ${TARGET:-main site} ($BRANCH @ ${GITHUB_SHA:-local})")

  if git push --quiet --force-with-lease="refs/heads/$PAGES_BRANCH:$LEASE" \
    origin "$COMMIT:refs/heads/$PAGES_BRANCH"; then
    echo "✅ $PAGES_BRANCH updated: $ACTION ${TARGET:-main site}"
    break
  fi

  if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
    echo "::error::Couldn't update $PAGES_BRANCH after $MAX_ATTEMPTS attempts" >&2
    exit 1
  fi
  echo "gh-pages changed while updating it, trying again ($ATTEMPT/$MAX_ATTEMPTS)"
  ATTEMPT=$((ATTEMPT + 1))
  sleep $((ATTEMPT * 2))
done

if [ "$ACTION" = "publish" ]; then
  URL="${SITE_URL}/${TARGET:+$TARGET/}"
  echo "url=$URL"
  [ -n "${GITHUB_OUTPUT:-}" ] && echo "url=$URL" >>"$GITHUB_OUTPUT"
fi
exit 0
