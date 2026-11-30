// The service worker. It owns the scanning engine (Rust compiled to WebAssembly) and answers the
// pages' requests to check a message. The engine runs here, not in the page, so the sites' own
// content security policies cannot get in its way and no page script can reach it.
import init, {Engine} from './engine/leakcat_engine.js';

// Longer messages are checked up to this many characters, and the person is told.
const MAX_CHARS = 1_000_000;

let engine;
function load() {
  engine ??= (async () => {
    await init({module_or_path: chrome.runtime.getURL('src/engine/leakcat_engine_bg.wasm')});
    return new Engine();
  })().catch(error => {
    engine = undefined; // try again next time instead of staying broken
    throw error;
  });
  return engine;
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type === 'leakcat-scan') {
    // Only the pages this extension is injected into may ask.
    if (!sender.tab || typeof message.text !== 'string') return;
    const truncated = message.text.length > MAX_CHARS;
    load()
      .then(scanner => {
        const text = truncated ? message.text.slice(0, MAX_CHARS) : message.text;
        reply({findings: JSON.parse(scanner.scan(text)), truncated});
      })
      .catch(error => reply({error: 'The scanner could not start: ' + error.message}));
    return true;
  }
  if (message?.type === 'leakcat-info') {
    load()
      .then(scanner =>
        reply({rules: scanner.ruleCount(), skipped: JSON.parse(scanner.skipped()).length})
      )
      .catch(error => reply({error: error.message}));
    return true;
  }
});
