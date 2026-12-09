# Changelog

## Unreleased

- The bottom bar (status, message box, Ask, Full review and Review my design) shows only on the
  Coach tab. While the coach is working, a spinner on the Coach tab shows it from any tab.
- New tagline: "Draw your design and get it reviewed by Claude." on the website, in the README and
  in the header banner.
- A project website in `docs/` (`index.html`, `site.css`, `site.js`), ready for GitHub Pages: the
  board's blueprint and paper themes, the demo, how a session goes, install steps with copy buttons,
  and an "on this page" rail.
- New messages and reviews slide into the Coach thread, and the jump to the latest reply scrolls
  smoothly. Only new items move, never on page load or a redraw; both are off with reduced motion.
- A cleaner coach panel: taller tabs with a yellow underline on the active one, section headings
  with a hairline rule, Ask inside the message box, Full review as a proper button, and a soft
  edge above the composer.
- **End session** is now **Full review**: the complete scorecard, what to study next and a
  reference solution, without ending the session. You can keep improving the design and ask
  for another; `progress.md` keeps the newest scores.
- The coach panel is resizable: drag its left edge (or focus it and use the arrow keys),
  double-click to reset. Your width is remembered.
- Clearer button names: **Hint** is now **Ask**, **Request review** is **Review my design**, and
  **Finish** is **End session**. They work as before.
- The Coach tab shows the whole conversation: your messages, earlier reviews (collapsed and
  read-only) and the latest review, live. It's stored in `conversation.jsonl` in the session
  folder, and the final review uses it to say how your design evolved.
- A **Custom** component in the dock for anything the 18 types don't cover. You name it and say
  what it is (its kind), which the board shows under the name. Claude can suggest custom
  components too.
- Installable as a Claude Code plugin: `/plugin install system-design-coach --marketplace kb019/system-design-coach`.
  The skill moved to `skills/system-design-coach/`, and `hooks/hooks.json` stops running boards when a
  session ends.
- The board's HTML, CSS and JS are formatted with Prettier (`npx prettier@3.10.1 --write .`),
  checked on every pull request. Formatting only: the board looks and works the same.
- The README is English only, shorter, and leads with installing. The translations were removed.
- Uninstall never deletes a copy outside `~/.claude/skills/` (such as the repo itself), and leaves a plugin
  install to `/plugin uninstall`.
- Split the board from one `canvas.html` into `assets/board/`: `index.html`, five stylesheets
  and fourteen scripts, with a guide to the files. No change to how the board looks or works.
- Progress notes are saved per session (`<session>/progress.md`) 
  New sessions read the most recent few.
- Submissions are no longer copied to `history/`. Nothing read those copies; the latest
  submission is still in `submission.json`.
- When Claude Code exits, a `SessionEnd` hook stops any running boards and any
  `wait_for_submission.py` still waiting (it records its process in `wait.pid`).
- `--stop` only stops this session's board. Before, a leftover `server.json` could send the
  stop signal to the wrong process when another session's board used the same port.

## 2026-12-08

First public release.

- Live whiteboard with blueprint and paper themes, 18 component types, notes, and undo and redo.
- Reviews with comments pinned to components, redlines, a 1–4 scorecard, and suggested
  changes you can preview and apply in one click.
- Learn and interview modes, hints, a final review with a reference solution, and progress
  tracking across sessions.
- Cloud view: the design mapped to AWS, Google Cloud and Azure services with rough costs.
- Uninstall that asks whether to keep or delete saved sessions.
