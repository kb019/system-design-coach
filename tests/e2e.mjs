// End-to-end checks for finding a saved passage again after a page reload.
//
// Each scenario serves a small fixture page, saves a checkpoint through the real panel,
// reloads, clicks the checkpoint and verifies the passage lands where it was saved.
//
//   npm run test:e2e          every scenario (a few minutes)
//   npm run test:e2e:quick    skips the slowest ones
//   node tests/e2e.mjs --only=chat    runs just the scenarios whose name contains "chat"
//
// Needs Chrome. Set CHROME_PATH if it is not in a default location.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(import.meta.dirname, '..');
// The scripts the extension injects into a page, in order.
const CONTENT_FILES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/content/files.json'), 'utf8')
);
const QUICK = process.argv.includes('--quick');
const ONLY = process.argv.find(arg => arg.startsWith('--only='))?.slice('--only='.length);
const TOLERANCE_PX = 8;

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

// ---- fixtures ----------------------------------------------------------------------------

const filler = 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor ';
const text = n => `${n} ${filler.repeat(2)}unique marker ${n}`;
const paragraphs = (count, offset = 0) =>
  Array.from(
    {length: count},
    (_, i) => `<p id="p${offset + i}" style="margin:0 0 24px">${text(offset + i)}</p>`
  ).join('');
const page = body =>
  `<!doctype html><meta charset="utf-8"><body style="margin:0;font:16px/1.5 sans-serif">${body}`;

// A chat page where each turn draws its text `delay` ms after it scrolls into view.
const lazyTurns = delay =>
  page(`
    <div style="display:flex;height:100vh">
      <nav id="side" style="width:260px;overflow-y:auto;height:100vh;border-right:1px solid #ddd">
        ${Array.from({length: 500}, (_, i) => `<a style="display:block;height:36px;padding:0 12px">Chat ${i}</a>`).join('')}
      </nav>
      <main id="sc" style="flex:1;overflow-y:auto;height:100vh">
        <div id="turns" style="max-width:640px;margin:auto"></div>
      </main>
    </div>
    <script>
      const sc = document.getElementById('sc'), turns = document.getElementById('turns');
      const realHeight = i => 140 + ((i * 37) % 260);
      const body = i => '<p>' + i + ' ${filler.repeat(2)}unique marker ' + i + '</p><p>Second paragraph of turn ' + i + '.</p>';
      const state = [];
      for (let i = 0; i < 120; i++) {
        const turn = document.createElement('section');
        turn.dataset.index = i;
        turn.setAttribute('data-testid', 'conversation-turn-' + i);
        turn.style.cssText = 'height:260px;margin:0 0 16px;overflow:hidden';
        turns.append(turn);
        state.push(turn);
      }
      const render = i => { state[i].innerHTML = body(i); state[i].style.height = realHeight(i) + 'px'; };
      const unrender = i => { state[i].innerHTML = ''; state[i].style.height = '260px'; };
      const timers = new Map();
      const near = new IntersectionObserver(entries => entries.forEach(entry => {
        const i = +entry.target.dataset.index;
        clearTimeout(timers.get(i));
        if (entry.isIntersecting) timers.set(i, setTimeout(() => render(i), ${delay}));
      }), {root: sc, rootMargin: '0px'});
      const far = new IntersectionObserver(entries => entries.forEach(entry => {
        const i = +entry.target.dataset.index;
        if (!entry.isIntersecting) { clearTimeout(timers.get(i)); timers.set(i, setTimeout(() => unrender(i), 400)); }
      }), {root: sc, rootMargin: '150% 0px'});
      state.forEach(turn => { near.observe(turn); far.observe(turn); });
      sc.scrollTop = sc.scrollHeight;
    </script>`);

const FIXTURES = {
  // Everything is in the DOM from the start.
  static: page(`<div style="width:600px;margin:auto">${paragraphs(300)}</div>`),
  huge: page(`<div style="width:600px;margin:auto">${paragraphs(6000)}</div>`),

  // Layout shifts after load, like images arriving.
  lazyimg: page(`
    <div id="a" style="height:100px"></div>
    <div style="width:600px;margin:auto">${paragraphs(200)}</div>
    <script>
      setTimeout(() => (a.style.height = '900px'), 600);
      setTimeout(() => (a.style.height = '1700px'), 1400);
    </script>`),

  // Only the rows near the scroll position exist in the DOM.
  virtual: page(`
    <div id="sc" style="height:100vh;overflow:auto;position:relative">
      <div id="sp" style="height:${400 * 100}px;position:relative"></div>
    </div>
    <script>
      const sc = document.getElementById('sc'), sp = document.getElementById('sp');
      let last = '';
      function draw() {
        const top = sc.scrollTop, height = sc.clientHeight;
        const from = Math.max(0, Math.floor((top - height) / 100));
        const to = Math.min(399, Math.ceil((top + 2 * height) / 100));
        if (from + '-' + to === last) return;
        last = from + '-' + to;
        sp.replaceChildren();
        for (let i = from; i <= to; i++) {
          const row = document.createElement('p');
          row.id = 'p' + i;
          row.style.cssText = 'position:absolute;margin:0;height:100px;left:100px;width:600px;top:' + i * 100 + 'px';
          row.textContent = i + ' ${filler.repeat(2)}unique marker ' + i;
          sp.append(row);
        }
      }
      sc.addEventListener('scroll', () => setTimeout(draw, 40));
      draw();
    </script>`),

  // A chat that starts at the bottom and prepends older messages as you scroll up.
  chat: page(`
    <div id="sc" style="height:100vh;overflow:auto"><div id="in" style="width:600px;margin:auto"></div></div>
    <script>
      const sc = document.getElementById('sc'), box = document.getElementById('in');
      const message = i => {
        const p = document.createElement('p');
        p.id = 'p' + i;
        p.style.cssText = 'margin:0 0 24px;min-height:80px';
        p.textContent = i + ' ${filler.repeat(2)}unique marker ' + i;
        return p;
      };
      let oldest = 80, loading = false;
      for (let i = 80; i < 100; i++) box.append(message(i));
      sc.scrollTop = sc.scrollHeight;
      sc.addEventListener('scroll', () => {
        if (sc.scrollTop >= 300 || oldest === 0 || loading) return;
        loading = true;
        setTimeout(() => {
          const before = sc.scrollHeight, batch = document.createDocumentFragment();
          for (let i = Math.max(0, oldest - 20); i < oldest; i++) batch.append(message(i));
          oldest = Math.max(0, oldest - 20);
          box.prepend(batch);
          sc.scrollTop += sc.scrollHeight - before;
          loading = false;
        }, 300);
      });
    </script>`),

  // Infinite scroll: more items are appended near the bottom.
  feed: page(`
    <div id="in" style="width:600px;margin:auto"></div>
    <script>
      let n = 0;
      const box = document.getElementById('in');
      function more() {
        if (n >= 3000) return;
        const batch = document.createDocumentFragment();
        for (let i = 0; i < 30; i++, n++) {
          const p = document.createElement('p');
          p.id = 'p' + n;
          p.style.cssText = 'margin:0 0 24px;min-height:80px';
          p.textContent = n + ' ${filler.repeat(2)}unique marker ' + n;
          batch.append(p);
        }
        box.append(batch);
      }
      more(); more();
      addEventListener('scroll', () => {
        if (innerHeight + scrollY > document.documentElement.scrollHeight - 600) setTimeout(more, 150);
      });
    </script>`),

  // Like a chat app with a long chat list in a sidebar, where each conversation turn only renders
  // its text shortly after it scrolls into view and is thrown away again when far from the screen.
  lazyturns: lazyTurns(300),
  // The same, but each message takes 8 seconds to draw.
  slowturns: lazyTurns(8000),

  // The text only renders a few seconds after the load event, like a hydrating app.
  late: page(`
    <div id="app" style="width:600px;margin:auto"></div>
    <script>
      const app = document.getElementById('app');
      const render = (from, count) => Array.from({length: count}, (_, i) =>
        '<p id="p' + (from + i) + '" style="margin:0 0 24px">' + (from + i) + ' ${filler.repeat(2)}unique marker ' + (from + i) + '</p>').join('');
      setTimeout(() => (app.innerHTML = render(0, 60)), 2500);
      setTimeout(() => app.insertAdjacentHTML('beforeend', render(60, 60)), 4500);
    </script>`)
};

const server = http.createServer((request, response) => {
  const body = FIXTURES[request.url.slice(1).split('?')[0]];
  if (!body) return void response.writeHead(404).end();
  response.setHeader('content-type', 'text/html');
  response.end(body);
});
await new Promise(resolve => server.listen(0, resolve));
const origin = `http://localhost:${server.address().port}`;

// ---- harness -----------------------------------------------------------------------------

// A minimal stand-in for the extension's message/storage bridge, backed by localStorage.
function installChromeStub() {
  window.chrome = {
    runtime: {
      onMessage: {addListener: listener => (window.__open = listener)},
      async sendMessage(message) {
        const key = 'cp:' + message.url;
        let marks = JSON.parse(localStorage.getItem(key) || '[]');
        if (message.operation === 'add') marks.push(message.mark);
        if (message.operation === 'delete') marks = marks.filter(mark => mark.id !== message.id);
        if (message.operation === 'clear') marks = [];
        localStorage.setItem(key, JSON.stringify(marks));
        return {marks};
      }
    }
  };
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  protocolTimeout: 90000
});

async function openPanel(tab, name) {
  await tab.goto(`${origin}/${name}`, {waitUntil: 'load'});
  for (const file of CONTENT_FILES) await tab.addScriptTag({path: path.join(ROOT, file)});
  await tab.evaluate(() => window.__open({type: 'checkpoint-open'}));
  await sleep(200);
}
const inPanel = (tab, fn) =>
  tab.evaluate(`(() => (${fn})(document.querySelector('[data-checkpointer-root]').shadowRoot))()`);
const message = tab => inPanel(tab, root => root.querySelector('.msg').textContent);
const savedMark = tab =>
  tab.evaluate(() => JSON.parse(localStorage.getItem('cp:' + location.href))[0]);
// The checkpoint should start at the beginning of the box that was clicked, not at the pointer.
const startsAtPickedBox = (tab, mark) =>
  tab.evaluate(saved => {
    const box = document.elementFromPoint(600, 300)?.closest('p');
    if (!box) return true;
    return saved.quote.startsWith(box.textContent.replace(/\s+/g, ' ').trim().slice(0, 25));
  }, mark);
const passageTop = (tab, mark) =>
  tab.evaluate(saved => {
    const range = CheckpointAnchors.resolve(saved, null);
    return range ? range.getBoundingClientRect().top : null;
  }, mark);

async function waitForMessage(tab, pattern, seconds = 60) {
  for (let i = 0; i < seconds * 10; i++) {
    await sleep(100);
    if (pattern.test(await message(tab))) return true;
  }
  return false;
}

const results = [];

/** Save a checkpoint after `prepare`, reload, click it, and check where the passage ends up. */
async function scenario(label, name, prepare, {slow = false, forget = []} = {}) {
  if (ONLY && !label.includes(ONLY)) return;
  if (QUICK && slow) return console.log(`SKIP ${label} (slow)`);
  const tab = await browser.newPage();
  await tab.setViewport({width: 1200, height: 800});
  await tab.evaluateOnNewDocument(installChromeStub);
  await tab.goto(`${origin}/${name}`);
  await tab.evaluate(() => localStorage.clear());
  await openPanel(tab, name);
  await tab.evaluate(prepare);
  await sleep(500);
  await inPanel(tab, root => root.querySelector('#pick').click());
  await tab.mouse.click(600, 300);
  await sleep(300);
  const mark = await savedMark(tab);
  const expected = mark.pos.top;
  const startsAtBox = await startsAtPickedBox(tab, mark);
  if (forget.length) {
    // Checkpoints saved before these details were recorded must still work.
    await tab.evaluate(fields => {
      const key = 'cp:' + location.href;
      const marks = JSON.parse(localStorage.getItem(key));
      for (const field of fields) delete marks[0].pos[field];
      localStorage.setItem(key, JSON.stringify(marks));
    }, forget);
  }

  await openPanel(tab, name);
  const started = Date.now();
  await inPanel(tab, root => root.querySelector('.jump').click());
  const landed = await waitForMessage(tab, /^Back at/);
  const elapsed = Date.now() - started;
  await sleep(1800);
  const actual = await passageTop(tab, mark);
  const ok = startsAtBox && landed && actual !== null && Math.abs(actual - expected) < TOLERANCE_PX;
  results.push(ok);
  console.log(
    `${ok ? 'PASS' : 'FAIL'} ${label}`.padEnd(34),
    `expected ${Math.round(expected)}px, got ${actual === null ? 'n/a' : Math.round(actual)}px,`,
    `${elapsed} ms`
  );
  await tab.close();
}

/** A checkpoint whose text is gone should end with a clear message, not hang. */
async function missingPassage() {
  if (ONLY && !'missing passage'.includes(ONLY)) return;
  const tab = await browser.newPage();
  await tab.setViewport({width: 1200, height: 800});
  await tab.evaluateOnNewDocument(installChromeStub);
  await tab.goto(`${origin}/static`);
  await tab.evaluate(() => localStorage.clear());
  await openPanel(tab, 'static');
  await inPanel(tab, root => root.querySelector('#pick').click());
  await tab.mouse.click(600, 300);
  await sleep(300);
  await tab.evaluate(() => {
    const key = 'cp:' + location.href;
    const marks = JSON.parse(localStorage.getItem(key));
    marks[0].quote = 'this passage is not on the page at all';
    localStorage.setItem(key, JSON.stringify(marks));
  });
  await openPanel(tab, 'static');
  const started = Date.now();
  await inPanel(tab, root => root.querySelector('.jump').click());
  const gaveUp = await waitForMessage(tab, /^Could not find/, 30);
  const elapsed = Date.now() - started;
  results.push(gaveUp);
  console.log(`${gaveUp ? 'PASS' : 'FAIL'} missing passage`.padEnd(34), `${elapsed} ms`);
  await tab.close();
}

/** Picking highlights the box under the pointer and saves that box, not the spot that was clicked. */
async function pickedBox() {
  if (ONLY && !'picked box'.includes(ONLY)) return;
  const tab = await browser.newPage();
  await tab.setViewport({width: 1200, height: 800});
  await tab.evaluateOnNewDocument(installChromeStub);
  await tab.goto(`${origin}/static`);
  await tab.evaluate(() => localStorage.clear());
  await openPanel(tab, 'static');
  await tab.evaluate(() => document.getElementById('p150').scrollIntoView({block: 'center'}));
  await sleep(300);
  const box = await tab.evaluate(() => {
    const rect = document.getElementById('p150').getBoundingClientRect();
    return {left: rect.left, top: rect.top, width: rect.width, height: rect.height};
  });
  await inPanel(tab, root => root.querySelector('#pick').click());
  // Point at the middle of the paragraph, well away from its first characters.
  const x = box.left + box.width * 0.7;
  const y = box.top + box.height * 0.75;
  await tab.mouse.move(x, y);
  await sleep(200);
  const outline = await inPanel(tab, root => {
    const style = root.querySelector('.outline').style;
    return {
      left: parseFloat(style.left),
      top: parseFloat(style.top),
      width: parseFloat(style.width)
    };
  });
  await tab.mouse.click(x, y);
  await sleep(300);
  const mark = await savedMark(tab);
  const highlighted =
    Math.abs(outline.left - box.left) < 2 &&
    Math.abs(outline.top - box.top) < 2 &&
    Math.abs(outline.width - box.width) < 2;
  const paragraphStart = await tab.evaluate(() =>
    document.getElementById('p150').textContent.replace(/\s+/g, ' ').trim().slice(0, 25)
  );
  const ok = highlighted && mark.quote.startsWith(paragraphStart);
  results.push(ok);
  console.log(
    `${ok ? 'PASS' : 'FAIL'} picked box`.padEnd(34),
    `highlight matches box: ${highlighted}, saved from box start: ${mark.quote.startsWith(paragraphStart)}`
  );
  await tab.close();
}

/** "Delete all" asks for a second click and then removes every checkpoint on the page. */
async function deleteAll() {
  if (ONLY && !'delete all'.includes(ONLY)) return;
  const tab = await browser.newPage();
  await tab.setViewport({width: 1200, height: 800});
  await tab.evaluateOnNewDocument(installChromeStub);
  await tab.goto(`${origin}/static`);
  await tab.evaluate(() => localStorage.clear());
  await openPanel(tab, 'static');
  for (const y of [1000, 3000, 5000]) {
    await tab.evaluate(top => window.scrollTo(0, top), y);
    await inPanel(tab, root => root.querySelector('#pick').click());
    await tab.mouse.click(600, 300);
    await sleep(300);
  }
  const rows = () => inPanel(tab, root => root.querySelectorAll('.mark').length);
  const before = await rows();
  await inPanel(tab, root => root.querySelector('#clear').click());
  const afterFirstClick = await rows();
  const asked = await inPanel(tab, root => root.querySelector('#clear .orb-label').textContent);
  await inPanel(tab, root => root.querySelector('#clear').click());
  await sleep(300);
  const after = await rows();
  const hidden = await inPanel(tab, root => root.querySelector('#clear').disabled);
  const stored = await tab.evaluate(
    () => JSON.parse(localStorage.getItem('cp:' + location.href) || '[]').length
  );
  const ok =
    before === 3 &&
    afterFirstClick === 3 &&
    asked === 'Sure?' &&
    after === 0 &&
    hidden &&
    stored === 0;
  results.push(ok);
  console.log(
    `${ok ? 'PASS' : 'FAIL'} delete all`.padEnd(34),
    `rows ${before} -> ${afterFirstClick} after one click ("${asked}") -> ${after} after two, stored ${stored}`
  );
  await tab.close();
}

// ---- scenarios ---------------------------------------------------------------------------

const scrollWindowTo = y => `window.scrollTo(0, ${y})`;
const scrollBox = y => `document.getElementById('sc').scrollTop = ${y}`;

await scenario('static page', 'static', scrollWindowTo(150 * 72));
await scenario('layout shifts after load', 'lazyimg', scrollWindowTo(6000));
await scenario('virtualized list', 'virtual', scrollBox(25000));
await scenario('chat, recent message', 'chat', scrollBox(600));
await scenario(
  'chat, older history to load',
  'chat',
  `(async () => {
    const sc = document.getElementById('sc');
    for (let i = 0; i < 6; i++) { sc.scrollTop = 0; await new Promise(r => setTimeout(r, 500)); }
    sc.scrollTop = sc.scrollHeight * 0.2;
  })()`
);
await scenario(
  'text rendered after load',
  'late',
  `(async () => {
    await new Promise(r => setTimeout(r, 5000));
    document.getElementById('p90').scrollIntoView({block: 'center'});
  })()`
);
await scenario(
  'lazy turns beside a long sidebar',
  'lazyturns',
  `(async () => {
    const sc = document.getElementById('sc');
    // Scroll up a screen at a time until turn 40 has rendered, then park it mid-screen.
    for (let i = 0; i < 400 && !document.querySelector('[data-index="40"] p'); i++) {
      sc.scrollTop = Math.max(0, sc.scrollTop - 600);
      await new Promise(r => setTimeout(r, 400));
    }
    document.querySelector('[data-index="40"]').scrollIntoView({block: 'center'});
    await new Promise(r => setTimeout(r, 800));
  })()`
);
await scenario(
  'lazy turns, scroller not recorded',
  'lazyturns',
  `(async () => {
    const sc = document.getElementById('sc');
    // Scroll up a screen at a time until turn 40 has rendered, then park it mid-screen.
    for (let i = 0; i < 400 && !document.querySelector('[data-index="40"] p'); i++) {
      sc.scrollTop = Math.max(0, sc.scrollTop - 600);
      await new Promise(r => setTimeout(r, 400));
    }
    document.querySelector('[data-index="40"]').scrollIntoView({block: 'center'});
    await new Promise(r => setTimeout(r, 800));
  })()`,
  {forget: ['scroller']}
);
await scenario(
  'lazy turns, nothing recorded',
  'lazyturns',
  `(async () => {
    const sc = document.getElementById('sc');
    // Scroll up a screen at a time until turn 40 has rendered, then park it mid-screen.
    for (let i = 0; i < 400 && !document.querySelector('[data-index="40"] p'); i++) {
      sc.scrollTop = Math.max(0, sc.scrollTop - 600);
      await new Promise(r => setTimeout(r, 400));
    }
    document.querySelector('[data-index="40"]').scrollIntoView({block: 'center'});
    await new Promise(r => setTimeout(r, 800));
  })()`,
  {forget: ['scroller', 'anchors']}
);
await scenario(
  'message drawn 8 s after it appears',
  'slowturns',
  `(async () => {
    // Park turn 40 mid-screen and wait for it to be drawn (it takes a few seconds).
    document.querySelector('[data-index="40"]').scrollIntoView({block: 'center'});
    for (let i = 0; i < 200 && !document.querySelector('[data-index="40"] p'); i++)
      await new Promise(r => setTimeout(r, 200));
  })()`,
  {forget: ['scroller']}
);
await scenario('6000 paragraphs', 'huge', scrollWindowTo(4000 * 72), {slow: true});
await scenario(
  'infinite feed',
  'feed',
  `(async () => {
    for (let i = 0; i < 60; i++) {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise(r => setTimeout(r, 200));
    }
    window.scrollTo(0, 1500 * 104);
  })()`,
  {slow: true}
);
await pickedBox();
await deleteAll();
await missingPassage();

await browser.close();
server.close();
const failed = results.filter(ok => !ok).length;
console.log(failed ? `\n${failed} of ${results.length} failed` : `\nAll ${results.length} passed`);
process.exit(failed ? 1 : 0);
