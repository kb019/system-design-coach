# Security policy

## Reporting a vulnerability

Please don't open a public issue for a security problem. Report it privately through
GitHub's [private vulnerability reporting](https://github.com/kb019/system-design-coach/security/advisories/new)
for this repository. You should hear back within a week.

Fixes go into the latest version on `main`; older copies are not patched.

## What the skill does on your machine

- The board server (`scripts/server.py`) binds to `127.0.0.1` only and rejects requests whose `Host` header isn't
  local, to block DNS rebinding from other websites.
- Session data stays in `~/.system-design-coach/`. The board loads fonts from Google Fonts and
  makes no other outside requests.
- In the cloud view, Claude writes starter infrastructure code only when asked, and never
  creates cloud resources on its own.

Problems in these areas, such as a way for a website to reach the local board, are in scope.
