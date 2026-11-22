const T = globalThis.CheckpointThemes;
const picker = document.querySelector('#themes');
function choose(id) {
  const applied = T.apply(document.documentElement, id);
  for (const swatch of picker.querySelectorAll('.swatch'))
    swatch.setAttribute('aria-pressed', String(swatch.dataset.id === applied));
}
for (const theme of T.list) {
  const swatch = document.createElement('button');
  swatch.className = 'swatch';
  swatch.dataset.id = theme.id;
  swatch.title = theme.name;
  swatch.setAttribute('aria-label', theme.name + ' theme');
  swatch.style.background = T.swatch(theme);
  picker.append(swatch);
}
picker.addEventListener('click', event => {
  const swatch = event.target.closest('.swatch');
  if (!swatch) return;
  choose(swatch.dataset.id);
  T.save(swatch.dataset.id);
});
choose(T.defaultId);
T.load().then(choose);

document.querySelector('#open').addEventListener('click', async () => {
  const button = document.querySelector('#open');
  button.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id || !/^(https?:|file:)/.test(tab.url || ''))
      throw new Error('Open a regular web page to use Checkpointer.');
    const result = await chrome.runtime.sendMessage({
      type: 'checkpoint-show-panel',
      tabId: tab.id
    });
    if (result?.error) throw new Error(result.error);
    window.close();
  } catch (error) {
    document.querySelector('#error').textContent =
      'Cannot open here. Chrome internal pages and the Web Store are restricted. For local files, enable “Allow access to file URLs”.';
    button.disabled = false;
  }
});
