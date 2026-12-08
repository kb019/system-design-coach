# System Design Coach

A Claude Code skill that coaches you through system design on a live whiteboard.

You draw an architecture in a browser canvas. Claude reads it as structured JSON,
reviews it against a rubric and writes feedback back onto the board:

- comments pinned to components, and red-pen rings on problems
- a 1–4 scorecard per dimension
- suggested changes you can preview (green = added, red = removed) and apply in one click, with undo

Two modes: **learn** (Socratic, with hints) and **interview** (timed, little help).
**Finish** gives a final scorecard and a reference solution. Progress is kept in
`~/.system-design-coach/progress.md` so later sessions focus on your weak spots.
An optional cloud view maps the design to AWS, Google Cloud or Azure services with
rough costs.

## Install

Copy this folder into your Claude Code skills directory:

```sh
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

Requirements: Python 3.8+ and a browser. Standard library only: no npm, no build step.

## Use

Ask Claude Code something like "give me a mock system design interview" or
"I want to practise designing a URL shortener". Claude picks a problem with you,
starts the canvas at `http://127.0.0.1:8765` and waits for you to press
**Request review**, **Hint** or **Finish**.

On the board: drag components up from the dock, drag from the yellow dot on a
component's right edge to connect it, double-click to rename, and put estimates,
APIs and the data model in the **Notes** tab.

## How it works

| Path | Purpose |
| --- | --- |
| `SKILL.md` | Instructions Claude follows to run a session |
| `scripts/server.py` | Local server (127.0.0.1 only) for the canvas and a small JSON API backed by files in a session folder |
| `scripts/wait_for_submission.py` | Blocks until you submit, then prints the diagram as text with heuristic checks |
| `scripts/validate_review.py` | Checks Claude's `review.json` before the board shows it |
| `assets/canvas.html` | The whiteboard: one file, vanilla JS and SVG |
| `references/` | Rubric, problem bank, and the `review.json` / `cloud.json` formats |

Each session lives in `~/.system-design-coach/<date>-<slug>/`: `problem.json` and
`review.json` (written by Claude), `draft.json` (autosaved by the canvas) and
`submission.json` (with every version kept in `history/`).
