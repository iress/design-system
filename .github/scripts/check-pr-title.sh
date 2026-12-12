#!/bin/bash
set -e

# Checks a pull request title follows Conventional Commits, as the squash
# commit and the release notes use it: type(scope): description
#
# Usage: check-pr-title.sh "fix(components): IressAlert - wrap long headings"
#
# - type: feat, fix, perf, refactor, docs, build, test, ci, style, chore or revert
# - scope (optional): a package or app folder name (eg. components, tokens,
#   guidelines), e2e, deps, deps-dev or ci. Separate several with commas.
# - `!` after the type or scope marks a breaking change.
# - feat, fix and perf are for published packages, as they appear in package
#   release notes and imply a version bump. Changes only to the guidelines
#   site use docs(guidelines), and to the cross-browser tests test(e2e).

TITLE=$1
REPO_ROOT=$(cd "$(dirname "$0")/../.." && pwd)
TYPES='feat|fix|perf|refactor|docs|build|test|ci|style|chore|revert'
SCOPES=$(
  {
    find "$REPO_ROOT/packages" "$REPO_ROOT/apps" -mindepth 1 -maxdepth 1 -type d -exec basename {} \;
    printf '%s\n' e2e deps deps-dev ci
  } | sort -u
)

fail() {
  echo "❌ $1"
  echo ""
  echo "Pull request titles use Conventional Commits: type(scope): description"
  echo "  eg. fix(components): IressAlert - wrap long headings"
  echo "      docs: describe the release flow"
  echo ""
  echo "Types: ${TYPES//|/, }"
  echo "Scopes (optional): $(echo "$SCOPES" | paste -sd ',' - | sed 's/,/, /g')"
  echo "Add ! before the colon for a breaking change, eg. feat(tokens)!: rename spacing tokens"
  exit 1
}

if [[ ! "$TITLE" =~ ^($TYPES)(\(([^\)]+)\))?(!)?:\ [^[:space:]] ]]; then
  fail "\"$TITLE\" does not match type(scope): description."
fi

TYPE=${BASH_REMATCH[1]}
SCOPE_LIST=${BASH_REMATCH[3]}
if [ -n "$SCOPE_LIST" ]; then
  IFS=',' read -ra TITLE_SCOPES <<< "$SCOPE_LIST"
  for SCOPE in "${TITLE_SCOPES[@]}"; do
    SCOPE=$(echo "$SCOPE" | tr -d '[:space:]')
    if ! echo "$SCOPES" | grep -qxF -- "$SCOPE"; then
      fail "\"$SCOPE\" is not a valid scope. For a component, name it in the description instead, eg. fix(components): IressButton - …"
    fi
  done
fi

# The type to use for a scope that isn't a published package, or nothing
unpublished_type() {
  case $1 in
    guidelines) echo docs ;;
    e2e) echo test ;;
  esac
}

if [[ "$TYPE" =~ ^(feat|fix|perf)$ ]] && [ -n "$SCOPE_LIST" ]; then
  SUGGESTED=''
  for SCOPE in "${TITLE_SCOPES[@]}"; do
    SCOPE=$(echo "$SCOPE" | tr -d '[:space:]')
    SCOPE_TYPE=$(unpublished_type "$SCOPE")
    # A published package in the scopes makes the type fine
    if [ -z "$SCOPE_TYPE" ]; then SUGGESTED=''; break; fi
    SUGGESTED=${SUGGESTED:-$SCOPE_TYPE}
  done
  if [ -n "$SUGGESTED" ]; then
    fail "$TYPE is for published packages, but ($SCOPE_LIST) isn't one. Use $SUGGESTED($SCOPE_LIST): instead, so it doesn't appear as a $TYPE in package release notes."
  fi
fi

echo "✅ \"$TITLE\""
