# Contributing

Thanks for helping. Bug reports, new problems for the problem bank, rubric improvements and
board fixes are all welcome.

## Before you start

- For a bug, open an issue with steps to reproduce and, for the board, a screenshot.
- For a bigger change (a new feature, or a change to `review.json` or `cloud.json`), open an
  issue first so we can agree on the shape before you build it.
- Small fixes (typos, wording, an obvious bug) can go straight to a pull request.

## Set up

You need Python 3.8+ and a browser. There is nothing to install.

```bash
git clone https://github.com/kb019/system-design-coach.git
cd system-design-coach
```

To use your working copy as the installed skill, link it into your skills folder:

```bash
# macOS / Linux
ln -s "$PWD/skills/system-design-coach" ~/.claude/skills/system-design-coach
```

```powershell
# Windows (PowerShell)
cmd /c mklink /J "$env:USERPROFILE\.claude\skills\system-design-coach" "$PWD\skills\system-design-coach"
```

Restart Claude Code after linking. Your edits are then live in every new session.

## Run the board without Claude

```bash
cd skills/system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # print the live draft
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # check a review.json you wrote
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

Write a `review.json` by hand (see [references/review-format.md](skills/system-design-coach/references/review-format.md))
to see how the board shows feedback, redlines and suggested changes.

## Ground rules

The skill lives in `skills/system-design-coach/`; paths below are inside it.

- **No dependencies, no build step.** Scripts use the Python standard library only, and the
  board stays plain HTML, CSS and JS in `assets/board/` that the browser loads as is: no
  frameworks, no bundler. [assets/board/README.md](skills/system-design-coach/assets/board/README.md) explains which file does what.
- **Keep the board's look.** Blueprint and paper themes, line icons drawn in SVG (no emoji),
  signal yellow for selection, red for redlines, no all-caps labels.
- **Accessibility.** Keyboard focus on everything, touch targets of at least 44 px, and no
  motion when `prefers-reduced-motion` is set.
- **Node types stay in sync.** If you add one, add it to `NODE_TYPES` in `scripts/sdlib.py`,
  `TYPES` in `assets/board/js/catalog.js`, and the list in `references/review-format.md`.
- **Formats and validators change together.** A change to `review.json` or `cloud.json`
  updates the reference doc, `scripts/validate_review.py` and the board in the same pull
  request.
- **Plain language.** `SKILL.md` and the references are read by Claude and by people. Keep
  them short and concrete.

## Adding a problem

Add an entry to [references/problems.md](skills/system-design-coach/references/problems.md) in the same shape as the
others: a level tag (J, M or S), the prompt, round scale numbers, what a strong answer covers,
and the traps. Add it to the problem list in `README.md` too.

## Testing

There is no test suite yet. Before opening a pull request:

1. Run the scripts above against a scratch folder and check they work.
2. For a board change, load a sample session with a review (and a `cloud.json` if you touched
   the cloud view), check both themes, and check the browser console shows no errors.
   Driving it with Playwright in headless Chromium is the easiest way to do this.
3. If you changed `SKILL.md` or a reference, run one real session through Claude Code.

## Pull requests

- Keep each pull request to one change, and say what you tested.
- Format the board with `npx prettier@3.10.1 --write .` (only the board's HTML, CSS and JS are
  formatted; settings are in `.prettierrc.json`). A check runs on every pull request.
- For a board change, include screenshots of the blueprint and paper themes.
- Add a line to [CHANGELOG.md](CHANGELOG.md) under **Unreleased**.

By contributing, you agree that your work is licensed under the project's [MIT License](LICENSE).
