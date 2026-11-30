#!/bin/sh
# Re-run an eval case end to end. Usage: sh evals/run.sh <case-dir>
# Writes <case>/output/ (git-ignored) and compares with <case>/expected/.
set -e
S="$(cd "$(dirname "$0")/../scripts" && pwd)"; C="$(cd "$1" && pwd)"
. "$C/case.env"   # sets INPUT (dir with shell.html + app.js) and MAP (translations json)
rm -rf "$C/output"; mkdir -p "$C/output"
node "$S/extract-strings.mjs" "$C/output/strings.json" "$INPUT/shell.html" "$INPUT/app.js"
node "$S/merge-translations.mjs" "$C/output/strings.json" "$C/$MAP"
node "$S/apply-strings.mjs" "$C/output/strings.json" "$INPUT" "$C/output/source"
node "$S/build-translated.mjs" "$C/locale.json"
for f in "$C"/expected/*.html; do
  if cmp -s "$f" "$C/output/$(basename "$f")"; then echo "MATCH $(basename "$f")"; else echo "DIFFERS $(basename "$f") (inspect in a browser)"; fi
done
