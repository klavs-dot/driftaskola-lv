#!/bin/sh
# Check whether a task can be taken: no other branch or open pull request has
# claimed it, and all of its dependencies are done.
#
# Usage:
#   sh scripts/task-check.sh T-004    check one task
#   sh scripts/task-check.sh --next   print the next free task number
#
# Exit codes:
#   0  the task is free (or --next printed a number)
#   1  the task is claimed, done, blocked, or its dependencies are not done
#   2  open pull requests could not be checked (no gh/curl, node or network)
#   3  usage error or unknown task

set -u

REPO="${TASK_CHECK_REPO:-klavs-dot/driftaskola-lv}"
REMOTE="${TASK_CHECK_REMOTE:-origin}"
MAIN="refs/remotes/$REMOTE/main"

usage() {
  echo "Usage: sh scripts/task-check.sh T-XXX | --next" >&2
  exit 3
}

[ $# -eq 1 ] || usage
case "$1" in
  --next) MODE=next; ID="" ;;
  T-[0-9][0-9][0-9]) MODE=check; ID=$1 ;;
  *) usage ;;
esac

cd "$(git rev-parse --show-toplevel)" || exit 3

if ! git fetch --quiet --prune "$REMOTE" "+refs/heads/*:refs/remotes/$REMOTE/*"; then
  echo "git fetch failed, so remote branches may be stale." >&2
  exit 2
fi

CURRENT=$(git symbolic-ref --quiet --short HEAD || true)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
TAB=$(printf '\t')

# Print one field of a task file's YAML front matter (task file on stdin).
field() {
  awk -v key="$1" '
    NR == 1 { if ($0 != "---") exit; next }
    $0 == "---" { exit }
    index($0, key ":") == 1 {
      v = substr($0, length(key) + 2)
      gsub(/^[ \t]+|[ \t]+$/, "", v)
      print v
      exit
    }'
}

# GET a GitHub REST API path and print the JSON. Uses gh when it works, else curl.
github_get() {
  if command -v gh >/dev/null 2>&1 && out=$(gh api "$1" 2>/dev/null); then
    printf '%s\n' "$out"
    return 0
  fi
  command -v curl >/dev/null 2>&1 || return 1
  curl -fsSL -H 'Accept: application/vnd.github+json' "https://api.github.com/$1" 2>/dev/null
}

# Print open pull requests as "number<TAB>head branch<TAB>title".
open_prs() {
  command -v node >/dev/null 2>&1 || return 1
  github_get "repos/$REPO/pulls?state=open&per_page=100" > "$TMP/open.json" || return 1
  node -e '
    const prs = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    for (const p of prs) console.log(`${p.number}\t${p.head.ref}\t${p.title}`);
  ' "$TMP/open.json"
}

# Succeed when a branch is merged into main, by Git ancestry or by a merged pull request.
merged() {
  if git rev-parse --verify --quiet "refs/remotes/$REMOTE/$1" >/dev/null &&
    git rev-parse --verify --quiet "$MAIN" >/dev/null &&
    git merge-base --is-ancestor "refs/remotes/$REMOTE/$1" "$MAIN"; then
    return 0
  fi
  command -v node >/dev/null 2>&1 || return 1
  github_get "repos/$REPO/pulls?state=closed&per_page=100&head=${REPO%%/*}:$1" > "$TMP/closed.json" || return 1
  node -e '
    const prs = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    process.exit(prs.some((p) => p.merged_at) ? 0 : 1);
  ' "$TMP/closed.json"
}

remote_refs() {
  git for-each-ref --format='%(refname)' "refs/remotes/$REMOTE/" | grep -v '/HEAD$'
}

if [ "$MODE" = next ]; then
  : > "$TMP/names.txt"
  for ref in $(remote_refs); do
    git ls-tree -r --name-only "$ref" -- docs/tasks/ >> "$TMP/names.txt"
  done
  ls docs/tasks >> "$TMP/names.txt" 2>/dev/null
  git for-each-ref --format='%(refname:short)' "refs/remotes/$REMOTE/" refs/heads/ >> "$TMP/names.txt"
  pr_ok=1
  open_prs >> "$TMP/names.txt" || pr_ok=0
  grep -oiE 'T-[0-9]{3}' "$TMP/names.txt" | cut -c3- |
    awk '{ n = $0 + 0; if (n > max) max = n } END { printf "T-%03d\n", max + 1 }'
  if [ "$pr_ok" -eq 0 ]; then
    echo "Open pull requests were not checked, so the number may already be in use: https://github.com/$REPO/pulls" >&2
    exit 2
  fi
  exit 0
fi

echo "Task $ID (current branch: ${CURRENT:-detached HEAD})"
claimed=0

echo
echo "Task file in remote branches:"
found=0
for ref in $(remote_refs); do
  for f in $(git ls-tree -r --name-only "$ref" -- docs/tasks/ | grep "^docs/tasks/$ID-" || true); do
    found=1
    git show "$ref:$f" > "$TMP/task.md"
    status=$(field status < "$TMP/task.md")
    owner=$(field owner < "$TMP/task.md")
    branch=$(field branch < "$TMP/task.md")
    note=""
    if [ "$status" != todo ] || [ -n "$owner" ]; then
      if [ -n "$CURRENT" ] && [ "$branch" = "$CURRENT" ]; then
        note="  (this branch)"
      else
        note="  <- not available ($status)"
        claimed=1
      fi
    fi
    printf '  %s: status=%s owner=%s branch=%s%s\n' "${ref#refs/remotes/}" "$status" "$owner" "$branch" "$note"
  done
done
[ "$found" -eq 1 ] || echo "  none"

echo
echo "Remote branches named after the task:"
hits=$(git for-each-ref --format='%(refname:short)' "refs/remotes/$REMOTE/" | grep -i -- "$ID" || true)
[ -n "$hits" ] || echo "  none"
for b in $hits; do
  if [ -n "$CURRENT" ] && [ "$b" = "$REMOTE/$CURRENT" ]; then
    echo "  $b  (this branch)"
  else
    echo "  $b  <- claimed"
    claimed=1
  fi
done

echo
echo "Open pull requests that mention the task:"
pr_ok=1
if open_prs > "$TMP/open.tsv"; then
  hits=0
  while IFS="$TAB" read -r num head title; do
    case "$(printf '%s %s' "$head" "$title" | tr '[:lower:]' '[:upper:]')" in
      *"$ID"*)
        hits=1
        if [ -n "$CURRENT" ] && [ "$head" = "$CURRENT" ]; then
          echo "  #$num $head: $title  (this branch)"
        else
          echo "  #$num $head: $title  <- claimed"
          claimed=1
        fi
        ;;
    esac
  done < "$TMP/open.tsv"
  [ "$hits" -eq 1 ] || echo "  none"
else
  pr_ok=0
  echo "  not checked (needs gh or curl, node and network access)"
fi

echo
echo "Dependencies:"
deps_ok=1
task_file=$(ls docs/tasks/"$ID"-*.md 2>/dev/null | head -n 1)
if [ -z "$task_file" ]; then
  if [ "$found" -eq 0 ]; then
    echo "  No task file docs/tasks/$ID-*.md exists here or in any remote branch."
    exit 3
  fi
  echo "  not checked: the task file is not in this working tree"
else
  deps=$(field depends-on < "$task_file" | grep -oE 'T-[0-9]{3}' || true)
  [ -n "$deps" ] || echo "  none"
  for dep in $deps; do
    dep_file=$(ls docs/tasks/"$dep"-*.md 2>/dev/null | head -n 1)
    if [ -z "$dep_file" ]; then
      echo "  $dep: task file not found  <- not done"
      deps_ok=0
      continue
    fi
    dep_status=$(field status < "$dep_file")
    dep_branch=$(field branch < "$dep_file")
    if [ "$dep_status" = done ]; then
      echo "  $dep: done"
    elif [ "$dep_status" = review ] && [ -n "$dep_branch" ] && merged "$dep_branch"; then
      echo "  $dep: review, but $dep_branch is merged into main. Set its status to done in your first commit."
    else
      echo "  $dep: $dep_status  <- not done"
      deps_ok=0
    fi
  done
fi

echo
if [ "$claimed" -eq 1 ] || [ "$deps_ok" -eq 0 ]; then
  echo "RESULT: not available. Take another task."
  exit 1
fi
if [ "$pr_ok" -eq 0 ]; then
  echo "RESULT: unknown. No claim found in branches, but open pull requests were not checked: https://github.com/$REPO/pulls"
  exit 2
fi
echo "RESULT: free."
exit 0
