#!/usr/bin/env node
// Apply translations from a strings table to copies of the source files.
// Usage: node apply-strings.mjs <table.json> <srcDir> <outDir>
// Only entries with a non-null `translation` are applied. Each entry is matched by
// file + offsets AND must still equal `text` (stale tables fail loudly).
// Files are written to outDir with the same relative path under srcDir.
import fs from 'node:fs';
import path from 'node:path';

const [tablePath, srcDir, outDir] = process.argv.slice(2);
if (!outDir) { console.error('Usage: apply-strings.mjs <table.json> <srcDir> <outDir>'); process.exit(1); }
const table = JSON.parse(fs.readFileSync(tablePath, 'utf8'));
const byFile = new Map();
for (const e of table) if (e.translation != null) (byFile.get(e.file) || byFile.set(e.file, []).get(e.file)).push(e);

const esc = (s, q) => {
  if (q === "'" || q === '"') s = s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q).replace(/\n/g, '\\n');
  if (q === '`') s = s.replace(/`/g, '\\`');
  return s;
};
let applied = 0, problems = 0;
for (const f of fs.readdirSync(srcDir, { recursive: true })) {
  const abs = path.resolve(srcDir, f), dst = path.join(outDir, f);
  if (fs.statSync(abs).isDirectory()) { fs.mkdirSync(dst, { recursive: true }); continue; }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  let src = fs.readFileSync(abs, 'utf8');
  const list = (byFile.get(abs) || []).sort((a, b) => b.start - a.start);
  for (const e of list) {
    if (src.slice(e.start, e.end) !== e.text) { console.error(`STALE ${e.id} ${f}:${e.line} expected ${JSON.stringify(e.text)}`); problems++; continue; }
    if (e.kind === 'template-expr') {
      const want = (e.text.match(/\$\{[\s\S]*?\}/g) || []).sort().join('|');
      const got = (e.translation.match(/\$\{[\s\S]*?\}/g) || []).sort().join('|');
      if (want !== got) { console.error(`EXPR MISMATCH ${e.id} ${f}:${e.line} ${want} vs ${got}`); problems++; continue; }
    }
    src = src.slice(0, e.start) + (e.kind.startsWith('html') ? e.translation : esc(e.translation, e.quote)) + src.slice(e.end);
    applied++;
  }
  fs.writeFileSync(dst, src);
}
console.log(`applied ${applied}, problems ${problems}`);
process.exit(problems ? 2 : 0);
