#!/usr/bin/env node
// Inventory candidate user-visible strings in experience sources.
// Usage: node extract-strings.mjs <out.json> <file> [file...]
// JS files: string and template literals (comments, regex skipped).
// HTML files: text nodes outside <script>/<style>, plus alt/title/aria-label/placeholder attributes.
// Output: [{id, file, start, end, quote, text, kind, ui, line, context, translation:null, note:''}]
// `start`/`end` are byte offsets of the literal's *content* (without quotes) in the file as read (UTF-16 string indices).
import fs from 'node:fs';
import path from 'node:path';

const [out, ...files] = process.argv.slice(2);
if (!out || !files.length) { console.error('Usage: extract-strings.mjs <out.json> <file...>'); process.exit(1); }

const LETTER = /\p{L}/u;
const items = [];
let n = 0;
const lineOf = (src, i) => src.slice(0, i).split('\n').length;
const ctx = (src, a, b) => src.slice(Math.max(0, a - 50), Math.min(src.length, b + 30)).replace(/\s+/g, ' ');

// Heuristic: does this literal look like prose a learner could see?
function looksUi(t) {
  if (!LETTER.test(t)) return false;
  if (/\b(void main|uniform|varying|gl_Position|gl_FragColor|precision (high|medium|low)p)\b/.test(t)) return false; // GLSL shader code
  if (t.trim().length < 2 || /^use strict$/.test(t) || /^\(/.test(t)) return false; // directives, media queries
  if (/^\s*</.test(t)) return />[^<>]*\p{L}[^<>]*</u.test(t);  // markup: only if it wraps visible text
  if (/^[a-z][a-zA-Z0-9]*$/.test(t)) return false;          // identifier / key / icon name
  if (/^[a-z-]+(:[a-z-]+)?$/.test(t)) return false;           // css-ish token
  if (/^(#|\.|\[|data:|https?:|\/|\.\/|M\s?-?\d)/.test(t)) return false; // selector, url, svg path
  if (/^[\w-]+=/.test(t)) return false;
  if (/[;{}]/.test(t) && !/\s\p{L}{2,}\s/u.test(t)) return false; // css/code
  return /\s/.test(t) || /^[A-Z\p{Lo}]/u.test(t) || /[.!?]$/.test(t);
}

function scanJs(file, src) {
  let i = 0, prev = '';
  const regexAllowed = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|do|else|in|of|new|delete|void|throw)$/.test(prev);
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && d === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === '/' && regexAllowed()) {
      let j = i + 1, cls = false;
      while (j < src.length && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; j++; }
      i = j + 1; while (/[a-z]/i.test(src[i] || '')) i++; prev = 'x'; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1, hasExpr = false;
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') { j += 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') { hasExpr = true; let depth = 1; j += 2; while (j < src.length && depth) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; } continue; }
        j++;
      }
      const text = src.slice(i + 1, j);
      if (LETTER.test(text)) items.push({ id: 's' + (++n), file, start: i + 1, end: j, quote: c, text, kind: c === '`' ? (hasExpr ? 'template-expr' : 'template') : 'js', ui: looksUi(text), line: lineOf(src, i), context: ctx(src, i, j + 1), translation: null, note: '' });
      i = j + 1; prev = 'x'; continue;
    }
    if (!/\s/.test(c)) prev = (prev + c).slice(-12);
    i++;
  }
}

function scanHtml(file, src) {
  const skip = [];
  for (const m of src.matchAll(/<(script|style)\b[\s\S]*?<\/\1>/gi)) skip.push([m.index, m.index + m[0].length]);
  const inSkip = i => skip.some(([a, b]) => i >= a && i < b);
  for (const m of src.matchAll(/>([^<]+)</g)) {
    const raw = m[1], a = m.index + 1; if (inSkip(a) || !LETTER.test(raw) || /__\w+__/.test(raw)) continue;
    const lead = raw.length - raw.trimStart().length, text = raw.trim();
    items.push({ id: 's' + (++n), file, start: a + lead, end: a + lead + text.length, quote: '', text, kind: 'html-text', ui: true, line: lineOf(src, a), context: ctx(src, a, a + raw.length), translation: null, note: '' });
  }
  for (const m of src.matchAll(/\b(alt|title|aria-label|placeholder|content)="([^"]*)"/g)) {
    const a = m.index + m[0].indexOf('"') + 1; if (inSkip(a) || !LETTER.test(m[2])) continue;
    items.push({ id: 's' + (++n), file, start: a, end: a + m[2].length, quote: '"', text: m[2], kind: 'html-attr:' + m[1], ui: true, line: lineOf(src, a), context: ctx(src, a, a + m[2].length), translation: null, note: '' });
  }
}

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  (/\.html?$/i.test(f) ? scanHtml : scanJs)(path.resolve(f), src);
}
fs.writeFileSync(out, JSON.stringify(items, null, 1));
const ui = items.filter(x => x.ui).length;
console.log(`${items.length} literals (${ui} flagged ui, ${items.filter(x => x.kind === 'template-expr').length} templates with \${}) -> ${out}`);
