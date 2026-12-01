#!/usr/bin/env node
// Build a standalone translated experience from translated sources.
// Usage: node build-translated.mjs <locale.json>
// locale.json: {
//   "src": "translated/source dir containing shell.html and app.js (no imports)",
//   "out": "output .html path",
//   "lang": "he", "dir": "rtl",
//   "title": "optional <title> override",
//   "font": "path to the script's font (.ttf), e.g. assets/fonts/Fredoka.ttf", "fontFamily": "Fredoka", "fontLicense": "path",
//   "vocabularyOptions": "path to a JS file that sets window.learningVocabularyOptions",
//   "localeCss": "path to a CSS file appended to the shell <style> (RTL mirroring etc.)",
//   "notices": ["extra license/notice files to append to #asset-licenses"],
//   "replace": [["literal text in the built shell", "replacement"]]  (e.g. drop a source-language font face)
// }
// Relative paths resolve against the locale.json directory; paths starting with ~/ resolve against $HOME. Marble assets come from the marble-builder skill.
import fs from 'node:fs';
import path from 'node:path';

const cfgPath = path.resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('Usage: build-translated.mjs <locale.json>'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const here = path.dirname(cfgPath), R = p => p.startsWith('~/') ? path.join(process.env.HOME, p.slice(2)) : path.resolve(here, p), read = p => fs.readFileSync(R(p), 'utf8');
const MB = path.join(process.env.HOME, '.claude/skills/marble-builder');
const baloo = fs.readFileSync(path.join(MB, 'assets/fonts/Baloo2-variable.ttf')).toString('base64');
const balooLic = fs.readFileSync(path.join(MB, 'assets/fonts/OFL.txt'), 'utf8');
const css = fs.readFileSync(path.join(MB, 'assets/marble-ui.css'), 'utf8').replace('./fonts/Baloo2-variable.ttf', `data:font/ttf;base64,${baloo}`);
const safe = t => t.replace(/<\/script/gi, '<\\/script');
const fam = cfg.fontFamily ? `'Baloo 2','${cfg.fontFamily}',sans-serif` : `'Baloo 2',sans-serif`;
const withFont = t => t.replace(/font-family:'Baloo 2'(,\s*sans-serif)?/g, `font-family:${fam}`).replace(/(\d+px(?:\/[\d.]+)?\s+)'Baloo 2'(,\s*sans-serif)?/g, `$1${fam}`);

let vocab = fs.readFileSync(path.join(MB, 'examples/vocabulary.js'), 'utf8');
vocab = withFont(vocab);
if (cfg.vocabularyOptions) vocab = read(cfg.vocabularyOptions) + '\n' + vocab;

// Shells with a __VOCABULARY__ slot get the helper injected; bundled apps (that import
// vocabulary.js themselves) get only the localized options, prepended to the app.
const shellSrc = read(path.join(cfg.src, 'shell.html'));
let appCode = read(path.join(cfg.src, 'app.js'));
if (!shellSrc.includes('__VOCABULARY__') && cfg.vocabularyOptions) appCode = read(cfg.vocabularyOptions) + '\n' + appCode;
let html = shellSrc
  .replace(/<html lang="[^"]*"( dir="[^"]*")?>/, `<html lang="${cfg.lang}" dir="${cfg.dir || 'ltr'}">`)
  .replace('__FONT__', () => baloo)
  .replace('__CSS__', () => withFont(css))
  .replace('__VOCABULARY__', () => safe(vocab))
  .replace('__APP__', () => safe(appCode));
html = withFont(html);
for (const [from, to] of cfg.replace || []) html = html.split(from).join(to);
if (cfg.title) html = html.replace(/<title>[^<]*<\/title>/, `<title>${cfg.title}</title>`);
let extra = '';
if (cfg.font) extra += `@font-face{font-family:'${cfg.fontFamily}';font-style:normal;font-weight:300 700;font-display:block;src:url(data:font/ttf;base64,${fs.readFileSync(R(cfg.font)).toString('base64')}) format('truetype')}\n`;
if (cfg.localeCss) extra += read(cfg.localeCss) + '\n';
html = html.replace('</style>', () => extra + '</style>');
let notices = `BALOO 2 (SIL OFL 1.1)\n${balooLic}`;
if (cfg.fontLicense) notices += `\n\n${cfg.fontFamily.toUpperCase()} (SIL OFL 1.1)\n${read(cfg.fontLicense)}`;
for (const n of cfg.notices || []) notices += '\n\n' + read(n);
html = html.replace('</head>', () => `<script type="text/plain" id="asset-licenses">${notices}</script></head>`);
fs.mkdirSync(path.dirname(R(cfg.out)), { recursive: true });
fs.writeFileSync(R(cfg.out), html);
const left = html.match(/__(FONT|FONT_[A-Z]+|CSS|VOCABULARY|APP)__/g);
console.log(`built ${cfg.out} (${(html.length / 1024).toFixed(0)} KB)${left ? ' WARNING placeholders left: ' + left.join(',') : ''}`);
