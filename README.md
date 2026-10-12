# Checkpointer

A dependency-free Chrome extension that marks passages in long pages and conversations, then takes you back as content grows.

## Install

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and choose this folder:
   `C:\Users\96110\Documents\Projects\personal_projects\checkpointer`
3. Pin Checkpointer in Chrome's Extensions menu.
4. Open a conversation or web page, click the extension, then **Open checkpoints**.

Chrome's [official installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) explains loading unpacked extensions.

## Use

- **Pick a point**: click a text passage on the page. Escape cancels picking.
- **Mark here**: save selected text, or the passage near the upper part of your current view.
- Click a saved checkpoint to return to that passage. A brief highlight shows the destination.
- Use the pencil to rename (Enter saves; Escape cancels), or × to delete.
- **Alt+Shift+C** opens/closes the panel. Change conflicting shortcuts at `chrome://extensions/shortcuts`.
- Reopen the panel after reloading a page. Checkpoints survive browser restarts.

## How it stays in place

A checkpoint stores a text quote, surrounding text, a stable element/message selector when available, and the desired viewport offset. While the page stays open it also keeps a live text range. On return it resolves the content again and computes its current position, including nested scroll containers. Saved absolute scroll positions are never used to identify content.

If the site's framework replaces message elements, the quote and stable identity allow the passage to be found again. Duplicate quotes use surrounding context; unresolved ties display a message instead of choosing a passage arbitrarily.

## Demo and verification

Open `demo.html` in Chrome. For local files, turn on **Allow access to file URLs** in Checkpointer's extension details. Mark a paragraph, add messages above/below it, or rebuild the message elements, then return to the checkpoint.

- Open `tests/regression.html` in Chrome for 16 browser checks. This fixture tests anchors and the panel with a mocked Chrome message/storage bridge.
- Run `node --test tests/background.test.cjs` for the service-worker storage test.
- Recorded results: `tests/results.txt`.

These checks passed in headless Chrome and Node. Loading the actual extension in Chrome and testing a signed-in ChatGPT conversation have not been verified.

## Data and permissions

Only `activeTab`, `scripting`, and `storage` are requested. The page script runs when you invoke the extension; there is no blanket access to every website. See Chrome's [activeTab documentation](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab).

Checkpoints stay in `chrome.storage.local` on this Chrome profile. They include the page URL, a quote of up to 200 characters, up to 64 characters of context on either side, your label, selector, timestamp, and viewport offset. There are no network calls, analytics, accounts, or external dependencies. Deleting the final checkpoint removes that page's stored entry. Uninstalling removes extension storage.

## Current limits

- Text must exist in the loaded DOM. Virtualized or unloaded old messages need to be loaded by the site before they can be found.
- Heavily edited/deleted passages may not resolve. Identical passages without distinguishing identity/context may be ambiguous.
- Supports top-level pages and ordinary DOM text; iframe content, closed shadow DOM, canvas, editable fields, and PDF viewers are outside this first version.
- Chrome internal pages and the Chrome Web Store do not allow injection.
- Checkpoints are keyed by full URL including query parameters, excluding the fragment. Separate conversation paths get separate lists; hash-only app routes share a list.
- Maximum 100 checkpoints per page. Chrome's local storage quota still applies across all pages.
