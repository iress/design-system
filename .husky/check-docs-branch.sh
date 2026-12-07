#!/bin/sh
# Checks the links in docs/ point at the right branch before a push.
#
# The guidelines build records the branch its Storybook and GitHub links point
# at in docs/build-branch.txt. Reads the refs being pushed on stdin, as git
# passes them to pre-push ("<local ref> <local sha> <remote ref> <remote sha>").
#
# - Pushing to main: docs/ must be built for main.
# - A push that changes docs/ (DOCS_PUSHED is non-empty): docs/ must be built
#   for the branch being pushed to, or for main (the rebuild before merging).
#
# Other pushes are left alone, so unrelated branches don't need a docs/ rebuild.

ZERO_SHA=0000000000000000000000000000000000000000

while read -r _LOCAL_REF LOCAL_SHA REMOTE_REF _REMOTE_SHA; do
  case "$REMOTE_REF" in refs/heads/*) ;; *) continue ;; esac
  [ "$LOCAL_SHA" = "$ZERO_SHA" ] && continue
  TARGET=${REMOTE_REF#refs/heads/}
  [ "$TARGET" = "main" ] || [ -n "$DOCS_PUSHED" ] || continue

  BUILT_FOR=$(git show "$LOCAL_SHA:docs/build-branch.txt" 2>/dev/null | tr -d '[:space:]')
  [ -z "$BUILT_FOR" ] && continue

  if [ "$BUILT_FOR" != "$TARGET" ] && [ "$BUILT_FOR" != "main" ]; then
    echo ""
    echo "❌ docs/ links point at '$BUILT_FOR', but you're pushing to '$TARGET'."
    echo "   Fix: VITE_STORYBOOK_BRANCH=$TARGET yarn workspace @iress/ids-guidelines run build"
    echo "   and commit docs/."
    echo ""
    exit 1
  fi
  echo "✅ docs/ links point at '$BUILT_FOR' (pushing to '$TARGET')"
done

exit 0
