# Changelog

## Unreleased

- Branding now follows the redesigned panel: the cream, orange and brown palette and the flag
  glyph from the Pick button. The popup, toolbar icons and manifest description were restyled to
  match, and the popup tagline is now "Your place, remembered."
- Colour themes: Marmalade (the default look), Matcha, Ocean, Lavender, Rose and a dark Midnight
  theme. Pick one with the palette button in the panel or the dots in the popup; the choice is
  remembered across pages.
- New animated banner, and GIFs of picking a point, the cat scanning, and switching themes.
- The demo GIF shows the cat scanning a page that draws its messages late.

## 1.0.2

- Rewrote how checkpoints are saved and found. The page text is indexed per text node, so very
  long pages stay fast, and each checkpoint remembers which scrolling area it lived in.
- Checkpoints now come back when the passage isn't loaded yet: virtualized lists, "load older
  messages", infinite scroll and text rendered after the page loads. The search starts at the
  saved message if the site marks messages with an id (otherwise at the bottom), scrolls up a
  screen at a time, waits for each screen to fill in, and only gives up once the page has settled.
- New cat mascot with a speech bubble and round buttons around it. It asks where to leave a
  checkpoint, holds up a flag and watches your pointer while you pick, and drops the flag onto the
  box you chose. While searching it works the page itself, cheers when it finds the passage and
  looks sad when it can't.
- The checkpoint list can be collapsed, and the round **Clear** button deletes the page's
  checkpoints after a second click.
- Removed the "Mark here" button. Checkpoints are saved with the **Pick** button.
- Split the code into small modules under `src/content/anchors/` and `src/content/panel/`, moved
  everything into `src/`, added Prettier and real-Chrome end-to-end tests, and rewrote the
  README.

Earlier versions are in the git history.
