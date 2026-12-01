---
name: marble-translate
description: Translate and localize an existing Marble learning experience (built with marble-builder, or one of Marble's published examples) into another language, e.g. English to Hebrew or Hebrew to English. Use when the user wants an existing experience in another language rather than a new one designed from scratch. Keeps the design, logic, art and assessment; changes text, direction (RTL/LTR), fonts, vocabulary help and culturally specific content, then re-validates in a browser.
---

# Marble Translate

Translating an experience is much cheaper than building a new one: the concept,
interaction, art, assessment and validation already exist. Only the language
layer changes. But it is not a string swap. Text direction, word help, fonts,
composed sentences, culture and the assessment all need care.

Always work from **readable sources** (`shell.html` + `app.js`, or a project's
`src/`), never from a minified/bundled HTML. Marble's examples ship them in
`~/.claude/skills/marble-builder/examples/<name>/source/`. If only a built HTML
exists, say so and ask for the sources or accept a slower manual pass.

The marble-builder skill's rules still govern the result (one title and one
instruction, word help never inside buttons, cover, assessment integrity,
browser validation). Read its `SKILL.md` if it is not already loaded.

## Workflow

### 1. Scope (one short turn with the user)
Confirm: source experience, target language and audience age. Then inspect the
source and list, before translating:
- **Cultural/content adaptations** needed (names, foods, places, units, idioms,
  brands such as "ChatGPT/Gemini"), each with a proposal.
- **Assessment risks**: does any item depend on wording, a word's spelling,
  a rhyme or a language-specific trick? A translated item must test the same
  idea and keep the answer hidden until commitment.
- **Directional meaning**: does the scene or text refer to left/right, reading
  order or arrows? Decide what mirrors (see step 4).
Ask only about decisions that change the result; make routine choices yourself.

### 2. Extract the strings table
```sh
node ~/.claude/skills/marble-translate/scripts/extract-strings.mjs <work>/strings.json <src>/shell.html <src>/app.js
```
Every string/template literal and HTML text/attribute gets an entry with file
offsets, `kind`, context and a `ui` guess. The `ui` flag is a heuristic: review
the whole list. Translate learner-visible text: instructions, feedback, buttons,
titles, `aria-label`s, `alt`, scene text, cover question and start label. Never
translate identifiers, keys, CSS, SVG paths or icon names, even when the same
word appears as UI elsewhere (e.g. `'square'` as a key vs. as a label).

### 3. Translate
Write `<work>/<lang>.json` mapping `id → translation` and merge it with
`scripts/merge-translations.mjs <work>/strings.json <work>/<lang>.json`. Keep notes for
adapted items. The same source text can need different translations (a title vs. a
button): translate by id, never by matching text.
- Translate meaning for a child, not word for word. Keep sentence case,
  short instructions and the house tone.
- **Composed strings** (`'Build a room '+place`, `` `After ${q}: ${a}` ``):
  translate pieces so they still combine grammatically. `${...}` expressions
  must survive unchanged (the apply script checks).
- Keep the same terms consistently across title, instruction, buttons and
  vocabulary.
- Language-specific guidance: [references/hebrew.md](references/hebrew.md).

### 4. Locale layer
Create in `<work>/`:
- `vocab-<lang>.js` setting `window.learningVocabularyOptions` (entries with
  aliases for every inflected form used, strings for region/explain/close).
  Rewrite definitions for the target child; never translate them blindly.
- `<lang>.css` with direction overrides when the direction changes: swap
  `left`/`right` positions of header, progress, explanation (and its accent
  border/gradient), restart and cover copy/art; set text alignment; mirror
  only *navigational* icons (next/back arrows). For the scene itself see
  "Reading direction of the scene" below.
- `locale.json` for the build (see the header of `scripts/build-translated.mjs`).

**Fonts:** Baloo 2 covers Latin and Devanagari only. For other scripts add a
fallback family after Baloo 2. Hebrew: bundled **Fredoka**
(`assets/fonts/Fredoka.ttf`, SIL OFL, its license in `assets/fonts/`). The
build adds it as `'Baloo 2','Fredoka',sans-serif` everywhere, including the
word-help popover. Verify the glyphs actually render (see step 6); a loaded
font face is not proof it is used.

### 5. Apply and build
```sh
node ~/.claude/skills/marble-translate/scripts/apply-strings.mjs <work>/strings.json <src> <work>/source
node ~/.claude/skills/marble-translate/scripts/build-translated.mjs <work>/locale.json
```
If the source changes later (e.g. to fix layout for the new language), re-extract
to a new table and run `scripts/carry-translations.mjs <old> <new>` to keep the
existing translations, then apply again.
`apply-strings` refuses stale offsets and changed `${}` expressions. The build
embeds Baloo 2, the script font, marble-ui.css, the localized vocabulary and the
app into one offline HTML, sets `lang`/`dir`, and keeps all license notices
(add example-specific notices, e.g. Bee builder's anidoodle files, via `notices`).
**Sources with `import`s** (Three.js examples such as Moon visit, which also import the
shared `../../opening.mjs` and `../../vocabulary.js`): copy the example folder *and* the
shared modules into an input tree, extract from every file (`*.js`, `*.mjs`, the shared
modules), apply to the tree, then bundle and build:
```sh
node scripts/bundle.mjs <work>/source <example>/source/app.js <work>/bundled   # installs pinned esbuild/three once
```
Point `locale.json` `src` at `<work>/bundled` and add `bundled/THREE-LICENSE.txt` to
`notices`. Bundled apps import word help themselves, so the build prepends the
localized vocabulary options to the app. In 3D scenes keep the scene and its controls
spatial (do not mirror); mirror only panels, text and navigational arrows, including the
cover's start arrow (`#opening-start`).

**Reading direction of the scene.** When direction changes, the *composition*
should read the new way too (flow from books → machine → drawers, "cat → fish"),
not only the shell panels. Preferred approach, done once in the source shell:
```css
html[dir=ltr] #scene,html[dir=ltr] #coverArt{transform:scaleX(-1)}
html[dir=ltr] #scene text,html[dir=ltr] #scene .keep,
html[dir=ltr] #coverArt text,html[dir=ltr] #coverArt .keep{transform-box:fill-box;transform-origin:center;transform:scaleX(-1)}
```
and wrap every picture/illustration that must not be mirrored (faces, objects with
an obvious side) in an inner `<g class="keep">` that has **no** `transform`
attribute. Then geometry is written once in the source language's direction.
Exception: scenes whose meaning is spatial (Bee builder's "build on the left") must
NOT be mirrored; keep their labels true to the picture instead.
Layout that depends on **text width** (pills/labels sized for short words) must be
computed from the text in the source, so both languages build from one codebase.

### 6. Validate in a browser
Follow marble-builder's validation guidance. At least:
- Cover, every stage, feedback states and the assessment, at desktop and phone
  widths. Look for overflow from longer text, wrong-side panels, arrows
  pointing the wrong way, and spatial labels that no longer match the scene.
- Word help: terms are underlined in lesson text (never in buttons), open/close
  works, definitions are in the target language.
- Fonts: compare measured text width with the script font vs. `sans-serif`
  (canvas `measureText`); they must match the script font.
- Opened from `file://` with no network requests.
Report what was and was not tested.

### 7. Deliver
- The translated HTML and, if the source had one, a translated short parent page.
- A short change list: adaptations, assessment changes, known gaps.
- **Attribution:** Marble examples and marble-builder material are CC BY-SA 4.0:
  credit Marble (© Generative Spark, Inc., https://withmarble.com), state that
  the work was translated/adapted, and keep CC BY-SA. Keep every embedded
  license notice. Do not present the result as Marble's.

## Evals

`evals/` holds three end-to-end cases (Hebrew → English, English → Hebrew for a 2D and a
bundled Three.js example) and a runner.
Re-run them after changing a script: `sh evals/run.sh evals/<case>`. See `evals/README.md`.

## Known limits
- The extractor is heuristic: it does not parse JS fully. Very unusual code
  (regex-heavy or JSX) needs a manual check of the table.
- Text inside raster images or canvas drawings cannot be extracted; list it as a
  gap or redraw it.
- Control rows keep source order; in RTL a row of spatial choices (left/up/right)
  appears reversed. Acceptable, but mention it, or reorder in source if it confuses.
