#!/bin/sh
# Re-run an eval case end to end. Usage: sh evals/run.sh <case-dir>
# Writes <case>/output/ (git-ignored) and compares with <case>/expected/.
set -e
S="$(cd "$(dirname "$0")/../scripts" && pwd)"; C="$(cd "$1" && pwd)"
rm -rf "$C/output"; mkdir -p "$C/output"
. "$C/case.env"   # sets INPUT and MAP; bundled cases set TREE=1, ENTRY and a prepare() function
if [ -n "$TREE" ]; then prepare; else FILES="$INPUT/shell.html $INPUT/app.js"; fi
node "$S/extract-strings.mjs" "$C/output/strings.json" $FILES
node "$S/merge-translations.mjs" "$C/output/strings.json" "$C/$MAP"
node "$S/apply-strings.mjs" "$C/output/strings.json" "$INPUT" "$C/output/source"
if [ -n "$TREE" ]; then node "$S/bundle.mjs" "$C/output/source" "$ENTRY" "$C/output/bundled"; fi
node "$S/build-translated.mjs" "$C/locale.json"
for f in "$C"/expected/*.html; do
  [ -e "$f" ] || { echo "no expected output yet"; break; }
  if cmp -s "$f" "$C/output/$(basename "$f")"; then echo "MATCH $(basename "$f")"; else echo "DIFFERS $(basename "$f") (inspect in a browser)"; fi
done
