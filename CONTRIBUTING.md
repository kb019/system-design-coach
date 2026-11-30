# Contributing

Thanks for taking a look. Bug reports, ideas and pull requests are all welcome.

## Reporting a bug

There are two kinds, and both are useful:

- **A secret got through.** Say which rule you expected (or what kind of secret it was) and the
  text you typed, with the secret replaced by a fake one of the same shape. Please never paste a
  real credential into an issue.
- **A harmless message was stopped.** Say which rule fired (the card names it) and the text. If a
  Betterleaks filter should have discarded it, that is worth knowing too.

If the cat does not react at all on a site, include which site, and your Chrome version. The first
place to look is `src/content/sites.js`, which finds the message box and the send button.

## Setting up

The extension is plain JavaScript. The scanner is a Rust crate in `engine/`, compiled to
WebAssembly and committed under `src/engine/`, so you only need Rust to change the engine.

```sh
git clone <this repository>
cd leakcat
npm install        # Prettier and puppeteer-core, for development only
```

Then in Chrome open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and
choose the repository folder. After changing code, click the reload icon on the extension's card
and refresh the chat page. Open pages keep running the old code until they are refreshed.

To work on the engine you also need Rust with the `wasm32-unknown-unknown` target
(`rustup target add wasm32-unknown-unknown`) and `wasm-bindgen-cli` at the version in
`engine/Cargo.lock` (`cargo install wasm-bindgen-cli --version <that version>`).

## Before you open a pull request

```sh
npm run format         # Prettier; `npm run format:check` only reports
npm run test:engine    # Rust unit tests
npm run build:engine   # if you changed the Rust code, and commit the result in src/engine
npm run test:e2e       # the real extension in real Chrome
```

The end-to-end tests need Chrome. Set `CHROME_PATH` if it is not in a standard location. They serve
a stand-in chat page, so they never touch a real site or a real credential.

If you fix a false positive or a miss, a test that reproduces it is the best way to show the fix
works: a case in `engine/src/scanner.rs` for the engine, or a scenario in `tests/e2e.mjs` for the
page behaviour.

## Where things are

| Path                    | What it is                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `engine/src/expr.rs`    | The small expression language Betterleaks filters are written in.                  |
| `engine/src/syntax.rs`  | Go regular expressions in Rust.                                                    |
| `engine/src/scanner.rs` | Keywords, patterns, filters, de-duplication.                                       |
| `engine/rules/`         | The Betterleaks rules. `upstream/` is untouched; `rules.json` is the trimmed copy. |
| `src/background.js`     | Loads the engine and answers scan requests.                                        |
| `src/content/guard.js`  | Holds the send, asks for a scan, decides.                                          |
| `src/content/sites.js`  | Finding the message box and send button.                                           |
| `src/content/card.js`   | The cat and its card. `cat.js` and `styles.js` are the look.                       |
| `src/popup/`            | The toolbar popup: on/off, how strict, theme.                                      |

## Guidelines

- Keep the extension offline. No network calls, analytics or remote code, and never send a message
  or a finding anywhere. That is the whole point.
- Keep the permissions as they are (`storage`) unless there is a strong reason.
- The engine must never return a secret itself, only where it is and its first few characters.
- Small, focused pull requests are easier to review than big ones.
- Be kind. This is a small project and everyone here is doing it for fun.
