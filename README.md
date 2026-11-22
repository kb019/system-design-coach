<p align="center">
  <img src="assets/banner.svg" alt="Checkpointer" width="100%">
</p>

<h3 align="center">Bookmark any passage on any page. Jump back to it, even after the page grows.</h3>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-f2a24f?style=for-the-badge"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-f2a24f?style=for-the-badge&logo=googlechrome&logoColor=white">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-f2a24f?style=for-the-badge">
  <img alt="Local only" src="https://img.shields.io/badge/data-stays%20on%20your%20machine-f2a24f?style=for-the-badge">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#use-it">Use it</a> ·
  <a href="#how-it-finds-your-place">How it works</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#development">Development</a>
</p>

<p align="center">
  <img src="assets/demo.gif" alt="Picking a point, reloading, then the cat scanning up the page until it finds the spot" width="80%">
</p>

Long conversations and documents have a way of swallowing your place. "I was reading something
around here" isn't much help once the page has grown, re-rendered itself, or only loads its content
as you scroll. Checkpointer saves the exact passage, and takes you back to it with one click.

A small cat lives in the panel. When the passage isn't on screen, it leaves the panel and searches
the page for you. It looks happy when it finds the spot and a bit sad when it can't. It's partly for
fun, and partly a live view of what the extension is doing.

## Why it's different

|                                                                                                                                   |                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Saves the text, not a scroll offset.** A pixel position drifts as soon as the page changes. A quote and its surroundings don't. | **Finds content that isn't there yet.** Lazy chats, virtualized lists, infinite feeds and late-rendering apps are searched on purpose. |
| **Waits for the site to draw.** It won't move on while messages on screen are still empty placeholders.                           | **Stays put once found.** It keeps adjusting for a few seconds while images and late content push things around.                       |
| **Private by default.** No accounts, no analytics, no network calls. Nothing runs until you open the panel.                       | **No build, no dependencies.** Plain JavaScript. Read it, change it, load it.                                                          |

## Install

It isn't on the Chrome Web Store yet, so load it from source:

1. Download or clone this repository.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the repository folder.
4. Pin Checkpointer from the Extensions menu if you want it handy.

Chrome has a [short guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
on loading unpacked extensions if you get stuck.

## Use it

Click the extension icon and choose **Open checkpoints**, or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>.
If that shortcut clashes with something else, change it at `chrome://extensions/shortcuts`.

| To                         | Do this                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Save a checkpoint**      | Press the round **Pick** button. The box under your pointer is highlighted. Click it and a flag drops on. <kbd>Esc</kbd> cancels.                                                            |
| **Go back to one**         | Click it in the list. The same box gets a short highlight.                                                                                                                                   |
| **Rename or delete one**   | The pencil renames, the × deletes.                                                                                                                                                           |
| **Delete all on the page** | The round **Clear** button next to the cat. A second click confirms.                                                                                                                         |
| **Change the theme**       | The palette button in the panel header, or the dots in the toolbar popup. Six themes: Marmalade (the default), Matcha, Ocean, Lavender, Rose and Midnight (dark). Your choice is remembered. |
| **Hide the list**          | Click the "saved checkpoints" row.                                                                                                                                                           |
| **Stop a search**          | Click **Stop**, press <kbd>Esc</kbd>, or just scroll.                                                                                                                                        |

The panel has to be opened again after you reload a page, but your checkpoints are kept, including
across browser restarts.

## How it finds your place

Saving a checkpoint stores a quote of the passage, the text just before and after it, which scrolling
area and which message or turn it was in (when the site marks them with an id), and where on screen
it was. Going back, it looks for that quote in the page and prefers the match whose surroundings
agree.

```mermaid
flowchart TD
    A([Click a checkpoint]) --> B{Quote on the page?}
    B -- yes --> C[Scroll there and hold it in place]
    B -- no --> D{Saved message still in the page?}
    D -- yes --> E[Jump to it and wait for the site to draw it]
    D -- no --> F[Sweep up from the bottom, one screen at a time]
    E --> G{Found?}
    F --> G
    G -- yes --> C
    G -- "no, page still loading" --> H[Go back to the bottom and follow the page]
    H --> G
    G -- "no, page went quiet" --> I([Give up with a clear message])
```

<details>
<summary><b>The search in more detail</b></summary>

<br>

If the passage is on the page, it scrolls there and keeps adjusting for a few seconds, because images
and late-loading content tend to push things around.

If it isn't on the page, it's probably hiding in content the site hasn't loaded or drawn yet: older
chat messages, a virtualized list, an infinite feed, or text that renders after the page "finishes"
loading. If the site marks each message with an id (chat sites usually do), the search first jumps
straight to the message the checkpoint was saved in and waits for the site to draw it. If that
doesn't work, or there is no such id, it starts at the bottom where the newest content is and
scrolls up a screen at a time.

It waits for each screen to fill in before moving on, including any message on screen that is still
an empty shell, and checks for the passage every time the page changes. If it reaches the top, it
goes back to the bottom and follows the page for as long as it keeps loading more. It only gives up
once the page has finished loading and gone quiet for a few seconds. Scrolling yourself, pressing
Escape, or clicking Stop ends the search at any point.

The passage itself is always found by its text. The scrolling area and message id are only used to
know where to look.

</details>

## Privacy

Checkpoints live in `chrome.storage.local`, so they stay on your machine. Each one has the page URL,
the quote and its surrounding text, your label, a timestamp, and the position details described
above. Nothing is sent anywhere and there are no accounts, analytics or network calls.

The extension asks for `activeTab`, `scripting` and `storage`, and nothing runs on a page until you
open Checkpointer there. Checkpoints are kept per URL, including the query string but not the
`#fragment`, with a limit of 100 per page.

## Things it can't do

- The passage has to show up in the page's DOM at some point. If a site never loads its old content,
  there's nothing to find.
- Passages that have been heavily edited or deleted may not be found.
- It works on top-level pages and ordinary text. Iframes, closed shadow DOM, canvas, text fields and
  PDF viewers are out.
- Chrome doesn't let extensions run on its own pages or the Web Store. For local `file://` pages,
  turn on "Allow access to file URLs" in the extension's details.

## Development

There's no build step and the extension has no dependencies. The npm packages are only for
formatting and tests.

```sh
npm install
npm run format        # Prettier
npm test              # the background service worker
npm run test:e2e      # checks the search in real Chrome, takes a few minutes
npm run test:e2e:quick
```

The end-to-end test needs Chrome installed. If it isn't in a standard location, set `CHROME_PATH`.
It serves a handful of small pages (static, virtualized, infinite scroll, a chat that loads older
messages, text that renders late), saves a checkpoint on each, reloads, and checks that the passage
comes back to where it was.

<details>
<summary><b>Project layout</b></summary>

```
manifest.json           Manifest V3 manifest (must stay at the root)
src/
  background.js         Service worker: storage, the keyboard shortcut, injecting the panel
  content/              Everything injected into a page (order listed in files.json)
    anchors/            Finding your place. No UI
      util.js             shared setup
      text-index.js       the page's text, indexed so a quote can be found
      scrolling.js        which area scrolls, and how to move it
      capture.js          saving a checkpoint from a picked box
      resolve.js          finding a saved passage on the page again
      hold.js             putting it at the right spot and keeping it there
      seek.js             searching for content that is not loaded yet
    panel/              The panel and the cat
      dom.js              the panel's markup, inside a shadow root
      core.js             shared state, the status line, talking to the service worker
      list.js             the checkpoint list, rename, delete, clear, collapse
      picker.js           picking a box and saving it
      finder.js           going back to a checkpoint
      mascot.js           the cat in the panel
      roamer.js           the cat out on the page
      highlight.js        the outline drawn over a box
      shell.js            open, close, drag, keyboard, URL changes
      themes.js           the colour themes (also loaded by the popup)
      appearance.js       choosing a theme
      styles.js           the panel's CSS
      cat.js              the cat drawing
  popup/                The toolbar popup (html, css, js)
icons/                  Extension icons and the SVG source
assets/                 Banner and demo GIF used in this README
tests/
  background.test.cjs   Service worker test (Node)
  e2e.mjs               Search checks in real Chrome
```

</details>

## Contributing

Pull requests and bug reports are welcome (see [CONTRIBUTING.md](CONTRIBUTING.md)). If a checkpoint
fails to come back on a particular site, the site and what you saw (wrong spot, "could not find it",
nothing happening) is the most useful thing to include.

## License

MIT. See [LICENSE](LICENSE).
