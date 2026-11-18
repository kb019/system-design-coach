# Contributing

Thanks for taking a look. Bug reports, ideas and pull requests are all welcome.

## Reporting a bug

The most useful thing you can tell me is **which site or page** it happened on and **what you
saw**: it landed in the wrong place, it said "could not find it", or nothing happened at all. If
the page is public, a link helps a lot. Your Chrome version and whether the checkpoint was saved
with **Mark here** or **Pick a point** are also worth including.

## Setting up

There's no build step and the extension itself has no dependencies.

```sh
git clone <this repository>
cd checkpointer
npm install        # only installs Prettier and puppeteer-core for development
```

Then in Chrome open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and
choose the repository folder. After changing code, click the reload icon on the extension's card
and refresh the page you're testing on. Open pages keep running the old code until they're
refreshed.

## Before you open a pull request

```sh
npm run format       # Prettier; `npm run format:check` only reports
npm test             # background service worker
npm run test:e2e     # the search in real Chrome (a few minutes); `:quick` skips the slowest
```

The end-to-end tests need Chrome. Set `CHROME_PATH` if it isn't in a standard location.

If you fix a case where a checkpoint didn't come back, a new page in `tests/e2e.mjs` that
reproduces it is the best way to show the fix works and to keep it working.

## Where things are

| Path                     | What it is                                                             |
| ------------------------ | ---------------------------------------------------------------------- |
| `src/content/anchors.js` | Saving, finding, scrolling and searching. No UI. Most fixes land here. |
| `src/content/content.js` | The panel and the cat's behaviour.                                     |
| `src/content/styles.js`  | The panel's CSS.                                                       |
| `src/content/cat.js`     | The cat drawing.                                                       |
| `src/background.js`      | Storage and the keyboard shortcut.                                     |
| `src/popup/`             | The toolbar popup.                                                     |

## Guidelines

- Keep the extension dependency-free and offline. No network calls, analytics or remote code.
- Keep the permissions as they are (`activeTab`, `scripting`, `storage`) unless there's a strong
  reason.
- Small, focused pull requests are easier to review than big ones.
- Be kind. This is a small project and everyone here is doing it for fun.
