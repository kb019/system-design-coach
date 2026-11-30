<p align="center">
  <img src="assets/banner.svg" alt="Leakcat: a cat that checks your messages for secrets before they are sent" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-e8893a?style=for-the-badge"></a>
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-e8893a?style=for-the-badge&logo=googlechrome&logoColor=white">
  <img alt="Rust and WebAssembly" src="https://img.shields.io/badge/engine-Rust%20%2B%20WASM-e8893a?style=for-the-badge&logo=rust&logoColor=white">
  <img alt="405 Betterleaks rules" src="https://img.shields.io/badge/Betterleaks%20rules-405-e8893a?style=for-the-badge">
  <img alt="Runs locally" src="https://img.shields.io/badge/runs-100%25%20locally-e8893a?style=for-the-badge">
</p>

<p align="center">
  <b>You are about to paste an API key into a chat. A cat stops you first.</b><br>
  Leakcat reads each message before it goes to Claude or ChatGPT, and holds it back when it contains a secret.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-it-catches">What it catches</a> ·
  <a href="#themes">Themes</a> ·
  <a href="#limits">Limits</a> ·
  <a href="#development">Development</a>
</p>

<p align="center">
  <img src="assets/demo.gif" alt="Typing a message with a GitHub token in it. The cat reads it, refuses to send, and sends the message once the token is removed" width="86%">
</p>

## Why

Pasting a stack trace, a config file or a shell session into an AI chat is how many credentials
leak. The secret is easy to miss in a wall of text, and once the message is sent it is in someone
else's logs.

Secret scanners like [Betterleaks](https://github.com/betterleaks/betterleaks) already know what keys
look like, but they run on repositories, after the fact. Leakcat brings the same rules to the one
place where the mistake is made: the send button.

## Install

It isn't on the Chrome Web Store yet, so load it from source. The scanner is already built and
committed, so you do not need Rust to use it.

1. Download or clone this repository.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the repository folder.
4. Open Claude or ChatGPT. Nothing else to set up.

## How it works

When you press Enter or click send, Leakcat holds the message, checks it, and only lets it go if
nothing serious is in it.

```mermaid
flowchart LR
    A([You press send]) --> B[Message held]
    B --> C[Scanned by the Rust engine<br>in the extension]
    C --> D{Secret found?}
    D -- no --> E[Cat says all clear<br>and the message is sent]
    D -- yes --> F[Message stays in the box<br>cat shows what and where]
    F --> G[Edit message]
    F --> H[Send anyway]
    G --> A
```

- **The cat is the interface.** It reads your message with a magnifying glass while it scans, looks
  pleased when it is clean, and looks sad when it finds something. The card names each finding by
  rule, line and the first few characters. It never shows the whole secret.
- **Fast.** The engine is warm after the first message; a 70,000 character message is scanned and
  sent in about a tenth of a second.
- **You stay in charge.** **Edit message** puts the cursor back in the box with your text intact.
  **Send anyway** sends it on purpose, because every scanner has false positives.
- **If the scanner itself fails,** the message is still held, and the cat says so. You can send it
  anyway.

## What it catches

The detection rules are [Betterleaks'](https://github.com/betterleaks/betterleaks): 486 rules for API
keys, tokens, private keys, connection strings and more, each with keywords, a pattern, and filters
that discard placeholders like `your_api_key_here` or `${GITHUB_TOKEN}`.

Leakcat runs those rules in a Rust engine compiled to WebAssembly. It reads Betterleaks' own rule
file, including its filter expressions, so updating the rules is a file replacement and not a port.

**405 of the 486 rules run.** The rest are 46 helper rules that only feed other rules, 34 rules that
need several matches together (a key _and_ its secret, for example), and one that matches file
names. Betterleaks can also test whether a key is still live by calling the provider. Leakcat never
does that, because an extension that sends your secrets to a server to check them would defeat the
purpose.

| Confidence | Examples                                        | By default          |
| ---------- | ----------------------------------------------- | ------------------- |
| **High**   | Provider keys with a fixed prefix, private keys | Stops the message   |
| **Medium** | Credentials inside connection strings           | Stops the message   |
| **Low**    | Generic "this looks like a password or API key" | Mentioned, not held |

Change this in the popup: **High only**, **High and medium**, or **Everything**.

## Where it works

| Site                             | Covers                   |
| -------------------------------- | ------------------------ |
| `claude.ai`                      | Claude                   |
| `chatgpt.com`, `chat.openai.com` | ChatGPT, including Codex |

To watch another site, add it to `matches` in `manifest.json`. Leakcat finds the message box and the
send button by what chat boxes have in common, so other chat UIs may work without further changes.

## Themes

Pick a look from the dots in the toolbar popup. The card follows it everywhere.

<p align="center">
  <img src="assets/themes.gif" alt="The blocked card in each of the six themes" width="70%">
</p>

| Theme                                                                         | Feel                               |
| ----------------------------------------------------------------------------- | ---------------------------------- |
| ![Marmalade](https://img.shields.io/badge/Marmalade-e8893a?style=flat-square) | Warm orange on cream. The default. |
| ![Matcha](https://img.shields.io/badge/Matcha-4f9d5d?style=flat-square)       | Calm green.                        |
| ![Ocean](https://img.shields.io/badge/Ocean-3b82d6?style=flat-square)         | Cool blue.                         |
| ![Lavender](https://img.shields.io/badge/Lavender-8a63d2?style=flat-square)   | Soft purple.                       |
| ![Rose](https://img.shields.io/badge/Rose-e0527a?style=flat-square)           | Gentle pink.                       |
| ![Midnight](https://img.shields.io/badge/Midnight-1e1a17?style=flat-square)   | Dark, with an amber accent.        |

## Privacy

Everything happens on your machine. The scanner runs inside the extension; messages are never sent
anywhere, there are no accounts or analytics, and the extension makes no network requests. The only
permission it asks for is `storage`, for your settings. The extension runs on the sites listed above
and nowhere else.

The engine reports where a secret is and its first few characters, and never hands the secret itself
back to the page or the card.

## Limits

Leakcat is a safety net for honest mistakes. It is not a security boundary: you can always choose
**Send anyway**, and a page or extension that sends text by another route is outside its reach.

- **Not tried on the live sites yet.** The end-to-end tests drive the real extension in real Chrome
  against a stand-in chat page that has the same kind of message box and send button. Claude and
  ChatGPT need a login and change their pages often, so if the cat does not react on one of them,
  the place to look is `src/content/sites.js`.
- **Only the message you type.** Files and images you attach are not read.
- **Some filters are looser.** Betterleaks measures how "word-like" a candidate is with a language
  model tokenizer. Leakcat does not ship one, so a few generic rules may flag more ordinary text
  than Betterleaks would. That is why **Low** matches do not stop a message by default.
- **A secret in an unusual form** (split across lines, spelled out, encoded) may get past the rules.
- **Multi-part rules** (34 of them) are not run yet.

## Development

The extension is plain JavaScript. The scanner is a Rust crate in `engine/`, compiled to WebAssembly
and committed under `src/engine/`, so only changes to the engine need Rust.

```sh
npm install
npm run test:engine     # Rust unit tests: filters, rules, scanning
npm run test:e2e        # the real extension in real Chrome, against a stand-in chat page
npm run build:engine    # rebuild src/engine after changing the Rust code
npm run format
```

Building the engine needs Rust with the `wasm32-unknown-unknown` target and `wasm-bindgen-cli` at
the version in `engine/Cargo.lock` (`cargo install wasm-bindgen-cli --version <that version>`).
The end-to-end test needs Chrome; set `CHROME_PATH` if it is not in a standard location.

To update the rules, replace `engine/rules/upstream/betterleaks.toml` with a newer copy and run
`cargo run --example vendor_rules` in `engine/`. `cargo run --example stats` shows how many rules
load and which are skipped.

<details>
<summary><b>Project layout</b></summary>

```
manifest.json            Manifest V3 manifest
engine/                  The scanner, in Rust
  src/expr.rs              the small expression language Betterleaks filters are written in
  src/syntax.rs            Go regular expressions in Rust (ASCII \w \d \s \b, as Go has them)
  src/scanner.rs           keywords, patterns, filters, de-duplication
  src/lib.rs               the WebAssembly interface
  rules/                   the Betterleaks rules (trimmed) and the untouched upstream file
  examples/                vendor_rules (trim the rules), stats (what runs)
src/
  background.js          Service worker: loads the engine and answers scan requests
  engine/                The engine compiled to WebAssembly (generated)
  content/               Injected into the chat sites
    sites.js               finding the message box and send button
    guard.js               holding the send, scanning, deciding
    card.js                the cat and its card
    cat.js, styles.js      the drawing and the CSS
    themes.js              the colour themes
  popup/                 The toolbar popup
icons/                   Extension icons and the SVG source
assets/                  Banner and GIFs used in this README
tests/e2e.mjs            The real extension in real Chrome
```

</details>

## Credits

The rules, and the idea, are [Betterleaks](https://github.com/betterleaks/betterleaks) by Zach Rice
(MIT), the successor to Gitleaks. `engine/rules/upstream/` holds a copy of its configuration and its
license. Leakcat is an independent project and is not affiliated with Betterleaks.

## Contributing

Pull requests and bug reports are welcome (see [CONTRIBUTING.md](CONTRIBUTING.md)). If a secret got
through, or a harmless message was stopped, the rule's name and what you typed (with the secret
replaced by a fake one) is the most useful thing to include.

## License

MIT. See [LICENSE](LICENSE).
