const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
test('service worker serializes writes, isolates pages, persists rename/delete, enforces limits and trusts the sender URL', async () => {
  const data = {};
  // The service worker registers more than one message listener; the first one that handles a
  // message (returns something other than undefined) wins, as in Chrome.
  const listeners = [];
  const listener = (...args) => {
    for (const fn of listeners) {
      const handled = fn(...args);
      if (handled !== undefined) return handled;
    }
  };
  const chrome = {
    runtime: {
      onMessage: {
        addListener(fn) {
          listeners.push(fn);
        }
      }
    },
    storage: {
      local: {
        async get(key) {
          await new Promise(resolve => setTimeout(resolve, 1));
          return {[key]: data[key] ? structuredClone(data[key]) : undefined};
        },
        async set(value) {
          Object.assign(data, structuredClone(value));
        },
        async remove(key) {
          delete data[key];
        }
      }
    },
    commands: {onCommand: {addListener() {}}}
  };
  vm.runInNewContext(
    fs.readFileSync(require('node:path').join(__dirname, '../src/background.js'), 'utf8'),
    {chrome, URL, console}
  );
  const send = (operation, extra = {}, url = 'https://example.com/chat/one') =>
    new Promise(resolve => {
      assert.equal(
        listener(
          {type: 'checkpoint-store', url, operation, ...extra},
          {tab: {id: 1}, url},
          resolve
        ),
        true
      );
    });
  const [one, two] = await Promise.all([
    send('add', {mark: {id: 'one', quote: 'first', label: 'First'}}),
    send('add', {mark: {id: 'two', quote: 'second', label: 'Second'}})
  ]);
  assert.equal(two.marks.length, 2);
  assert.equal((await send('list', {}, 'https://example.com/chat/two')).marks.length, 0);
  assert.equal((await send('rename', {id: 'one', label: 'Renamed'})).marks[0].label, 'Renamed');
  assert.equal((await send('delete', {id: 'one'})).marks.length, 1);
  assert.ok((await send('add', {mark: {id: 'bad', quote: 'x'.repeat(501)}})).error);
  for (let i = 0; i < 99; i++)
    assert.ok((await send('add', {mark: {id: 'n' + i, quote: 'text'}})).marks);
  assert.ok((await send('add', {mark: {id: 'over', quote: 'limit'}})).error);
  assert.equal((await send('list')).marks.length, 100);
  // Clearing removes every checkpoint on that page, and only that page.
  await send('add', {mark: {id: 'other', quote: 'elsewhere'}}, 'https://example.com/chat/two');
  assert.equal((await send('clear')).marks.length, 0);
  assert.equal(data['page:https://example.com/chat/one'], undefined);
  assert.equal((await send('list', {}, 'https://example.com/chat/two')).marks.length, 1);
  // The page a message belongs to is the sender's tab URL; a URL claimed in the message is ignored.
  const spoofed = await new Promise(resolve =>
    listener(
      {
        type: 'checkpoint-store',
        url: 'https://other.com',
        operation: 'add',
        mark: {id: 'spoof', quote: 'q'}
      },
      {tab: {id: 1, url: 'https://example.com/real'}},
      resolve
    )
  );
  assert.equal(spoofed.marks.length, 1);
  assert.ok(data['page:https://example.com/real']);
  assert.equal(data['page:https://other.com'], undefined);
  // Messages that do not come from a tab are not handled.
  assert.equal(
    listener(
      {type: 'checkpoint-store', url: 'https://example.com', operation: 'list'},
      {},
      () => {}
    ),
    undefined
  );
});
