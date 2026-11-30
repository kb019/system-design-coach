const T = globalThis.LeakcatThemes;
const $ = selector => document.querySelector(selector);
const picker = $('#themes');

// ---- Theme ----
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

// ---- Settings ----
chrome.storage.local
  .get(['enabled', 'minConfidence'])
  .then(({enabled = true, minConfidence = 'medium'}) => {
    $('#enabled').checked = enabled;
    $('#level').value = minConfidence;
  });
$('#enabled').addEventListener('change', event =>
  chrome.storage.local.set({enabled: event.target.checked})
);
$('#level').addEventListener('change', event =>
  chrome.storage.local.set({minConfidence: event.target.value})
);

// ---- Status ----
chrome.runtime.sendMessage({type: 'leakcat-info'}).then(
  info => {
    $('#status').textContent = info?.rules
      ? `${info.rules} Betterleaks rules loaded`
      : 'The scanner could not start';
  },
  () => ($('#status').textContent = 'The scanner could not start')
);

// ---- This tab ----
// Ask the page itself whether Leakcat is running there and can see a message box.
const tabNote = $('#tab');
function tabStatus(text, bad) {
  tabNote.textContent = text;
  tabNote.classList.toggle('bad', bad);
}
chrome.tabs
  .query({active: true, currentWindow: true})
  .then(([tab]) => chrome.tabs.sendMessage(tab.id, {type: 'leakcat-ping'}))
  .then(
    reply => {
      if (!reply?.enabled)
        tabStatus('Leakcat is watching this tab, but checks are switched off.', true);
      else if (reply.messageBox) tabStatus('Watching this tab. The message box was found.', false);
      else tabStatus('Watching this tab, but no message box is visible yet.', false);
    },
    () =>
      tabStatus(
        'Not running on this tab. Open Claude or ChatGPT, and reload the page if it was already open.',
        true
      )
  );
