# Changelog

## 0.1.0

The project changed direction. It was Checkpointer, a bookmark extension for long pages (see the
git history and the `main` branch); it is now Leakcat.

- Checks each message for secrets before it is sent to Claude or ChatGPT (which includes Codex),
  and holds it back when it finds one. Press Enter or click send and the message is scanned first.
- The scanner is a Rust engine compiled to WebAssembly that reads the Betterleaks rules and runs
  their filter expressions. 405 of the 486 rules run; the rest are helper rules, rules that need
  several matches together, and one that matches file names. Nothing is validated over the network.
- The cat stays: it reads the message with a magnifying glass while it scans, cheers when the
  message is clean, and looks sad when it finds a secret. The card names each finding by rule, line
  and first few characters, and offers **Edit message** and **Send anyway**.
- High and medium confidence matches stop the message; low confidence ones are only mentioned. Change
  this from the popup, or turn the checks off.
- Six colour themes, chosen from the popup: Marmalade (the default), Matcha, Ocean, Lavender, Rose
  and Midnight.
- Rust unit tests for the engine, and end-to-end tests that drive the real extension in real Chrome
  against a stand-in chat page.
