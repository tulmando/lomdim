#!/usr/bin/env node
// After the source changes, re-extract and carry existing translations into the new table.
// Usage: node carry-translations.mjs <old-strings.json> <new-strings.json>   (new file is updated in place)
// Matching: same text + kind, in order of occurrence (the n-th old occurrence maps to the n-th new one).
import fs from 'node:fs';

const [oldPath, newPath] = process.argv.slice(2);
if (!newPath) { console.error('Usage: carry-translations.mjs <old.json> <new.json>'); process.exit(1); }
const old = JSON.parse(fs.readFileSync(oldPath, 'utf8')), nw = JSON.parse(fs.readFileSync(newPath, 'utf8'));
const key = e => e.kind + '\u0000' + e.text, queue = new Map();
for (const e of old) if (e.translation != null) (queue.get(key(e)) || queue.set(key(e), []).get(key(e))).push(e);
let carried = 0;
for (const e of nw) { const q = queue.get(key(e)); if (q && q.length) { const o = q.shift(); e.translation = o.translation; e.note = o.note || ''; carried++; } }
const dropped = [...queue.values()].flat();
fs.writeFileSync(newPath, JSON.stringify(nw, null, 1));
console.log(`carried ${carried}; old translations without a match: ${dropped.length}`);
for (const d of dropped) console.log(`  ${d.id} ${JSON.stringify(d.text).slice(0, 80)}`);
console.log(`new ui-flagged strings without translation: ${nw.filter(e => e.ui && e.translation == null).length} (review them)`);
