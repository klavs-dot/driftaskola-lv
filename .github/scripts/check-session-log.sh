#!/bin/sh
# Session log check for pull requests.
#
# Reads the changed files of a pull request from stdin, one per line:
#   <status><TAB><filename><TAB><previous filename or empty>
# This is the format the workflow .github/workflows/session-log.yml produces.
#
# Fails when a file outside docs/ changed and no new file was added in docs/log/.

set -u

TAB=$(printf '\t')
outside=0
outside_list=""
logs=""

while IFS="$TAB" read -r status filename previous || [ -n "${filename:-}" ]; do
  [ -n "${filename:-}" ] || continue
  for path in "$filename" "${previous:-}"; do
    case "$path" in
      "" | docs/*) ;;
      *)
        outside=$((outside + 1))
        if [ "$outside" -le 20 ]; then
          outside_list="$outside_list  $path
"
        fi
        ;;
    esac
  done
  if [ "$status" = added ]; then
    case "$filename" in
      docs/log/TEMPLATE.md) ;;
      docs/log/*)
        logs="$logs  $filename
"
        case "$filename" in
          docs/log/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9]-?*.md) ;;
          *) echo "::warning file=$filename::Session log name should be docs/log/YYYY-MM-DD-HHMM-agent-topic.md" ;;
        esac
        ;;
    esac
  fi
  filename=""
  previous=""
done

if [ "$outside" -eq 0 ]; then
  echo "Only files in docs/ changed. A session log is not required."
  exit 0
fi

if [ -n "$logs" ]; then
  echo "Files outside docs/ changed. New session log:"
  printf '%s' "$logs"
  exit 0
fi

echo "::error::Files outside docs/ changed, but no new session log was added in docs/log/."
echo "Changed paths outside docs/ (up to 20):"
printf '%s' "$outside_list"
echo "Add docs/log/YYYY-MM-DD-HHMM-agent-topic.md based on docs/log/TEMPLATE.md, or ask a maintainer to add the label skip-log."
exit 1
