#!/usr/bin/env bash
# Pre-push and pre-release audit for this public repo. Fails (exit 1) if a tracked file holds something that belongs
# in the private host repo. Optional: GOBLINBB_SECRET_PHRASES_FILE points at a local, never-committed list of
# phrases (one per line, case-insensitive) that must not appear here.
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
files="$(git ls-files)"

check() { # pattern, description
  local hits
  hits="$(printf '%s\n' "$files" | grep -v '^scripts/audit-public.sh$' | xargs -r grep -nIiE -- "$1" 2>/dev/null || true)"
  if [ -n "$hits" ]; then echo "audit: $2"; echo "$hits" | sed 's/^/  /'; fail=1; fi
}

check 'goblinlife\.lan' 'private hostname (*.goblinlife.lan)'
check 'sk-ant-[a-z0-9-]{8,}' 'Anthropic API key'
check 'AIza[0-9A-Za-z_-]{30,}' 'Google API key'
check 'firebase(/|-admin|app)' 'Firebase import or config (hosts own their database)'
check '-----BEGIN [A-Z ]*PRIVATE KEY-----' 'private key'
check '\{\{(char|loc|org|item|tech|lore|event|species|job|media|doctrine):' 'lore registry token'

while IFS= read -r f; do
  [ -f "$f" ] || continue
  size=$(wc -c < "$f")
  if [ "$size" -gt 1048576 ]; then echo "audit: $f is over 1 MB ($size bytes)"; fail=1; fi
done <<< "$files"

if [ -n "${GOBLINBB_SECRET_PHRASES_FILE:-}" ]; then
  while IFS= read -r phrase; do
    [ -z "$phrase" ] && continue
    case "$phrase" in \#*) continue ;; esac
    if printf '%s\n' "$files" | xargs -r grep -lIiF -- "$phrase" >/dev/null 2>&1; then
      echo "audit: a private phrase from GOBLINBB_SECRET_PHRASES_FILE appears in a tracked file"; fail=1
    fi
  done < "$GOBLINBB_SECRET_PHRASES_FILE"
fi

[ "$fail" -eq 0 ] && echo "audit: clean"
exit "$fail"
