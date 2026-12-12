#!/bin/bash
set -e

# Groups the pull requests in GitHub's generated release notes (read from
# stdin) by their Conventional Commits type, and leaves out maintenance ones
# (chore, ci, test and style) with a count instead.
#
# Usage: group-release-notes.sh < generated.md
#        group-release-notes.sh --pull-requests < generated.md
#
# With --pull-requests it prints the numbers of the pull requests the notes
# keep, one per line, for reading their "Release notes" sections.

MODE=${1:-notes}

awk -v mode="$MODE" '
  function type_of(title) {
    if (match(title, /^(feat|fix|perf|refactor|docs|build|test|ci|style|chore|revert)(\([^)]*\))?!?: /)) {
      if (title ~ /^[a-z]+(\([^)]*\))?!: /) return "breaking"
      split(title, parts, /[(!:]/)
      return parts[1]
    }
    return "other"
  }

  BEGIN {
    order = "breaking feat fix perf docs build refactor revert other"
    heading["breaking"] = "### ⚠️ Breaking changes"
    heading["feat"] = "### 🚀 Features"
    heading["fix"] = "### 🐛 Fixes"
    heading["perf"] = "### ⚡ Performance"
    heading["docs"] = "### 📚 Documentation"
    heading["build"] = "### 🔧 Build and refactoring"
    heading["refactor"] = heading["build"]
    heading["revert"] = heading["build"]
    heading["other"] = "### Other changes"
    maintenance["chore"] = maintenance["ci"] = maintenance["test"] = maintenance["style"] = 1
  }

  # The generated list: "* <title> by @<author> in <pull request URL>"
  in_list && /^\* / {
    item = substr($0, 3)
    type = type_of(item)
    if (type in maintenance) { skipped++; next }
    items[type] = items[type] $0 "\n"
    kept++
    if (match($0, /\/pull\/[0-9]+$/)) numbers = numbers substr($0, RSTART + 6) "\n"
    next
  }
  in_list && NF { in_list = 0; after = after $0 "\n"; next }
  in_list { next }
  /^## What.s Changed/ { in_list = 1; seen_list = 1; next }
  { if (seen_list) after = after $0 "\n"; else before = before $0 "\n" }

  END {
    if (mode == "--pull-requests") { printf "%s", numbers; exit }
    printf "%s", before
    if (seen_list) {
      print "## What'"'"'s Changed"
      print ""
      n = split(order, types, " ")
      for (i = 1; i <= n; i++) {
        t = types[i]
        if (!(t in items) || (heading[t] in printed)) continue
        print heading[t]
        print ""
        # build, refactor and revert share one heading
        for (j = i; j <= n; j++) if (heading[types[j]] == heading[t]) printf "%s", items[types[j]]
        printed[heading[t]] = 1
        print ""
      }
      if (!kept) print "Maintenance only: dependency updates, CI, tests and formatting."
      else if (skipped) printf "Also includes %d maintenance pull request%s (dependency updates, CI, tests and formatting).\n", skipped, (skipped == 1 ? "" : "s")
      if (skipped || !kept) print ""
    }
    printf "%s", after
  }
'
