# The board

The whiteboard the user draws on. Plain HTML, CSS and JavaScript that the browser loads as is:
no framework, no bundler, no build step. `scripts/server.py` serves this folder and the JSON API
the board talks to.

## Files

```text
index.html          the page: board, title block, tool cluster, dock and coach panel markup
css/
  tokens.css        colours, fonts and radii; the blueprint and paper themes
  base.css          buttons and form fields
  board.css         layout, title block, tools, dock, tiles, connections, redlines, overlays
  panel.css         coach panel: tabs, panes, feedback, cloud tab, composer, toast
  responsive.css    reduced motion and narrow screens
js/                 (listed in load order)
  catalog.js        component types, icons and colours; severity and cloud lookups
  util.js           $, escaping, local storage, toast, api(), Markdown-lite formatting
  state.js          the diagram, view, selection and server data; undo and redo
  geometry.js       tile sizes, connection curves, screen-to-board coordinates
  suggestions.js    change operations (add_node, remove_edge…), auto-layout, preview diff
  render.js         draws the board, badges, redlines and the preview banner; zoom and fit
  selection.js      selecting, the Selected tab, add and delete, renaming in place
  interaction.js    pointer, wheel and keyboard input
  palette.js        the component dock
  panel.js          tabs, Notes, Brief, the timer and the interview-stage checklist
  feedback.js       the Coach tab: review, scorecard, comments, suggested changes
  cloud.js          the cloud switch and the Cloud tab
  sync.js           autosave, status, title block, submitting, polling for reviews
  main.js           start-up: theme, button wiring, first load (always last)
```

## How it fits together

- **One shared scope.** The scripts are ordinary `<script>` tags, not modules, so top-level
  names in one file (like `state`, `view`, `render()`) are visible in the others. Load order
  matters only for code that runs immediately: a file may call a function from a later file
  inside a function or an event handler, but not at its top level. Keep start-up code in
  `main.js`.
- **The data flow.** Every edit changes `state`, then calls `changed()` (in `state.js`), which
  redraws the board, refreshes the Selected tab, schedules an autosave and updates the
  checklist. Call `checkpoint()` before an edit so it can be undone.
- **Server data.** `sync.js` polls `/api/state` every 2 s. A new `review.json` arrives in
  `review` and goes through `onReview()` in `feedback.js`; a new `cloud.json` arrives in
  `cloud`.
- **Read-only views.** The reference solution, a suggestion preview and the cloud view are
  drawn by `render()` from a modified copy of the diagram. They never change `state`.

## Common changes

| To… | Change |
|---|---|
| add a component type | `TYPES` and `ICONS` in `js/catalog.js`, `NODE_TYPES` in `scripts/sdlib.py`, the list in `references/review-format.md` |
| add a change operation | `applyOps()` in `js/suggestions.js`, `scripts/validate_review.py`, `references/review-format.md` |
| change colours or a theme | `css/tokens.css` |
| add a tab to the coach panel | a button and a `<section class="pane">` in `index.html`, a render function in its own file under `js/` |

## Testing a change

Run `python3 scripts/server.py --dir /tmp/sdc-test --open`, write a sample `review.json` (and a
`cloud.json` if you touched the cloud view) into that folder, and check both themes with the
browser console open. See [CONTRIBUTING.md](../../../../CONTRIBUTING.md).
