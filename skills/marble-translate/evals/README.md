# Evals

Two end-to-end cases, one per direction. Each folder holds the translation map, the
locale layer and the expected built HTML. `run.sh` re-runs the whole pipeline
(extract → merge → apply → build) and compares with `expected/`.

```sh
sh evals/run.sh evals/digital-assistants-he-to-en
sh evals/run.sh evals/bee-builder-en-to-he
```

| Case | Source | Direction | What it exercises |
|---|---|---|---|
| `digital-assistants-he-to-en` | `input/` (Hebrew lomdim experience) | RTL → LTR | composed `${}` strings, the same word used twice ("קריאה" title vs. button), mirrored scene with unmirrored pictures/text, text-width-aware labels, dropping the Hebrew font |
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
