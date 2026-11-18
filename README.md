<p align="center">
  <img src="assets/banner.svg" alt="Checkpointer" width="100%">
</p>

Checkpointer is a Chrome extension for long pages. You mark a passage, and later you can jump
straight back to it, even if the page has grown since, re-rendered itself, or only loads its content
as you scroll.

It's most useful for long conversations and documents, where "I was reading something around
here" isn't much help.

<p align="center">
  <img src="assets/demo.gif" alt="Picking a point, then the cat finding it again after the page reloads" width="80%">
</p>

There is a cat in the panel. When you go back to a checkpoint and the passage isn't on screen yet,
it leaves the panel and searches the page for you. It looks happy when it finds the spot and
a bit sad when it can't. It's there partly for fun, but it also shows you what the extension is doing.

## Installing

It isn't on the Chrome Web Store yet, so you load it from source:

1. Download or clone this repository.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the repository folder.
4. Pin Checkpointer from the Extensions menu if you want it handy.

Chrome has a [short guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
on loading unpacked extensions if you get stuck.

## Using it

Click the extension icon and choose **Open checkpoints**, or press **Alt+Shift+C**. If that shortcut
clashes with something else, you can change it at `chrome://extensions/shortcuts`.

- The cat asks where to leave a checkpoint. Press the round **Pick** button next to it and the cat
  picks up a flag and watches your pointer. The paragraph, list item or other box under the pointer
  is highlighted; click to save that box, and a flag drops onto it. Escape cancels.
- Click a checkpoint in the list to go back to it. The same box gets a short highlight.
- The pencil renames a checkpoint and the × deletes it. The round **Clear** button on the other
  side of the cat deletes every checkpoint on the page, after a second click to confirm.
- The "saved checkpoints" row collapses and expands the list.

The panel has to be opened again after you reload a page, but your checkpoints are kept, including
across browser restarts.

## How it finds your place

Saving a checkpoint stores a quote of the passage, the text just before and after it, and roughly
where on the page it was. Going back, it looks for that quote in the page, preferring the match whose
surroundings agree.

If the passage is on the page, it scrolls there and keeps adjusting for a few seconds, because images
and late-loading content tend to push things around.

If it isn't on the page, it's probably hiding in content the site hasn't loaded: older chat
messages, a virtualized list, an infinite feed, or text that renders after the page "finishes" loading.
In that case Checkpointer jumps to where the passage used to be and works outward, up and down,
checking each time the page changes. It only gives up once the page has finished loading and gone
quiet for a few seconds. Scrolling yourself, pressing Escape, or clicking Stop ends the search at
any point.

Saved scroll positions are only used to decide where to start looking. The passage itself is always
found by its text.

## What it stores

Checkpoints live in `chrome.storage.local`, so they stay on your machine. Each one has the page URL,
the quote and its surrounding text, your label, a timestamp, and the position hints described
above. Nothing is sent anywhere and there are no accounts, analytics or network calls.

The extension asks for `activeTab`, `scripting` and `storage`, and nothing runs on a page until
you open Checkpointer there.

Checkpoints are kept per URL, including the query string but not the `#fragment`, with a limit of
100 per page.

## Things it can't do

- The passage has to show up in the page's DOM at some point. If a site never loads its old
  content, there's nothing to find.
- Passages that have been heavily edited or deleted may not be found.
- It works on top-level pages and ordinary text. Iframes, closed shadow DOM, canvas, text fields
  and PDF viewers are out.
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

```
manifest.json           Manifest V3 manifest (must stay at the root)
src/
  background.js         Service worker: storage and the keyboard shortcut
  content/
    anchors.js          Saving, finding, scrolling and searching. No UI
    content.js          The panel and the cat's behaviour
    styles.js           The panel's CSS, which lives in a shadow root
    cat.js              The cat drawing
  popup/                The toolbar popup (html, css, js)
icons/                  Extension icons and the SVG source
Banner and demo GIF used in this README
tests/
  background.test.cjs   Service worker test (Node)
  e2e.mjs               Search checks in real Chrome
```

Pull requests and bug reports are welcome (see [CONTRIBUTING.md](CONTRIBUTING.md)). If a checkpoint
fails to come back on a particular site, the site and what you saw (wrong spot, "could not find it",
nothing happening) is the most useful thing to include.

## License

MIT. See [LICENSE](LICENSE).
