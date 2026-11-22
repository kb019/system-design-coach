// The list of checkpoints: showing them, renaming and deleting one, clearing all, and collapsing
// the list.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('list')) return;
  const {$} = P.dom;
  const S = P.state;

  // A DOM element with a class and optional text.
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function emptyMessage() {
    const empty = element('div', 'empty');
    empty.append(
      element('strong', '', 'Your place, remembered.'),
      document.createTextNode('Pick a passage in the page, then jump back with one click.')
    );
    return empty;
  }

  // Swap a row's label for a text box; Enter saves the new name, Escape or clicking away cancels.
  function startRename(mark, jump) {
    const input = element('input', 'rename');
    input.maxLength = 100;
    input.value = mark.label;
    input.setAttribute('aria-label', 'Checkpoint name');
    jump.replaceWith(input);
    input.focus();
    input.select();
    input.addEventListener('keydown', async event => {
      event.stopPropagation();
      if (event.key === 'Escape') P.render();
      if (event.key === 'Enter' && input.value.trim()) {
        input.disabled = true;
        try {
          S.marks = await P.store('rename', {id: mark.id, label: input.value.trim()});
          P.render();
        } catch (error) {
          input.disabled = false;
          P.status(error.message);
        }
      }
    });
    input.addEventListener('blur', () => {
      if (!input.disabled) P.render();
    });
  }

  function iconButton(text, title, label) {
    const button = element('button', 'icon', text);
    button.title = title;
    button.setAttribute('aria-label', label);
    return button;
  }

  // One row: the checkpoint's number, label and date, with rename and delete buttons.
  function row(mark, number) {
    const jump = element('button', 'jump');
    jump.title = mark.quote;
    const date = new Date(mark.createdAt).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
    const copy = element('span', 'copy');
    copy.append(element('span', 'label', mark.label), element('span', 'date', date));
    jump.append(element('span', 'number', String(number).padStart(2, '0')), copy);
    jump.addEventListener('click', () => P.go(mark));

    const rename = iconButton('✎', 'Rename checkpoint', 'Rename ' + mark.label);
    rename.addEventListener('click', () => startRename(mark, jump));
    const remove = iconButton('×', 'Delete checkpoint', 'Delete ' + mark.label);
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      try {
        S.marks = await P.store('delete', {id: mark.id});
        S.live.delete(mark.id);
        P.render();
        P.status('Checkpoint deleted.');
      } catch (error) {
        remove.disabled = false;
        P.status(error.message);
      }
    });
    const tools = element('div', 'tools');
    tools.append(rename, remove);

    const wrapper = element('div', 'mark');
    wrapper.append(jump, tools);
    return wrapper;
  }

  // Redraw the list from `P.state.marks`.
  P.render = () => {
    const marks = S.marks;
    $('#clear').disabled = !marks.length;
    if (!marks.length) resetClear();
    $('.count').textContent = marks.length + ' saved checkpoint' + (marks.length === 1 ? '' : 's');
    const list = $('.list');
    list.replaceChildren();
    if (!marks.length) list.append(emptyMessage());
    marks.forEach((mark, i) => list.append(row(mark, i + 1)));
  };

  // ---- Collapsing the list ----
  P.fold = collapsed => {
    $('.panel').classList.toggle('folded', collapsed);
    $('#fold').setAttribute('aria-expanded', String(!collapsed));
  };
  $('#fold').addEventListener('click', () => P.fold(!$('.panel').classList.contains('folded')));

  // ---- Clearing everything ----
  // Takes two clicks: the first turns the button into "Sure?" for a few seconds.
  let confirmTimer;
  function resetClear() {
    clearTimeout(confirmTimer);
    $('#clear').classList.remove('confirm');
    $('#clear .orb-label').textContent = 'Clear';
  }
  $('#clear').addEventListener('click', async () => {
    const button = $('#clear');
    if (!button.classList.contains('confirm')) {
      button.classList.add('confirm');
      $('#clear .orb-label').textContent = 'Sure?';
      confirmTimer = setTimeout(resetClear, 3000);
      return;
    }
    resetClear();
    try {
      S.marks = await P.store('clear');
      S.live.clear();
      P.render();
      P.status('All checkpoints deleted.');
    } catch (error) {
      P.status(error.message);
    }
  });
})();
