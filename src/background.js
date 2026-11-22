let queue = Promise.resolve();
const keyFor = url => 'page:' + url;
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!sender.tab || message?.type !== 'checkpoint-store') return;
  const key = keyFor(sender.tab.url || message.url);
  queue = queue
    .catch(() => {})
    .then(async () => {
      const data = await chrome.storage.local.get(key);
      let marks = data[key] || [];
      if (message.operation === 'add') {
        const mark = message.mark;
        if (
          !mark ||
          typeof mark.id !== 'string' ||
          typeof mark.quote !== 'string' ||
          mark.quote.length > 500
        )
          throw new Error('Invalid checkpoint.');
        if (marks.length >= 100)
          throw new Error('This page has 100 checkpoints. Delete one to add another.');
        marks.push(mark);
      } else if (message.operation === 'delete')
        marks = marks.filter(mark => mark.id !== message.id);
      else if (message.operation === 'clear') marks = [];
      else if (message.operation === 'rename')
        marks = marks.map(mark =>
          mark.id === message.id ? {...mark, label: String(message.label).slice(0, 100)} : mark
        );
      else if (message.operation !== 'list') throw new Error('Unknown operation.');
      if (message.operation !== 'list') {
        if (marks.length) await chrome.storage.local.set({[key]: marks});
        else await chrome.storage.local.remove(key);
      }
      reply({marks});
    })
    .catch(error => reply({error: error.message}));
  return true;
});
// Put the panel into a tab (injecting its scripts the first time) and tell it what to do.
// The scripts and their order are listed in src/content/files.json.
async function showPanel(tabId, type) {
  const files = await (await fetch(chrome.runtime.getURL('src/content/files.json'))).json();
  await chrome.scripting.executeScript({target: {tabId}, files});
  await chrome.tabs.sendMessage(tabId, {type});
}
// The toolbar popup asks for the panel to be opened.
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.tab || message?.type !== 'checkpoint-show-panel') return;
  showPanel(message.tabId, 'checkpoint-open')
    .then(() => reply({ok: true}))
    .catch(error => reply({error: error.message}));
  return true;
});
chrome.commands.onCommand.addListener(async command => {
  if (command !== 'toggle-checkpointer') return;
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    await showPanel(tab.id, 'checkpoint-toggle');
  } catch (error) {
    console.warn('Checkpointer cannot open on this page:', error.message);
  }
});
