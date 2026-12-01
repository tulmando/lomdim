#!/usr/bin/env node
// Merge an {id: translation} map into a strings table.
// Usage: node merge-translations.mjs <strings.json> <translations.json>   (strings.json updated in place)
import fs from 'node:fs';
const [tablePath, mapPath] = process.argv.slice(2);
if (!mapPath) { console.error('Usage: merge-translations.mjs <strings.json> <translations.json>'); process.exit(1); }
const table = JSON.parse(fs.readFileSync(tablePath, 'utf8')), map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
let n = 0; const ids = new Set(table.map(e => e.id));
for (const e of table) if (map[e.id] != null) { e.translation = map[e.id]; n++; }
const unknown = Object.keys(map).filter(k => !ids.has(k));
fs.writeFileSync(tablePath, JSON.stringify(table, null, 1));
console.log(`merged ${n}${unknown.length ? `; unknown ids: ${unknown.join(',')}` : ''}; ui-flagged without translation: ${table.filter(e => e.ui && e.translation == null).length}`);
