// The cat and its card. It sits in the corner of the page while a message is being checked, and
// stays to explain when something is found. The page's own styles cannot reach it because it lives
// in a shadow root.
(() => {
  const L = (globalThis.Leakcat ||= {});
  if (L.card) return;
  const T = globalThis.LeakcatThemes;

  let host,
    root,
    card,
    hideTimer,
    handlers = {};

  const $ = selector => root.querySelector(selector);

  function build() {
    host = document.createElement('div');
    host.dataset.leakcatRoot = '';
    host.style.cssText =
      'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
    root = host.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>${globalThis.LeakcatStyles}</style>
      <section class="card closed" role="alertdialog" aria-live="assertive" aria-label="Leakcat">
        <header>
          <h2>Leakcat</h2>
          <button class="close" title="Close" aria-label="Close">✕</button>
        </header>
        <div class="hero">
          <p class="bubble"></p>
          ${globalThis.LeakcatCat.svg.replace('@@', 'mascot idle')}
        </div>
        <ul class="findings"></ul>
        <p class="note"></p>
        <div class="actions">
          <button class="primary" id="edit">Edit message</button>
          <button class="secondary" id="send">Send anyway</button>
        </div>
        <div class="spacer"></div>
      </section>`;
    card = $('.card');
    T.apply(host, T.defaultId);
    T.load().then(id => T.apply(host, id));
    T.onChange(id => T.apply(host, id));
    $('.close').addEventListener('click', () => handlers.edit?.());
    $('#edit').addEventListener('click', () => handlers.edit?.());
    $('#send').addEventListener('click', () => handlers.send?.());
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') handlers.edit?.();
    });
    document.documentElement.append(host);
  }

  // Show the card in a state ('scanning', 'clean', 'blocked' or 'failed'), with the cat in a mood
  // ('search', 'happy', 'sad') saying something.
  function show(state, mood, words) {
    if (!host) build();
    clearTimeout(hideTimer);
    card.className = 'card ' + state;
    $('.mascot').setAttribute('class', 'mascot ' + mood);
    const bubble = $('.bubble');
    bubble.textContent = words;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }

  // "anthropic-api-key" -> "Anthropic api key"
  function nameOf(rule) {
    const words = rule
      .replace(/\.\d+$/, '')
      .replace(/[-_.]+/g, ' ')
      .trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  L.card = {
    // The message is being checked. The cat reads it with a magnifying glass.
    scanning() {
      show('scanning', 'search', 'Sniffing for secrets…');
      card.classList.remove('closed');
    },

    // Nothing to worry about. The cat is pleased, then goes away.
    clean(words = 'All clear!') {
      if (!host || card.classList.contains('closed')) return;
      show('clean', 'happy', words);
      hideTimer = setTimeout(() => this.hide(), 1400);
    },

    // Secrets were found: list them and let the person decide. `findings` are the ones that stop the
    // message, `others` are lower-confidence ones that are only mentioned.
    blocked({findings, others = 0, truncated = false}, actions) {
      handlers = actions;
      show(
        'blocked',
        'sad',
        findings.length === 1
          ? 'Hold on! I found a secret.'
          : `Hold on! I found ${findings.length} secrets.`
      );
      const list = $('.findings');
      list.replaceChildren(
        ...findings.map(finding => {
          const row = document.createElement('li');
          row.className = 'finding';
          const badge = document.createElement('span');
          badge.className = 'badge ' + finding.confidence;
          badge.textContent = finding.confidence;
          const what = document.createElement('div');
          what.className = 'what';
          const title = document.createElement('strong');
          title.textContent = nameOf(finding.rule);
          title.title = finding.description;
          const where = document.createElement('span');
          where.className = 'where';
          const code = document.createElement('code');
          code.textContent = finding.preview;
          where.append(
            `line ${finding.line} · `,
            code,
            ` · ${plural(finding.length, 'character')}`
          );
          what.append(title, where);
          row.append(badge, what);
          return row;
        })
      );
      const notes = [
        'The message was not sent. Remove the secret, or send it anyway if it is not a real one.'
      ];
      if (others) notes.push(`${plural(others, 'lower-confidence match')} not shown.`);
      if (truncated) notes.push('Only the start of a very long message was checked.');
      $('.note').textContent = notes.join(' ');
      card.classList.remove('closed');
      $('#edit').focus({preventScroll: true});
    },

    // The check itself failed. Nothing was sent, and the person can still send on purpose.
    failed(reason, actions) {
      handlers = actions;
      show('failed', 'sad', 'I could not check this message.');
      $('.findings').replaceChildren();
      $('.note').textContent = reason;
      card.classList.remove('closed');
      $('#edit').focus({preventScroll: true});
    },

    hide() {
      if (!host) return;
      clearTimeout(hideTimer);
      card.classList.add('closed');
    },

    get visible() {
      return !!host && !card.classList.contains('closed');
    }
  };
})();
