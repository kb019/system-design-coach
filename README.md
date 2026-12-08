<h1 align="center">System Design Coach</h1>

<p align="center"><b>Draw the system. Claude marks it up.</b></p>

<p align="center">
  <img alt="Claude Code skill" src="https://img.shields.io/badge/Claude%20Code-skill-D97757">
  <img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8%2B-3776AB">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-2EA44F">
  <img alt="No build step" src="https://img.shields.io/badge/build%20step-none-555">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-idea">The idea</a> ·
  <a href="#the-board">The board</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#problem-bank">Problems</a> ·
  <a href="#security">Security</a> ·
  <a href="#development">Development</a>
</p>

**A system design coach with a live whiteboard, built as a Claude Code skill.**

You draw an architecture in a browser canvas. Claude reads it as structured JSON, reviews it against a rubric and writes feedback back onto the board: comments pinned to components, red-pen rings on problems, a 1–4 scorecard, and suggested changes you can preview (green = added, red = removed) and apply in one click, with undo.

Practise for interviews in **interview** mode (timed, little help) or learn the concepts in **learn** mode (Socratic, with hints). **Finish** gives a final scorecard and a reference solution, and your progress carries over so the next session targets your weak spots.

> **Early version.** The skill works end to end. Expect the board, the problem bank and the review format to keep changing.

## Install

The skill needs Claude Code, Python 3.8 or later, and a browser. It uses only the Python standard library: no npm and no build step.

Clone it into your Claude Code skills folder:

```sh
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

To update it later:

```sh
git -C ~/.claude/skills/system-design-coach pull
```

## Quick start

Start Claude Code anywhere and ask for a session:

```text
> give me a mock system design interview
> I want to practise designing a URL shortener, mid level
> review the architecture I'm about to draw for our notification service
```

Claude agrees a problem, level and mode with you, opens the board at `http://127.0.0.1:8765`, and waits. Draw, then press one of three buttons:

| Button | What you get |
| --- | --- |
| **Hint** | One nudge from the hint ladder. No scores, no answers. |
| **Request review** | Comments, redlines, scores and suggested changes for the stage you're at. |
| **Finish** | The final scorecard, your strengths, the top three things to study, and a reference diagram. |

You can type a question in the message box next to the buttons, or talk to Claude in the terminal as usual.

## The idea

Most system design practice is either a static article or a mock interview over a video call, where feedback arrives as a paragraph after the fact. A whiteboard review with a senior engineer works better: they point at the box that's wrong, ask why it's there, and sketch the fix next to yours.

This skill does that review. Claude reads your diagram as data rather than as an image, so every comment is attached to a real component or connection, and every correction is an edit to your diagram that you can preview, apply or ignore.

| | Typical practice | System Design Coach |
| --- | --- | --- |
| **Where feedback goes** | A paragraph at the end | Pinned to the component it's about |
| **Corrections** | "You should add a queue" | A previewed change: green is added, red is removed. One click applies it, and undo reverses it. |
| **Scoring** | A gut feeling | 1–4 on eight rubric dimensions, with what 1, 2, 3 and 4 look like |
| **Learning style** | One fixed style | **Learn:** asks before telling, gives hints. **Interview:** probes like an interviewer and holds suggestions until the end. |
| **Over time** | Starts from zero each time | `progress.md` records scores and weak spots, and the next session targets them |

## The board

The board is designed to look like a technical drawing rather than a generic diagram editor.

- **Blueprint theme.** A drafting-blue board with a grid that pans and zooms, white paper tiles with line icons, and curved connections. Asynchronous connections animate as moving dashes. Yellow marks selection, and red marks redlines. A light paper theme is one toggle away.
- **Title block.** Project, revision, date, time, reviewer and status (Draft, In review, Redlined, Approved), as in an engineering drawing.
- **Component dock.** 18 types: client, mobile, DNS, CDN, load balancer, API gateway, service, worker, cron, cache, SQL, NoSQL, blob storage, search, queue, stream, external service and note.
- **Coach panel.** Tabs for **Brief** (the problem, with an interview-stage checklist), **Notes** (requirements, estimates, API and data model), **Selected**, **Coach** (the feedback) and, when you ask for it, **Cloud**.
- **Cloud view.** Ask how the design would run on AWS, Google Cloud or Azure, and the board relabels each component with that cloud's managed service, with rough costs, comparison bars and cloud-specific redlines. Claude can also write starter infrastructure code. It never creates cloud resources unless you tell it to.
- **Accessibility.** Keyboard focus throughout, 44 px touch targets, and no motion when `prefers-reduced-motion` is set.

To use it, drag a component up from the dock (or double-click the board), drag from the yellow dot on a component's right edge to connect it, and double-click to rename.

## How it works

```text
 browser canvas  ──autosave──▶  draft.json
       │                                          scripts/wait_for_submission.py
       └──Hint / Review / Finish──▶  submission.json  ──────────────▶  Claude reads the diagram as text
                                                                           │
       canvas polls every 2 s  ◀──────────  review.json  ◀──validate──  Claude writes the review
```

`scripts/server.py` serves the canvas and a small JSON API on 127.0.0.1. Every session is a folder of plain JSON files in `~/.system-design-coach/<date>-<slug>/`, so you can read, diff or keep any of it.

| File | Written by | Holds |
| --- | --- | --- |
| `problem.json` | Claude | The brief: functional and non-functional requirements, scale, timebox |
| `draft.json` | The canvas | Your work in progress, autosaved |
| `submission.json` | The canvas | Each Hint, Review or Finish, versioned, with every version kept in `history/` |
| `review.json` | Claude | Annotations, scores, suggested changes and, at the end, a reference diagram |
| `cloud.json` | Claude | Optional per-cloud service mapping, costs and annotations |

Before Claude reviews, `wait_for_submission.py` runs some quick heuristic checks: isolated components, clients talking straight to a database, components nothing can reach, and databases with no replication mentioned. Claude treats these as leads to verify, not as findings. After writing a review, Claude runs `validate_review.py`, which checks that every id, severity, score and change operation is valid before the board shows it.

### Rubric

Each review scores eight dimensions from 1 (missing) to 4 (strong): requirements and scope, estimates, API and data model, high-level architecture, scalability, reliability, data and consistency, and trade-offs and communication. Expectations follow your level: a junior needs a working end-to-end path, while a senior is expected to cover bottlenecks, failure modes and consistency choices. The full rubric, the common mistakes and the hint ladder are in [`references/rubric.md`](references/rubric.md).

## Problem bank

| Problem | Level |
| --- | --- |
| URL shortener | Junior, mid |
| Rate limiter | Mid |
| Notification system | Mid |
| Typeahead / autocomplete | Mid |
| Chat / messaging | Mid, senior |
| News feed | Mid, senior |
| Web crawler | Mid, senior |
| Ticket booking / hotel reservations | Mid, senior |
| Video platform (YouTube-like) | Senior |
| Ride sharing (Uber-like) | Senior |
| Distributed key-value store | Senior |
| Bring your own | Any |

Each entry lists scale numbers and what a strong answer covers: [`references/problems.md`](references/problems.md).

## Security

- The server binds to `127.0.0.1` only and rejects requests whose `Host` header isn't local, which blocks DNS-rebinding attacks from other websites.
- Session data stays in `~/.system-design-coach/` on your machine. Your diagram reaches Claude the same way the rest of your Claude Code conversation does.
- The canvas loads its fonts (IBM Plex) from Google Fonts. It makes no other outside requests.
- The skill only reads and writes its own session files. In the cloud view it writes starter code to your repo when you ask, and never creates or changes cloud resources on its own.

## Development

```text
SKILL.md                         instructions Claude follows to run a session
assets/canvas.html               the whole board: vanilla JS and SVG in one file
scripts/server.py                local server and JSON API
scripts/wait_for_submission.py   waits for a submission and prints it as text
scripts/validate_review.py       checks review.json
scripts/sdlib.py                 shared helpers and the list of node types
references/                      rubric, problem bank, review.json and cloud.json formats
```

Run the board on its own against a scratch folder:

```sh
python3 scripts/server.py --dir /tmp/sdc-test --open
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # print the live draft
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

To test a change to the board, drive the canvas with Playwright (headless Chromium), write a sample `review.json` into the folder, screenshot both themes, and check the page logs no errors.

If you add a node type, add it to both `NODE_TYPES` in `scripts/sdlib.py` and `TYPES` in `assets/canvas.html`. The two lists must match.

## Roadmap

- **Repo mode.** Claude maps your real codebase into a diagram, with a `file:line` reference on every component. You draw the system from memory, and Claude redlines the differences.
- **Real cloud pricing.** Use the AWS Pricing MCP server or Infracost instead of rough estimates.
- **Mixed cloud.** Include cross-cloud data transfer cost and latency, and redline splits that don't pay off.

## Contributing

Issues and pull requests are welcome. For a change to the board, include screenshots of both themes.
