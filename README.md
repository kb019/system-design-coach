<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. Draw your design and get it reviewed by Claude." width="640">
  </picture>
</h1>

**Draw your design and get it reviewed by Claude.**<br>
A whiteboard for system design practice, with comments on each part, a scorecard, and fixes you apply in one click.

[![Claude Code plugin](https://img.shields.io/badge/claude_code-plugin-bf4520?style=flat-square)](#install)
[![Python 3.8+](https://img.shields.io/badge/python-3.8%2B-555555?style=flat-square)](skills/system-design-coach/scripts/server.py)
[![Dependencies: none](https://img.shields.io/badge/dependencies-none-555555?style=flat-square)](#architecture)
[![Version](https://img.shields.io/badge/version-0.1.0-555555?style=flat-square)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-555555?style=flat-square)](LICENSE)

**[Install](#install)** · **[Quickstart](#quickstart)** · **[How it works](#how-it-works)** · **[Contributing](CONTRIBUTING.md)**

<code>/plugin install system-design-coach --marketplace kb019/system-design-coach</code>

<br><br>

<img src="docs/assets/demo.gif" width="900" alt="Demo: typing /system-design-coach in Claude Code, picking a problem, level and mode from the options Claude offers, drawing a URL shortener on the board, asking for a review, Claude's redline and scorecard appearing, previewing and applying a suggested cache, then viewing the design on AWS with monthly costs.">

</div>

Ask Claude Code for a session, in your own words:

- *"Give me a mock system design interview."*
- *"I want to practise a rate limiter, junior level, learn mode."*
- *"Review the notification service I'm about to draw."*

A board opens in your browser. You drag in components, connect them and write your estimates. Claude reads the
diagram as data, not as a picture, so every comment lands on a real component and every fix is an edit you can
preview, apply or undo. No accounts, no extra services, nothing to install but the skill.

---

## Install

You need [Claude Code](https://claude.com/claude-code), Python 3.8+, and a browser.

```text
/plugin install system-design-coach --marketplace kb019/system-design-coach
```

Restart Claude Code, then ask for a session. Other ways to install:

<details>
<summary><b>Claude Code older than 2.1.275</b></summary>

Add the marketplace first, then install from it:

```text
/plugin marketplace add kb019/system-design-coach
/plugin install system-design-coach@system-design-coach
```

</details>

<details>
<summary><b>As a plain skill (macOS / Linux)</b></summary>

Clone the repo and link the skill into your skills folder. `git pull` keeps it up to date.

```bash
git clone https://github.com/kb019/system-design-coach.git
ln -s "$PWD/system-design-coach/skills/system-design-coach" ~/.claude/skills/system-design-coach
```

</details>

<details>
<summary><b>As a plain skill (Windows)</b></summary>

Same idea, with a directory junction instead of a symlink:

```powershell
git clone https://github.com/kb019/system-design-coach.git
cmd /c mklink /J "$env:USERPROFILE\.claude\skills\system-design-coach" "$PWD\system-design-coach\skills\system-design-coach"
```

</details>

<details>
<summary><b>Uninstall</b></summary>

Ask Claude to *"uninstall the system design coach"*. It asks whether to keep your saved sessions, stops any running
board, and removes the skill. For a plugin install, finish with:

```text
/plugin uninstall system-design-coach@system-design-coach
```

</details>

---

## How it compares

| | Reading an article | A mock interview on a call | System Design Coach |
|---|---|---|---|
| Feedback | none | a paragraph at the end | pinned to the component it's about |
| Corrections | none | "you should add a queue" | previewed on your diagram, applied in one click |
| Scoring | none | a gut feeling | 1–4 on eight rubric dimensions |
| When you're stuck | reread | wait for a hint | **Ask** any time |
| Next session | starts from zero | starts from zero | picks up your weak spots |

The coach reviews what's on the board, not what you meant to draw. Commit to a design and let it be marked up: the
more you write down (estimates, APIs, the data model), the sharper the review.

---

## What it does

<table align="center">
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/board-paper.png" alt="The board in the light paper theme, with the problem brief and the interview-stage checklist."><br>
      <b>The brief and your notes</b><br>
      <sub>Requirements, scale, and an interview-stage checklist</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/board-cloud.png" alt="The design mapped to AWS services, with monthly costs compared across AWS, Google Cloud and Azure."><br>
      <b>The cloud view</b><br>
      <sub>Your design as AWS, Google Cloud or Azure services, with rough costs</sub>
    </td>
  </tr>
</table>

- **Redlines on the board.** Problems get a red-pen ring; questions and good calls get badges.
- **One-click fixes.** Suggestions preview in place (green added, red removed) and apply with undo.
- **A real rubric.** Requirements, estimates, API and data model, architecture, scalability, reliability,
  consistency, and trade-offs, calibrated from junior to staff.
- **Learn or interview mode.** Learn mode asks before it tells. Interview mode probes and saves its suggestions for
  the end.
- **The whole conversation.** The Coach tab keeps every question and review, with the latest one live.
- **Any component.** 18 built-in types, plus **Custom** for anything else: name it and say what it is.

---

## Quickstart

```text
> /system-design-coach
```

Claude offers a few problems, asks your level and mode, and opens the board at `http://127.0.0.1:8765`. Drag
components up from the dock, connect them from the yellow dot, put estimates and APIs in **Notes**, then:

| Button | You get |
|---|---|
| **Review my design** | Comments, redlines, scores and suggested fixes for the stage you're at |
| **Ask** | One nudge when you're stuck; type a question first to point it at what you need |
| **Full review** | The complete scorecard, your top three things to study, and a reference solution |

To compare clouds, type *"how would this run on AWS, Google Cloud and Azure?"* in the message box. A switch appears
above the board once Claude has mapped the design.

---

## How it works

```text
 board ──Ask / Review / Full review──▶ submission.json ──▶ Claude reads the diagram as text
   ▲                                                               │
   └──────── board refreshes every 2 s ◀──── review.json ◀─────────┘ Claude writes the review
```

A small local server serves the board and keeps each session as plain JSON in
`~/.system-design-coach/<date>-<problem>/`: the brief, your autosaved draft, your latest submission, Claude's review,
the conversation, an optional cloud plan, and a `progress.md`. Each review is validated before the board shows it.

### Architecture

```text
.claude-plugin/              plugin and marketplace manifests
hooks/hooks.json             stops running boards when a session ends
skills/system-design-coach/
  SKILL.md                   the instructions Claude follows
  assets/board/              the whiteboard: HTML, CSS and JS, no build step
  scripts/                   local server, submission wait, review validator, uninstall
  references/                rubric, problem bank, review and cloud formats
```

---

## What this skill accesses

- **Your browser, locally.** The board runs on `127.0.0.1` and rejects requests from other sites.
- **One folder.** Sessions live in `~/.system-design-coach/`. Nothing is sent anywhere except through your normal
  Claude Code conversation. The board loads its fonts from Google Fonts; no other outside requests, no telemetry.
- **Your repo, only when asked.** In the cloud view, Claude writes starter infrastructure code if you ask for it. It
  never creates cloud resources.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

---

## It's working if…

- The board opens on its own, or Claude gives you a `http://127.0.0.1:…` link.
- The status line at the bottom of the coach panel shows a green dot.
- After **Review my design**, comments and red rings appear within a few seconds of Claude finishing.

If nothing comes back, check the terminal: Claude may be waiting for an answer from you.

---

## When *not* to use this skill

- **Low-level design.** Class diagrams, design patterns and code structure aren't what it's built for.
- **Production architecture sign-off.** It's a coach. Its cloud costs are rough estimates, not quotes.
- **Drawing for its own sake.** If you just need a diagram, a diagramming tool is faster.

---

## Contributing

Issues and pull requests are welcome, especially new practice problems. See [CONTRIBUTING.md](CONTRIBUTING.md) to
run the board without Claude, test a change, or add a problem. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

**Roadmap:** a repo mode that maps your real codebase so you can redraw it from memory, and real cloud pricing
through the AWS Pricing MCP server or Infracost.

## License

[MIT](LICENSE)
