#!/bin/bash
set -e

# Prints the "## Release notes" (or "## Release note") section of a pull
# request description read from stdin, without the heading, HTML comments or
# surrounding blank lines.
# Prints nothing if the section is missing or empty (eg. only the template's
# comment is left).
#
# Usage: gh pr view 123 --json body --jq .body | release-notes-section.sh

perl -0777 -ne '
  s/\r\n/\n/g;
  s/<!--.*?-->//gs;
  if (/^##[ \t]+Release notes?[ \t]*\n(.*?)(?=^##[ \t]|\z)/ims) {
    my $section = $1;
    $section =~ s/\A\s+|\s+\z//g;
    print "$section\n" if length $section;
  }
'
