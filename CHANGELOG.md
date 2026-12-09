# Changelog

## Unreleased

- Split the board from one `canvas.html` into `assets/board/`: `index.html`, five stylesheets
  and fourteen scripts, with a guide to the files. No change to how the board looks or works.
- Progress notes are saved per session (`<session>/progress.md`) 
  New sessions read the most recent few.
- Submissions are no longer copied to `history/`. Nothing read those copies; the latest
  submission is still in `submission.json`.

## 2026-12-08

First public release.

- Live whiteboard with blueprint and paper themes, 18 component types, notes, and undo and redo.
- Reviews with comments pinned to components, redlines, a 1–4 scorecard, and suggested
  changes you can preview and apply in one click.
- Learn and interview modes, hints, a final review with a reference solution, and progress
  tracking across sessions.
- Cloud view: the design mapped to AWS, Google Cloud and Azure services with rough costs.
- Uninstall that asks whether to keep or delete saved sessions.
