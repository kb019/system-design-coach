// Choosing a colour theme. The choice is saved with the extension, so every page, and the toolbar
// popup, uses the same one.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('appearance')) return;
  const {host, panel, $} = P.dom;
  const T = globalThis.CheckpointThemes;
  const picker = $('.themes'),
    button = $('.paint');

  function choose(id) {
    const applied = T.apply(host, id);
    for (const swatch of picker.children)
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

  function setOpen(open) {
    picker.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => setOpen(!picker.classList.contains('open')));
  picker.addEventListener('click', event => {
    const swatch = event.target.closest('.swatch');
    if (!swatch) return;
    choose(swatch.dataset.id);
    T.save(swatch.dataset.id);
  });
  // Clicking anywhere else in the panel puts the picker away.
  panel.addEventListener('click', event => {
    if (!event.composedPath().some(node => node === picker || node === button)) setOpen(false);
  });

  choose(T.defaultId);
  T.load().then(choose);
  T.onChange(choose);
})();
