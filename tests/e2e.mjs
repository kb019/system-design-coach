// End-to-end checks in real Chrome with the real extension loaded.
//
// A small fake chat page is served at https://claude.ai/ (Chrome never reaches the network, the
// requests are answered here), so the extension's content scripts attach to it exactly as they do
// on the real site. The page has a message box and a send button like the real ones, and logs
// whatever it is asked to send. Each scenario types something and checks whether it got through.
//
//   npm run test:e2e
//
// Needs Chrome. Set CHROME_PATH if it is not in a default location. Build the engine first
// (npm run build:engine) so src/engine exists.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
];
const chromePath = CHROME_CANDIDATES.find(candidate => candidate && fs.existsSync(candidate));
if (!chromePath) throw new Error('Chrome not found. Set CHROME_PATH.');
if (!fs.existsSync(path.join(ROOT, 'src/engine/leakcat_engine_bg.wasm')))
  throw new Error('The engine is not built. Run: npm run build:engine');

// ---- fixtures ------------------------------------------------------------------------------

// Text that looks random, from a fixed seed, so the same secret is made every run.
function randomLike(alphabet, length, seed) {
  let x = BigInt(seed);
  let out = '';
  for (let i = 0; i < length; i++) {
    x = (x * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn;
    out += alphabet[Number((x >> 33n) % BigInt(alphabet.length))];
  }
  return out;
}
const ALNUM = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const GITHUB_TOKEN = 'ghp_' + randomLike(ALNUM, 36, 7);
const ANTHROPIC_KEY = 'sk-ant-api03-' + randomLike(ALNUM + '_-', 93, 11) + 'AA';

// A chat page with the pieces the extension looks for: a message box and a send button next to
// it. Sending logs the message and empties the box, like the real thing. The rename field has no
// send button, so the extension must leave it alone.
const CHAT = `<!doctype html><meta charset="utf-8"><title>Fake chat</title>
<body style="font:16px system-ui;margin:0">
<ul id="log"></ul>
<input id="rename" value="Chat title">
<form id="composer" style="position:fixed;bottom:0;left:0;right:0;padding:12px;display:flex;gap:8px">
  <div id="box" contenteditable="true" role="textbox" style="flex:1;min-height:40px;border:1px solid #ccc;padding:8px"></div>
  <button type="button" id="send" aria-label="Send message">Send</button>
</form>
<script>
  const box = document.getElementById('box'), log = document.getElementById('log');
  function send() {
    const text = box.innerText.trim();
    if (!text) return;
    log.insertAdjacentHTML('beforeend', '<li></li>');
    log.lastElementChild.textContent = text;
    box.innerText = '';
  }
  // Some sites listen for Enter on the window, in the capture phase, before anything else.
  if (location.search.includes('early')) {
    window.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && event.target === box) { event.preventDefault(); send(); }
    }, true);
  }
  // A page whose send button is not one the extension recognises (or has none at all).
  if (location.search.includes('nosend')) document.getElementById('send').remove();
  else document.getElementById('send').addEventListener('click', send);
  box.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); }
  });
</script>`;

// ---- harness -------------------------------------------------------------------------------

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  enableExtensions: [ROOT],
  protocolTimeout: 60000
});

async function newChat(query = '') {
  const tab = await browser.newPage();
  await tab.setViewport({width: 1000, height: 700});
  await tab.setRequestInterception(true);
  tab.on('request', request => {
    if (request.url() === 'https://claude.ai/chat' + query)
      request.respond({status: 200, contentType: 'text/html', body: CHAT});
    else request.abort();
  });
  await tab.goto('https://claude.ai/chat' + query, {waitUntil: 'load'});
  return tab;
}

async function setSettings(settings) {
  const target = await browser.waitForTarget(t => t.type() === 'service_worker');
  const worker = await target.worker();
  await worker.evaluate(values => chrome.storage.local.set(values), settings);
  await sleep(150);
}

const typeMessage = async (tab, text) => {
  await tab.evaluate(value => {
    const box = document.getElementById('box');
    box.innerText = value;
    box.focus();
    box.dispatchEvent(new InputEvent('input', {bubbles: true}));
  }, text);
};
const sent = tab =>
  tab.evaluate(() => [...document.querySelectorAll('#log li')].map(li => li.textContent));
const card = tab =>
  tab.evaluate(() => {
    const root = document.querySelector('[data-leakcat-root]')?.shadowRoot;
    const el = root?.querySelector('.card');
    if (!el) return null;
    return {
      shown: !el.classList.contains('closed'),
      state:
        [...el.classList].find(c => ['scanning', 'clean', 'blocked', 'failed'].includes(c)) || null,
      cat: root.querySelector('.mascot').getAttribute('class').replace('mascot', '').trim(),
      bubble: root.querySelector('.bubble').textContent,
      findings: [...root.querySelectorAll('.finding')].map(row => row.textContent),
      text: root.querySelector('.card').innerText
    };
  });
const clickInCard = (tab, selector) =>
  tab.evaluate(
    sel => document.querySelector('[data-leakcat-root]').shadowRoot.querySelector(sel).click(),
    selector
  );

async function waitFor(check, ms = 5000) {
  const until = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > until) return null;
    await sleep(60);
  }
}

const results = [];
async function scenario(name, run, query = '') {
  const tab = await newChat(query);
  await setSettings({enabled: true, minConfidence: 'medium'});
  let problem = null;
  try {
    problem = await run(tab);
  } catch (error) {
    problem = error.message;
  }
  results.push(!problem);
  console.log(`${problem ? 'FAIL' : 'PASS'} ${name}${problem ? ' — ' + problem : ''}`);
  await tab.close();
}

// ---- scenarios -----------------------------------------------------------------------------

await scenario('an ordinary message goes out with Enter', async tab => {
  await typeMessage(tab, 'Can you explain how a mutex differs from a semaphore?');
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was not sent';
});

await scenario('an ordinary message goes out with the send button', async tab => {
  await typeMessage(tab, 'Summarise the plot of Hamlet in two sentences.');
  await tab.click('#send');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was not sent';
});

await scenario('a GitHub token is stopped on Enter, and the cat explains', async tab => {
  await typeMessage(tab, `deploy fails with token ${GITHUB_TOKEN}, can you look?`);
  await tab.keyboard.press('Enter');
  const shown = await waitFor(
    async () => (await card(tab))?.state === 'blocked' && (await card(tab))
  );
  if (!shown) return 'no blocked card appeared';
  if ((await sent(tab)).length) return 'the message was sent anyway';
  if (shown.cat !== 'sad') return `the cat was "${shown.cat}", wanted sad`;
  if (!/github/i.test(shown.findings.join(' ')))
    return 'the finding does not mention GitHub: ' + shown.findings;
  if (shown.text.includes(GITHUB_TOKEN)) return 'the card shows the whole secret';
  if (!shown.text.includes('ghp_…')) return 'the card does not show the start of the secret';
});

await scenario('a secret is stopped on the send button too', async tab => {
  await typeMessage(tab, `export ANTHROPIC_API_KEY=${ANTHROPIC_KEY}`);
  await tab.click('#send');
  const shown = await waitFor(
    async () => (await card(tab))?.state === 'blocked' && (await card(tab))
  );
  if (!shown) return 'no blocked card appeared';
  if ((await sent(tab)).length) return 'the message was sent anyway';
  if (!/anthropic/i.test(shown.findings.join(' '))) return 'the finding does not mention Anthropic';
});

await scenario('"Edit message" keeps the message and puts the cursor back', async tab => {
  await typeMessage(tab, `token ${GITHUB_TOKEN}`);
  await tab.keyboard.press('Enter');
  await waitFor(async () => (await card(tab))?.state === 'blocked');
  await clickInCard(tab, '#edit');
  await sleep(300);
  if ((await sent(tab)).length) return 'the message was sent';
  if ((await card(tab)).shown) return 'the card is still showing';
  const text = await tab.evaluate(() => document.getElementById('box').innerText);
  if (!text.includes(GITHUB_TOKEN)) return 'the message was lost';
  if (!(await tab.evaluate(() => document.activeElement?.id === 'box')))
    return 'focus did not return to the box';
});

await scenario('"Send anyway" sends it on purpose', async tab => {
  await typeMessage(tab, `this one is a fake: ${GITHUB_TOKEN}`);
  await tab.keyboard.press('Enter');
  await waitFor(async () => (await card(tab))?.state === 'blocked');
  await clickInCard(tab, '#send');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was not sent';
});

await scenario('a fixed message is checked again and goes out', async tab => {
  await typeMessage(tab, `token ${GITHUB_TOKEN}`);
  await tab.keyboard.press('Enter');
  await waitFor(async () => (await card(tab))?.state === 'blocked');
  await typeMessage(tab, 'token removed, please continue');
  await sleep(200);
  if ((await card(tab)).shown) return 'the card stayed up after the message was edited';
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the fixed message was not sent';
});

await scenario('a weak password is only low confidence, so it is not stopped', async tab => {
  await typeMessage(tab, 'db password = "hunter2hunter2"');
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was stopped';
});

await scenario('"Everything" also stops low-confidence matches', async tab => {
  await setSettings({minConfidence: 'low'});
  await typeMessage(tab, 'db password = "hunter2hunter2"');
  await tab.keyboard.press('Enter');
  const shown = await waitFor(
    async () => (await card(tab))?.state === 'blocked' && (await card(tab))
  );
  if (!shown) return 'no blocked card appeared';
  if ((await sent(tab)).length) return 'the message was sent anyway';
});

await scenario('turning the checks off lets a secret through', async tab => {
  await setSettings({enabled: false});
  await typeMessage(tab, `token ${GITHUB_TOKEN}`);
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was held back';
});

await scenario('a single-line field is left alone', async tab => {
  await tab.focus('#rename');
  await tab.keyboard.type(GITHUB_TOKEN);
  await tab.keyboard.press('Enter');
  await sleep(500);
  if (await card(tab)) return 'the extension reacted to a rename field';
});

await scenario('a message already scanned while typing goes out with no hold at all', async tab => {
  await typeMessage(tab, 'How do I reverse a linked list in place?');
  await sleep(700);
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 1)))
    return 'the message was not sent';
  if (await card(tab)) return 'the card appeared for a message that was already known to be clean';
});

await scenario('a secret scanned while typing is stopped at once', async tab => {
  await typeMessage(tab, `token ${GITHUB_TOKEN}`);
  await sleep(700);
  await tab.keyboard.press('Enter');
  const shown = await waitFor(
    async () => (await card(tab))?.state === 'blocked' && (await card(tab))
  );
  if (!shown) return 'no blocked card appeared';
  if ((await sent(tab)).length) return 'the message was sent anyway';
});

await scenario(
  'with no send button the box is still guarded, and clean messages still go out',
  async tab => {
    await typeMessage(tab, `token ${GITHUB_TOKEN}`);
    await tab.keyboard.press('Enter');
    if (!(await waitFor(async () => (await card(tab))?.state === 'blocked')))
      return 'the secret was not stopped';
    if ((await sent(tab)).length) return 'the secret was sent';
    await clickInCard(tab, '#edit');
    await typeMessage(tab, 'plain question about sorting algorithms');
    await tab.keyboard.press('Enter');
    if (!(await waitFor(async () => (await sent(tab)).length === 1)))
      return 'the clean message was not sent without a send button';
  },
  '?nosend'
);

await scenario('Shift+Enter is not treated as a send', async tab => {
  await typeMessage(tab, `token ${GITHUB_TOKEN}`);
  await tab.keyboard.down('Shift');
  await tab.keyboard.press('Enter');
  await tab.keyboard.up('Shift');
  await sleep(500);
  if (await card(tab)) return 'the extension reacted to Shift+Enter';
});

await scenario(
  'a site that handles Enter on the window before the page is still stopped',
  async tab => {
    await typeMessage(tab, `token ${GITHUB_TOKEN}`);
    await tab.keyboard.press('Enter');
    const shown = await waitFor(
      async () => (await card(tab))?.state === 'blocked' && (await card(tab))
    );
    if (!shown) return 'no blocked card appeared';
    if ((await sent(tab)).length) return 'the site sent the message before Leakcat could stop it';
  },
  '?early'
);

await scenario('an empty message does nothing', async tab => {
  await tab.focus('#box');
  await tab.keyboard.press('Enter');
  await sleep(400);
  if (await card(tab)) return 'a card appeared for an empty message';
});

await scenario('scanning is quick once the engine is warm', async tab => {
  await typeMessage(tab, 'warm up the engine');
  await tab.keyboard.press('Enter');
  await waitFor(async () => (await sent(tab)).length === 1);
  const text = ('Here is some code and prose to read through. '.repeat(40) + '\n').repeat(40);
  await typeMessage(tab, text);
  const began = Date.now();
  await tab.keyboard.press('Enter');
  if (!(await waitFor(async () => (await sent(tab)).length === 2)))
    return 'the long message was not sent';
  const took = Date.now() - began;
  console.log(`     (a ${text.length}-character message took ${took} ms to scan and send)`);
  if (took > 2500) return `too slow: ${took} ms`;
});

await browser.close();
const failed = results.filter(ok => !ok).length;
console.log(failed ? `\n${failed} of ${results.length} failed` : `\nAll ${results.length} passed`);
process.exit(failed ? 1 : 0);
