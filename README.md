<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. Draw the system. Claude marks it up." width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**A system design coach with a live whiteboard, built as a Claude Code skill.**

You draw an architecture in a browser canvas. Claude reads it as structured JSON, reviews it against a rubric, and
writes feedback back onto the board: comments pinned to components, red-pen rings on problems, a 1–4 scorecard, and
suggested changes you can preview (green is added, red is removed) and apply in one click, with undo.

**Draw first, then ask.** The coach reviews what is on the board, not what you meant to draw, so it pays off when you
commit to a design and let it be marked up: the more you put down (estimates, APIs, the data model), the sharper the
review.

[Quick start](#quick-start) · [The idea](#the-idea) · [The board](#the-board) · [How it works](#how-it-works) ·
[Problem bank](#problem-bank) · [Security](#security) · [Roadmap](#roadmap) · [Changelog](CHANGELOG.md)

> Early version. **The board runs locally** on `127.0.0.1` and stores every session as plain JSON in
> `~/.system-design-coach/`. Expect the board, the problem bank and the review format to keep changing.

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="The blueprint board with a URL shortener design under review. The links database has a red ring and an issue badge, a suggested Redis cache is previewed in green with a dashed outline, the removed direct link to the database is shown in red, and the coach panel on the right shows the review, the next step and a five-row scorecard.">
  <br>
  <sub>A review in progress: one redline, a question, two good calls, a scorecard, and a suggested cache being previewed.</sub>
</p>

## News

- **[2026.12]** First public release: learn and interview modes, redlines, one-click suggested changes, and the cloud view.

## Install

It runs wherever Claude Code does (**macOS, Linux and Windows**). You need [Claude Code](https://claude.com/claude-code),
Python 3.8 or later, and a browser. The skill uses only the Python standard library: no npm, no build step.

Clone it into your Claude Code skills folder:

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

To update it later:

```bash
git -C ~/.claude/skills/system-design-coach pull
```

### Uninstall

Ask Claude to **"uninstall the system design coach"**. It asks whether to keep or delete your saved sessions and
progress, then stops any running board and removes the skill. You can also run it yourself:

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # asks you
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # or --keep-sessions
```

Sessions live in `~/.system-design-coach/`, outside the skill folder, so deleting the skill folder by hand keeps them.
If you linked the skill folder instead of cloning it, uninstalling removes only the link.

## Quick start

### Start a session

Start Claude Code anywhere and ask for one:

```text
> give me a mock system design interview
> I want to practise designing a URL shortener, mid level
> review the architecture I'm about to draw for our notification service
```

Claude agrees a problem, a level (junior to staff) and a mode with you, opens the board at `http://127.0.0.1:8765`,
and waits. If you've practised before, it reads your progress and steers toward your weak spots.

### Draw and submit

Drag a component up from the dock (or double-click the board), drag from the yellow dot on a component's right edge to
connect it, and double-click to rename. Put requirements, estimates, the API and the data model in the **Notes** tab.
Then press one of three buttons:

| Button | What you get |
|---|---|
| **Hint** | One nudge from the hint ladder. No scores, no answers. |
| **Request review** | Comments, redlines, scores and suggested changes for the stage you're at. |
| **Finish** | The final scorecard, your strengths, the top three things to study, and a reference diagram. |

You can type a question in the message box next to the buttons, or talk to Claude in the terminal as usual.

## The idea

Most system design practice is either a static article or a mock interview over a video call, where feedback arrives
as a paragraph after the fact. A whiteboard review with a senior engineer works better: they point at the box that's
wrong, ask why it's there, and sketch the fix next to yours. **This skill does that review.** Claude reads your diagram
as data rather than as an image, so every comment is attached to a real component or connection, and every correction
is an edit to your diagram that you can preview, apply or ignore.

| | Typical practice | System Design Coach |
|---|---|---|
| Where feedback goes | a paragraph at the end | pinned to the component it's about, with a red ring on problems |
| Corrections | "you should add a queue" | a previewed change (green added, red removed), applied in one click and undoable |
| Scoring | a gut feeling | 1–4 on eight rubric dimensions, with what each score looks like |
| Coaching style | one fixed style | **learn** asks before it tells and gives hints; **interview** probes like an interviewer and holds suggestions until the end |
| Over time | starts from zero each time | each session's `progress.md` records scores and weak spots, and later sessions target them |

## The board

The board is designed to look like a technical drawing rather than a generic diagram editor: a drafting-blue
**blueprint** theme with a grid that pans and zooms, white paper tiles with line icons, and curved connections, where
asynchronous ones animate as moving dashes. Yellow marks selection, red marks redlines.

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="The same design in the light paper theme, with the Brief tab open showing the problem, what it must do, how well it must do it, scale, out of scope, and the interview-stage checklist.">
  <br>
  <sub>The paper theme, with the brief and its interview-stage checklist.</sub>
</p>

- **Title block.** Project, revision, date, timer, reviewer and status (Draft, In review, Redlined, Approved), as on an
  engineering drawing.
- **Component dock.** 18 types: client, mobile, DNS, CDN, load balancer, API gateway, service, worker, cron, cache, SQL,
  NoSQL, blob storage, search, queue, stream, external service and note.
- **Coach panel.** **Brief** (the problem, with an interview-stage checklist), **Notes**, **Selected**, **Coach** (the
  feedback) and, when you ask for it, **Cloud**.
- **Accessibility.** Keyboard focus throughout, 44 px touch targets, and no motion when `prefers-reduced-motion` is set.

### Cloud view

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="The design switched to AWS: each component is relabelled with its AWS service, such as Application Load Balancer, ECS Fargate, Aurora PostgreSQL, SQS and Lambda, with the original name underneath. The Cloud tab compares monthly estimates for AWS, Google Cloud and Azure and lists each service's cost, with a redline on Aurora.">
  <br>
  <sub>The same design on AWS, compared with Google Cloud and Azure.</sub>
</p>

Ask how the design would run on AWS, Google Cloud or Azure, and a switch appears above the board. Each component is
relabelled with that cloud's managed service, with rough monthly costs, comparison bars and cloud-specific redlines.
Claude can also write starter infrastructure code (Terraform by default) in your repo. **It never creates cloud
resources unless you tell it to.**

## How it works

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` serves the canvas and a small JSON API on `127.0.0.1`. Every session is a folder of plain JSON
files in `~/.system-design-coach/<date>-<slug>/`, so you can read, diff or keep any of it.

| File | Written by | Holds |
|---|---|---|
| `problem.json` | Claude | the brief: requirements, scale, timebox |
| `draft.json` | the canvas | your work in progress, autosaved |
| `submission.json` | the canvas | each Hint, Review or Finish, versioned, with every version kept in `history/` |
| `review.json` | Claude | annotations, scores, suggested changes and, at the end, a reference diagram |
| `cloud.json` | Claude | optional per-cloud service mapping, costs and annotations |
| `progress.md` | Claude | after Finish: this session's scores, weak spots and what to practise next |

Before Claude reviews, `wait_for_submission.py` runs quick heuristic checks: isolated components, clients talking
straight to a database, components nothing can reach, and databases with no replication mentioned. Claude treats these
as leads to verify, not as findings. After writing a review, `validate_review.py` checks every id, severity, score
and change operation before the board shows it.

### Rubric

Each review scores eight dimensions from 1 (missing) to 4 (strong): requirements and scope, estimates, API and data
model, high-level architecture, scalability, reliability, data and consistency, and trade-offs and communication.
Expectations follow your level: a junior needs a working end-to-end path, while a senior is expected to cover
bottlenecks, failure modes and consistency choices. The full rubric, common mistakes and the hint ladder are in
[references/rubric.md](references/rubric.md).

## Problem bank

| Problem | Level |
|---|---|
| URL shortener | junior, mid |
| Rate limiter | mid |
| Notification system | mid |
| Typeahead / autocomplete | mid |
| Chat / messaging | mid, senior |
| News feed | mid, senior |
| Web crawler | mid, senior |
| Ticket booking / hotel reservations | mid, senior |
| Video platform (YouTube-like) | senior |
| Ride sharing (Uber-like) | senior |
| Distributed key-value store | senior |
| Bring your own | any |

Each entry lists scale numbers and what a strong answer covers: [references/problems.md](references/problems.md).

## Security

The board is a local tool. It binds to `127.0.0.1` only, and it only reads and writes its own session files.

- Requests whose `Host` header isn't local are rejected, which blocks DNS-rebinding attacks from other websites.
- Session data stays in `~/.system-design-coach/` on your machine. Your diagram reaches Claude the same way the rest of
  your Claude Code conversation does.
- No telemetry. The canvas loads its fonts (IBM Plex) from Google Fonts and makes no other outside requests.
- In the cloud view, Claude writes starter code to your repo only when you ask, and never creates or changes cloud
  resources on its own.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Development

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # the board on a scratch folder
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # print the live draft as text
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # check a review.json you wrote
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| Path | Purpose |
|---|---|
| `SKILL.md` | instructions Claude follows to run a session |
| `assets/board/` | the board: `index.html`, styles in `css/`, scripts in `js/` (see its README) |
| `scripts/server.py` | local server and JSON API |
| `scripts/wait_for_submission.py` | waits for a submission and prints it as text |
| `scripts/validate_review.py` | checks `review.json` |
| `scripts/sdlib.py` | shared helpers and the list of node types |
| `scripts/uninstall.py` | keeps or deletes saved sessions, then removes the skill |
| `references/` | rubric, problem bank, and the `review.json` and `cloud.json` formats |

To test a change to the board, drive the canvas with Playwright (headless Chromium), write a sample `review.json` into
the session folder, screenshot both themes, and check the page logs no errors. If you add a node type, add it to both
`NODE_TYPES` in `scripts/sdlib.py` and `TYPES` in `assets/board/js/catalog.js`: the two lists must match.

## Roadmap

- **Repo mode.** Claude maps your real codebase into a diagram, with a `file:line` reference on every component. You
  draw the system from memory, and Claude redlines the differences.
- **Real cloud pricing.** Use the AWS Pricing MCP server or Infracost instead of rough estimates.

## Contributing

Issues and pull requests are welcome, including new practice problems. See [CONTRIBUTING.md](CONTRIBUTING.md) for
how to set up, the ground rules and how to test a change. To report a security problem privately, see
[SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
