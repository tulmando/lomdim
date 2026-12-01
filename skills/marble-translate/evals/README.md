# Evals

Three end-to-end cases covering both directions, 2D and bundled 3D. Each folder holds the translation map, the
locale layer and the expected built HTML. `run.sh` re-runs the whole pipeline
(extract → merge → apply → build) and compares with `expected/`.

```sh
sh evals/run.sh evals/digital-assistants-he-to-en
sh evals/run.sh evals/bee-builder-en-to-he
sh evals/run.sh evals/moon-visit-en-to-he   # bundles with esbuild/three (installed once)
```

| Case | Source | Direction | What it exercises |
|---|---|---|---|
| `digital-assistants-he-to-en` | `input/` (Hebrew lomdim experience) | RTL → LTR | composed `${}` strings, the same word used twice ("קריאה" title vs. button), mirrored scene with unmirrored pictures/text, text-width-aware labels, dropping the Hebrew font |
| `moon-visit-en-to-he` | marble-builder `examples/moon-visit/source` + shared `opening.mjs`/`vocabulary.js` | LTR → RTL | multi-file extraction, GLSL shaders excluded, esbuild bundle with Three.js, word help prepended to a bundled app, 3D scene kept spatial while panels mirror |
| `bee-builder-en-to-he` | marble-builder `examples/bee-builder/source` | LTR → RTL | Hebrew font fallback (Fredoka), prefix-aware word help, spatial labels that must **not** mirror, example-specific license notices |

A byte match only proves the pipeline is reproducible. After changing a script, a
translation or the source, also check in a browser (see SKILL.md step 6):

- Cover, every stage, feedback and the assessment, at desktop and ~390px wide.
- Reading direction: panels, progress, "next" arrows, and scene flow.
- No text overflow; word help works and never sits inside a button.
- The script font renders (canvas `measureText` vs. `sans-serif`).
- `file://` open with no network requests.

Known gap recorded by these evals: in the Hebrew Bee builder, the row of spatial
choice buttons (left/up/lower right) appears in reversed order.
