---
name: create
description: Use when Ido runs /create or asks to create a new children's learning experience (משחק / חוויית למידה) for the lomdim collection. Always builds in Hebrew with marble-builder, shows the plan as a Hebrew RTL HTML page, hands over a clickable link to try, offers QA in Chrome DevTools, suggests home page topic tags in a Hebrew HTML page, and opens a PR to tulmando/lomdim once Ido is satisfied.
argument-hint: <what to create, ideally with the age, e.g. "למה יש עונות? (7-9)">
---

# Create a lomdim experience

End to end: request → Hebrew plan → build → link → optional QA → tags → PR.
The experience is **always in Hebrew**, whatever language the request is in.

## Ground rules (all steps)

- Ask questions **one at a time** and wait for the answer. Never batch decisions.
- Anything in Hebrew that Ido needs to read (plan, tag suggestions, long Hebrew output) goes in an **RTL HTML page opened in the browser** (`open <file>`). Terminal Hebrew is unreadable for him. Keep terminal messages short, in English.
- No em-dashes anywhere (child text, parent page, HTML pages, PR, chat).
- Never edit Ido's main `~/lomdim` checkout or its current branch. PR work happens in a new worktree (step 6).

## 1. Take the request

The request is `$ARGUMENTS`. If the child's age is missing, ask for it (one question). Pick a short English slug for the experience (e.g. `maccabees`, `seasons`); it becomes the folder name `marble/<slug>/` and the branch `add-<slug>`.

## 2. Plan with marble-builder, shown in Hebrew HTML

Invoke the `marble-builder` skill with `in hebrew <request> (<ages>)` and follow it fully: grounding, research, and the required concept checkpoint.

When presenting the concept, do **not** print it in the terminal. Write it as a Hebrew RTL HTML page:

- `.claude/docs/mine/<YYYY-MM-DD>-<slug>-concept.html` in the current project, copied to `~/.claude/docs/mine/`.
- Sections: goal, cover question, what the child sees and does (screen sequence), how it teaches, the independent check (action, scoring, misconception), duration and assumptions, extension, open questions.
- `open` it, then ask in the terminal (in English, one line) whether to go ahead or what to change. Iterate on the HTML until Ido approves.

## 3. Build and hand over a link

Build exactly as marble-builder says: one standalone offline HTML file plus `parents.html` (Hebrew), with browser validation.

Keep the working files in the session scratchpad. Copy the finished `index.html`, `parents.html` and `source/` to `.claude/docs/mine/<slug>/` and `~/.claude/docs/mine/<slug>/`.

Then give Ido a **clickable link** to try it, using the absolute `file://` URL with spaces encoded as `%20`. For example:

`file://<home>/.claude/docs/mine/<slug>/index.html`, with the real home path

Also `open` it so it's already in the browser.

## 4. Ask about QA

Ask one question: "Want me to run QA with Chrome DevTools?" If no, go to step 5.

If yes, QA with the chrome-devtools MCP tools:

- **Use real input.** Use `click` and `drag` with snapshot uids for the main flow. Synthetic `PointerEvent`s dispatched from `evaluate_script` miss real browser behavior. For example, the click that fires after a real drag once broke the Maccabees tour, and only real input reproduced it.
- **Play the whole lesson as a child would**, on the file Ido actually opened:
  - Every station or step, in order.
  - At least one wrong answer per decision, then the retry.
  - The independent check: wrong, then the practice path, then success.
  - Restart.
- **Two viewports:** desktop 1440×860 and phone 390×844 (mobile, touch).
- **Offline:** emulate network Offline on the `file://` page. `list_network_requests` must show only the file and `data:` URLs. `list_console_messages` must be empty.
- **Look at every screenshot** and ask "does this make sense to a 7 year old?". Check:
  - Readable framing: nothing important off-screen or under the text panel.
  - Feedback that explains the answer visually.
  - No dead ends, no stuck states, no reset to the start.
- Fix what you find, rebuild, recopy, and re-run the affected part with real input. Then report in short English what broke, why, what changed, and what was tested.

Ido may report bugs himself ("it's stuck after X"). Reproduce with real input first, find the root cause, then fix. Don't claim a fix you haven't reproduced and re-run.

## 5. Suggest topic tags (Hebrew HTML)

Tags are the home page topic tags (`data-tags` on the card in `~/lomdim/index.html`). Read the allowed list from the `TAGS` array in that file (fetch `origin/main` first). Use only tags from that list. A new tag means editing `TAGS` too, so only propose one if nothing fits, and say so.

Write a Hebrew RTL HTML page in the scratchpad and `open` it. It should show:

- The suggested tags as chips.
- One line per tag explaining why.
- Close candidates that were not chosen, and why not.
- Which existing cards share the tags, so filtering by them groups related experiences.

Ask Ido to confirm or change the tags (one question).

## 6. Open the PR (only when Ido says he's satisfied)

```bash
cd ~/lomdim && git fetch -q origin
git worktree add -q -b add-<slug> ~/lomdim-add-<slug> origin/main
```

In `~/lomdim-add-<slug>`:

1. `mkdir marble/<slug>` and copy the final `index.html` and `parents.html` into it. No source folder, matching the other experiences.
2. **Home page card:** add an `<article class="card" data-tags="...">` in `index.html` right before `</div>\n\n<section class="idea"`. Copy the structure of the last card:
   - an `.art` div with a simple outlined SVG (stroke `#2b2238`, width 4) on a pale background specific to the topic;
   - `<h2>` with the cover question;
   - `<p class="meta">גילאי X עד Y · כ-N דקות · <topic></p>` (the age filter parses "גילאי X עד Y");
   - the `לשחק` and `דף להורה` buttons pointing to `marble/<slug>/` and `marble/<slug>/parents.html`.
3. **README row:** append to the experiences table, using the format `| <Hebrew question> (<English question>) | X–Y | [marble/<slug>](marble/<slug>/) | [parents.html](marble/<slug>/parents.html) |`.
4. Open the worktree's `index.html` in Chrome DevTools. Check that the new card renders, its tag chips show, and the console has no "Unknown tag" warning.
5. Commit, using the subject `Add the <English name> experience (<Hebrew question>)`, a short body and the attribution trailer. Push with `-u origin add-<slug>`.
6. Run `gh pr create --base main` with:
   - a title;
   - a body covering what's added, what the child does, sources and simplifications, tags, and what was tested (state plainly what was not: a real child, a real phone);
   - the Claude Code footer.
7. Give Ido the PR URL.

Later fixes to the experience go to the same branch: update the files in the worktree, commit and push. The PR updates itself.
