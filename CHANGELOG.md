# Changelog

## 1.0.2

- Rewrote how checkpoints are saved and found. The page text is indexed per text node, so very
  long pages stay fast, and each checkpoint remembers roughly where it sat on the page.
- Checkpoints now come back when the passage isn't loaded yet: virtualized lists, "load older
  messages", infinite scroll and text rendered after the page loads. The search starts at the
  remembered position, fans out up and down, and waits for the page to settle before giving up.
- New cat mascot. It reads the page while searching, cheers when it finds the passage, looks sad
  when it can't, and watches your pointer while you pick a point.
- The checkpoint list can be collapsed, and **Delete all** clears the page's checkpoints.
- Removed the "Mark here" button. Checkpoints are saved with "Pick a point".
- Moved the code into `src/`, added Prettier and real-Chrome end-to-end tests, and rewrote the
  README.

Earlier versions are in the git history.
