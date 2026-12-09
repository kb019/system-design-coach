<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. Draw the system. Claude marks it up." width="640">
  </picture>
</p>

<p align="center">
  <a href="#install"><img alt="Claude Code plugin" src="https://img.shields.io/badge/claude_code-plugin-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="skills/system-design-coach/scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center">
  <b>Practise system design on a live whiteboard that Claude reviews.</b><br>
  You draw the architecture. Claude redlines the problems, scores it, and suggests fixes you apply in one click.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#problem-bank">Problems</a> ·
  <a href="#development">Development</a>
</p>

<p align="center">
  <img src="docs/assets/demo.gif" width="900" alt="Demo: typing /system-design-coach in Claude Code, picking a problem, level and mode from the options Claude offers, drawing a URL shortener on the board, asking for a review, Claude's redline and scorecard appearing, previewing and applying a suggested cache, then viewing the design on AWS with monthly costs.">
</p>

## Features

- **Feedback on the board, not in a paragraph.** Comments are pinned to the component they're about, and problems get a red-pen ring.
- **One-click fixes.** Suggested changes preview on your diagram (green added, red removed) and apply with undo.
- **A real rubric.** Scores from 1 to 4 on eight dimensions, from requirements and estimates to scalability, reliability and trade-offs, calibrated from junior to staff.
- **Learn or interview mode.** Learn mode asks before it tells and gives hints. Interview mode probes like an interviewer and keeps its suggestions for the end.
- **Cloud view.** See the design as AWS, Google Cloud or Azure services, with rough monthly costs.
- **Remembers your weak spots.** Each session saves its scores, and the next one steers toward what you need to practise.

## Install

Requires [Claude Code](https://claude.com/claude-code), Python 3.8+, and a browser. No other dependencies.

**As a plugin (recommended)**

```text
/plugin install system-design-coach --marketplace kb019/system-design-coach
```

On Claude Code older than 2.1.275, add the marketplace first:

```text
/plugin marketplace add kb019/system-design-coach
/plugin install system-design-coach@system-design-coach
```

**As a skill**

```bash
git clone https://github.com/kb019/system-design-coach.git
ln -s "$PWD/system-design-coach/skills/system-design-coach" ~/.claude/skills/system-design-coach
```

On Windows, replace the second line with
`cmd /c mklink /J "%USERPROFILE%\.claude\skills\system-design-coach" "%CD%\system-design-coach\skills\system-design-coach"`.

## Quick start

Ask Claude Code for a session, in your own words or with the command:

```text
> give me a mock system design interview
> /system-design-coach URL shortener, mid level, learn mode
```

As a plugin, the command is `/system-design-coach:system-design-coach`. Claude agrees a problem with you and opens
the board at `http://127.0.0.1:8765`. Drag components up from the dock, connect them from the yellow dot, put
estimates and APIs in **Notes**, then press:

| Button | You get |
|---|---|
| **Hint** | One nudge. No scores, no answers. |
| **Request review** | Comments, redlines, scores and suggested fixes for the stage you're at. |
| **Finish** | The final scorecard, your top three things to study, and a reference solution. |

<table>
  <tr>
    <td width="50%"><img src="docs/assets/board-paper.png" alt="The board in the light paper theme, with the problem brief and the interview-stage checklist."></td>
    <td width="50%"><img src="docs/assets/board-cloud.png" alt="The design mapped to AWS services, with monthly costs compared across AWS, Google Cloud and Azure."></td>
  </tr>
  <tr>
    <td align="center"><sub>Paper theme with the brief</sub></td>
    <td align="center"><sub>Cloud view with cost comparison</sub></td>
  </tr>
</table>

## How it works

```text
 board ──Hint / Review / Finish──▶ submission.json ──▶ Claude reads the diagram as text
   ▲                                                          │
   └──────── board refreshes every 2 s ◀──── review.json ◀────┘ Claude writes the review
```

A small local server (`127.0.0.1` only, Python standard library) serves the board and saves everything as plain JSON
in `~/.system-design-coach/<date>-<problem>/`: the brief, your autosaved draft, your latest submission, Claude's
review, an optional cloud plan, and a `progress.md` once you finish. Claude reads your diagram as data, not as an
image, so every comment and fix points at a real component. Each review is validated before the board shows it.

## Problem bank

URL shortener · Rate limiter · Notification system · Typeahead · Chat · News feed · Web crawler · Ticket booking ·
Video platform · Ride sharing · Distributed key-value store · or bring your own system.

Each comes with scale numbers and what a strong answer covers, from junior to senior level:
[references/problems.md](skills/system-design-coach/references/problems.md).

## Privacy and security

- Runs locally. The board binds to `127.0.0.1` and rejects requests from other sites.
- Your sessions stay in `~/.system-design-coach/`. No telemetry; the only outside request is for fonts.
- Claude never creates cloud resources unless you ask. See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Uninstall

Ask Claude to **uninstall the system design coach**. It asks whether to keep your saved sessions, stops any running
board, and removes the skill. For a plugin install, finish with `/plugin uninstall system-design-coach@system-design-coach`.

## Development

```text
.claude-plugin/              plugin and marketplace manifests
hooks/hooks.json             stops running boards when a session ends
skills/system-design-coach/
  SKILL.md                   the instructions Claude follows
  assets/board/              the whiteboard: HTML, CSS and JS, no build step
  scripts/                   local server, submission wait, review validator, uninstall
  references/                rubric, problem bank, review and cloud formats
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to run the board without Claude, test a change, or add a problem.
Changes are listed in [CHANGELOG.md](CHANGELOG.md).

**Roadmap:** a repo mode that maps your real codebase so you can redraw it from memory, and real cloud pricing
through the AWS Pricing MCP server or Infracost.

## License

[MIT](LICENSE)
