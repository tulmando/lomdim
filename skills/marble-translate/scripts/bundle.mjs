#!/usr/bin/env node
// Bundle a translated source tree whose app imports modules (Three.js, shared opening.mjs/vocabulary.js).
// Usage: node bundle.mjs <translatedTree> <entry relative to tree, e.g. moon-visit/source/app.js> <outDir>
// Writes <outDir>/app.js (single IIFE) and copies the entry's shell.html next to it, ready for build-translated.
// esbuild + three are installed once (pinned versions from marble-builder/examples/package.json)
// into ~/.cache/marble-translate/ unless MARBLE_TRANSLATE_NODE_MODULES points elsewhere.
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const [tree, entry, outDir] = process.argv.slice(2);
if (!outDir) { console.error('Usage: bundle.mjs <tree> <entry> <outDir>'); process.exit(1); }
const cache = path.join(process.env.HOME, '.cache/marble-translate');
let nm = process.env.MARBLE_TRANSLATE_NODE_MODULES || path.join(cache, 'node_modules');
if (!fs.existsSync(path.join(nm, 'esbuild'))) {
  const ex = path.join(process.env.HOME, '.claude/skills/marble-builder/examples');
  fs.mkdirSync(cache, {recursive: true});
  for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(ex, f), path.join(cache, f));
  console.log('installing pinned esbuild/three into', cache);
  execSync('npm ci --no-audit --no-fund', {cwd: cache, stdio: 'inherit'});
  nm = path.join(cache, 'node_modules');
}
const {build} = await import(pathToFileURL(path.join(nm, 'esbuild/lib/main.js')).href);
const r = await build({entryPoints: [path.join(tree, entry)], bundle: true, minify: true, format: 'iife',
  target: ['es2020'], write: false, legalComments: 'inline', nodePaths: [nm]});
fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, 'app.js'), r.outputFiles[0].text);
fs.copyFileSync(path.join(tree, path.dirname(entry), 'shell.html'), path.join(outDir, 'shell.html'));
if (fs.existsSync(path.join(nm, 'three/LICENSE'))) fs.copyFileSync(path.join(nm, 'three/LICENSE'), path.join(outDir, 'THREE-LICENSE.txt'));
console.log(`bundled ${entry} -> ${outDir}/app.js (${(r.outputFiles[0].text.length / 1024).toFixed(0)} KB)`);
