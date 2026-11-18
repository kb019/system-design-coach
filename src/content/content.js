(() => {
  if (globalThis.__checkpointerInstalled) return;
  globalThis.__checkpointerInstalled = true;
  const anchors = globalThis.CheckpointAnchors;
  const host = document.createElement('div');
  host.dataset.checkpointerRoot = '';
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:20px;top:80px;';
  const shadow = host.attachShadow({mode: 'open'});
  const CAT_SVG = globalThis.CheckpointCat.svg;
  shadow.innerHTML = `
    <style>${globalThis.CheckpointStyles}</style>
    <section class="panel" aria-label="Page checkpoints">
      <header>
        <h2>Checkpointer</h2>
        <button class="icon close" title="Close" aria-label="Close checkpoints">✕</button>
      </header>
      <div class="stage">
        <button class="orb orb-side" id="clear" disabled title="Delete every checkpoint on this page">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>
          </svg>
          <span class="orb-label">Clear</span>
        </button>
        <div class="hero">
          <p class="bubble caption" role="status">Where shall we leave a checkpoint?</p>
          ${CAT_SVG.replace('@@', 'mascot idle')}
        </div>
        <button class="orb orb-main" id="pick" title="Pick a box on the page to checkpoint">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 21V4M6 4h12l-3 4.5L18 13H6"/>
          </svg>
          <span class="orb-label">Pick</span>
        </button>
      </div>
      <div class="status" role="status" aria-live="polite">
        <span class="spin"></span>
        <span class="msg"></span>
        <button class="stop" id="stop">Stop</button>
      </div>
      <div class="metabar">
        <button class="meta" id="fold" aria-expanded="true" title="Collapse or expand the list">
          <span class="count"></span>
          <svg class="chev" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4.5l3 3 3-3"/>
          </svg>
        </button>
      </div>
      <div class="fold">
        <div class="list"></div>
      </div>
    </section>
    <div class="scanline"></div>
    <div class="roamer" aria-hidden="true">
      <div class="rwrap">
        ${CAT_SVG.replace('@@', 'rcat search')}
      </div>
    </div>
    <div class="flagdrop" aria-hidden="true">
      <svg viewBox="0 0 36 44">
        <ellipse cx="9" cy="41" rx="7" ry="2.4" fill="#7a4a1a" opacity=".2"/>
        <path d="M9 40 V6" stroke="#8a5320" stroke-width="2.6" stroke-linecap="round"/>
        <path class="pennant" d="M9.5 6 L29 13 L9.5 20 Z" fill="#e8893a"/>
        <circle cx="9" cy="5" r="2.2" fill="#f2a24f"/>
      </svg>
    </div>
    <div class="outline"></div>
  `;
  const $ = selector => shadow.querySelector(selector);
  const isOwn = event => event.composedPath().includes(host);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const panel = $('.panel');
  let hideTimer;
  let opened = false,
    picking = false,
    marks = [],
    busy = false,
    navigationVersion = 0,
    flashTimer,
    job = null;
  let dragging = false,
    dragOffsetX = 0,
    dragOffsetY = 0;
  let pageUrl = url();
  const live = new Map();

  function url() {
    return location.href;
  }
  function status(text, working = false) {
    $('.msg').textContent = text;
    $('.status').classList.toggle('on', !!text);
    $('.status').classList.toggle('busy', working);
  }
  async function store(operation, extra = {}) {
    const result = await chrome.runtime.sendMessage({
      type: 'checkpoint-store',
      url: pageUrl,
      operation,
      ...extra
    });
    if (result?.error) throw new Error(result.error);
    if (!result?.marks) throw new Error('Extension was updated. Reload this page.');
    return result.marks;
  }
  async function reload() {
    pageUrl = url();
    const version = ++navigationVersion;
    try {
      const result = await store('list');
      if (version !== navigationVersion) return;
      marks = result;
      render();
    } catch (error) {
      status(error.message);
    }
  }
  function render() {
    $('#clear').disabled = !marks.length;
    if (!marks.length) resetClear();
    $('.count').textContent = marks.length + ' saved checkpoint' + (marks.length === 1 ? '' : 's');
    const list = $('.list');
    list.replaceChildren();
    if (!marks.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      const title = document.createElement('strong');
      title.textContent = 'Your place, remembered.';
      empty.append(
        title,
        document.createTextNode('Pick a passage in the page, then jump back with one click.')
      );
      list.append(empty);
    }
    marks.forEach((mark, i) => {
      const row = document.createElement('div');
      row.className = 'mark';
      const jump = document.createElement('button');
      jump.className = 'jump';
      jump.title = mark.quote;
      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = String(i + 1).padStart(2, '0');
      const copy = document.createElement('span');
      copy.className = 'copy';
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = mark.label;
      const date = document.createElement('span');
      date.className = 'date';
      date.textContent = new Date(mark.createdAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
      copy.append(label, date);
      jump.append(number, copy);
      jump.addEventListener('click', () => go(mark));
      const tools = document.createElement('div');
      tools.className = 'tools';
      const rename = document.createElement('button');
      rename.className = 'icon';
      rename.textContent = '✎';
      rename.title = 'Rename checkpoint';
      rename.setAttribute('aria-label', 'Rename ' + mark.label);
      rename.addEventListener('click', () => {
        const input = document.createElement('input');
        input.className = 'rename';
        input.maxLength = 100;
        input.value = mark.label;
        input.setAttribute('aria-label', 'Checkpoint name');
        jump.replaceWith(input);
        input.focus();
        input.select();
        input.addEventListener('keydown', async event => {
          event.stopPropagation();
          if (event.key === 'Escape') render();
          if (event.key === 'Enter' && input.value.trim()) {
            input.disabled = true;
            try {
              marks = await store('rename', {id: mark.id, label: input.value.trim()});
              render();
            } catch (error) {
              input.disabled = false;
              status(error.message);
            }
          }
        });
        input.addEventListener('blur', () => {
          if (!input.disabled) render();
        });
      });
      const remove = document.createElement('button');
      remove.className = 'icon';
      remove.textContent = '×';
      remove.title = 'Delete checkpoint';
      remove.setAttribute('aria-label', 'Delete ' + mark.label);
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        try {
          marks = await store('delete', {id: mark.id});
          live.delete(mark.id);
          render();
          status('Checkpoint deleted.');
        } catch (error) {
          remove.disabled = false;
          status(error.message);
        }
      });
      tools.append(rename, remove);
      row.append(jump, tools);
      list.append(row);
    });
  }
  // ---- Picking a passage ----
  function paint(rect) {
    const overlay = $('.outline');
    overlay.style.display = 'block';
    overlay.style.left = rect.left + 'px';
    overlay.style.top = rect.top + 'px';
    overlay.style.width = rect.width + 'px';
    overlay.style.height = rect.height + 'px';
  }
  const IDLE = 'Where shall we leave a checkpoint?';
  let catTimer;
  // The mascot shows what is happening: idle, search (reading the page), happy, sad.
  function say(text) {
    const bubble = $('.bubble');
    bubble.textContent = text;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }
  function cat(state, caption, revertAfter = 0) {
    clearTimeout(catTimer);
    say(caption);
    if (!roaming) $('.mascot').setAttribute('class', 'mascot ' + state);
    if (revertAfter) catTimer = setTimeout(() => cat('idle', IDLE), revertAfter);
  }
  // While you pick a point, the cat tilts its head and follows the pointer with its eyes.
  function lookAt(x, y) {
    const box = $('.mascot').getBoundingClientRect(),
      dx = x - (box.left + box.width / 2),
      dy = y - (box.top + box.height / 2);
    const length = Math.max(1, Math.hypot(dx, dy)),
      nx = dx / length,
      ny = dy / length,
      look = $('.mascot').style;
    look.setProperty('--ex', (nx * 2.8).toFixed(2) + 'px');
    look.setProperty('--ey', (ny * 2.4).toFixed(2) + 'px');
    look.setProperty('--hx', (nx * 2.2).toFixed(2) + 'px');
    look.setProperty('--hy', (ny * 1.6).toFixed(2) + 'px');
    look.setProperty('--tilt', (clamp(dx / 260, -1, 1) * 15).toFixed(1) + 'deg');
  }
  // While searching, the cat leaves the panel and works on the page itself; it comes home afterwards.
  const roamer = $('.roamer'),
    rcat = $('.rcat'),
    scan = $('.scanline');
  const ROAM_W = 132,
    ROAM_H = 120;
  let roaming = false,
    roamTimer;
  // The cat is drawn at 132x120 and scaled: small when it leaves the panel, full size on the page.
  function roamTo(x, y, state, scale = 1) {
    roamer.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    roamer.style.setProperty('--s', scale);
    roamer.classList.toggle('searching', state === 'search');
    scan.style.transform = 'translateY(' + Math.round(y + ROAM_H * 0.45) + 'px)';
    scan.classList.toggle('on', state === 'search');
    if (state) rcat.setAttribute('class', 'rcat ' + state);
  }
  function lane(progress) {
    const box = $('.panel').getBoundingClientRect();
    const x =
      box.left - ROAM_W - 16 >= 6
        ? box.left - ROAM_W - 16
        : Math.min(innerWidth - ROAM_W - 6, box.right + 12);
    return {x, y: 10 + clamp(progress, 0, 1) * Math.max(0, innerHeight - ROAM_H - 40)};
  }
  function roamStart() {
    clearTimeout(roamTimer);
    if (roaming) return;
    const home = $('.mascot').getBoundingClientRect(),
      spot = lane(0),
      shrink = home.width / ROAM_W;
    roamer.classList.add('snap');
    roamTo(home.left - (ROAM_W - home.width) / 2, home.bottom - ROAM_H, 'search', shrink);
    scan.classList.remove('on');
    roamer.classList.add('on');
    void roamer.offsetWidth;
    roamer.classList.remove('snap');
    $('.mascot').setAttribute('class', 'mascot away');
    roaming = true;
    roamTo(spot.x, spot.y, 'search', 1);
  }
  // The cat turns around and walks back to the panel, shrinking as it goes, then settles in.
  function roamHome() {
    clearTimeout(roamTimer);
    const home = $('.mascot').getBoundingClientRect();
    rcat.setAttribute('class', 'rcat walk');
    roamer.classList.remove('searching');
    scan.classList.remove('on');
    roamer.style.transitionDuration = '1.3s,.3s';
    roamer.style.transform =
      'translate(' +
      Math.round(home.left - (ROAM_W - home.width) / 2) +
      'px,' +
      Math.round(home.bottom - ROAM_H) +
      'px)';
    roamer.style.setProperty('--s', home.width / ROAM_W);
    roamTimer = setTimeout(() => roamEnd(), 1350);
  }
  function roamEnd(delay = 0) {
    clearTimeout(roamTimer);
    const done = () => {
      roamer.style.transitionDuration = '';
      roamer.classList.remove('on', 'searching');
      scan.classList.remove('on');
      roaming = false;
      cat('idle', IDLE);
    };
    if (delay) roamTimer = setTimeout(done, delay);
    else done();
  }
  function hideOutline() {
    $('.outline').style.display = 'none';
  }
  function cancelPick() {
    if (!picking) return;
    picking = false;
    $('#pick .orb-label').textContent = 'Pick';
    $('#pick').classList.remove('on');
    document.removeEventListener('click', pick, true);
    document.removeEventListener('mousemove', hover, true);
    hideOutline();
    document.documentElement.style.cursor = '';
    if (!roaming && $('.mascot').classList.contains('pick')) cat('idle', IDLE);
  }
  // The box under the pointer: the highlight while picking, and what gets saved on click.
  // The box a saved passage sits in, so going back highlights the same box that was picked.
  function boxRect(range) {
    const element = range.startContainer.parentElement;
    return (element?.closest(anchors.BOXES) || element || range).getBoundingClientRect();
  }
  function hover(event) {
    lookAt(event.clientX, event.clientY);
    if (isOwn(event)) return;
    paint(anchors.boxAt(event.clientX, event.clientY, event.target).getBoundingClientRect());
  }
  function pick(event) {
    if (isOwn(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const {clientX, clientY} = event;
    const box = anchors.boxAt(clientX, clientY, event.target);
    const rect = box.getBoundingClientRect();
    cancelPick();
    status('');
    save(
      () => anchors.capture(clientX, clientY, box),
      () => plantFlag(rect)
    );
  }
  // A little flag drops onto the box that was just picked.
  function plantFlag(rect) {
    const flag = $('.flagdrop');
    flag.classList.remove('go');
    flag.style.setProperty('--fx', Math.round(Math.max(4, rect.left - 2)) + 'px');
    flag.style.setProperty('--fy', Math.round(Math.max(4, rect.top - 30)) + 'px');
    void flag.offsetWidth;
    flag.classList.add('go');
  }
  async function save(build, onSaved) {
    if (busy) return;
    busy = true;
    pageUrl = url();
    const version = navigationVersion;
    try {
      const captured = build();
      const result = await store('add', {mark: captured.mark});
      if (version !== navigationVersion) return;
      marks = result;
      live.set(captured.mark.id, captured.range);
      fold(false);
      render();
      status('Saved. Keep going.');
      onSaved?.();
      cat('happy', 'Got it! I will remember this.', 2200);
    } catch (error) {
      status(error.message);
    } finally {
      busy = false;
    }
  }

  // ---- Going back to a checkpoint ----
  function stopJob() {
    job?.cancel();
    job = null;
    roamEnd();
  }
  function go(mark) {
    cancelPick();
    stopJob();
    hideOutline();
    const range = anchors.resolve(mark, live.get(mark.id));
    if (range) land(mark, range);
    else search(mark);
  }
  function land(mark, range) {
    live.set(mark.id, range);
    const target = clamp(
      mark.pos?.top ?? mark.viewportOffset ?? innerHeight * 0.3,
      24,
      Math.max(24, innerHeight - 80)
    );
    const flashUntil = Date.now() + 1600;
    clearTimeout(flashTimer);
    status('Back at “' + mark.label.slice(0, 40) + '”');
    job = anchors.hold(
      () => {
        const current = anchors.resolve(mark, live.get(mark.id));
        if (current) live.set(mark.id, current);
        return current;
      },
      target,
      {
        ignore: isOwn,
        onTick: current => {
          if (Date.now() < flashUntil) paint(boxRect(current));
          else hideOutline();
        },
        onDone: () => {
          job = null;
          flashTimer = setTimeout(hideOutline, Math.max(0, flashUntil - Date.now()));
        }
      }
    );
    // The cat runs to the passage and celebrates beside it, then heads back to the panel.
    roamStart();
    const box = boxRect(range);
    roamTo(
      clamp(box.left - ROAM_W - 16, 6, innerWidth - ROAM_W - 6),
      clamp(box.top - ROAM_H * 0.55, 6, innerHeight - ROAM_H - 6),
      'happy',
      1.12
    );
    say('Found it!');
    roamTimer = setTimeout(roamHome, 2800);
  }
  function search(mark) {
    status('Looking for it…', true);
    roamStart();
    say('On it! Sniffing around…');
    job = anchors.seek(mark, {
      ignore: isOwn,
      onStep: ({progress}) => {
        const spot = lane(progress);
        roamTo(spot.x, spot.y, 'search', 1);
      },
      onWait: () => {
        say('Waiting for the page to load…');
        status('Still loading. Waiting for the passage to show up…', true);
      },
      onFound: range => {
        job = null;
        land(mark, range);
      },
      onGiveUp: () => {
        job = null;
        rcat.setAttribute('class', 'rcat sad');
        roamer.classList.remove('searching');
        scan.classList.remove('on');
        say("Couldn't find it.");
        roamTimer = setTimeout(roamHome, 3400);
        status('Could not find it. The text may have changed or been removed.');
      },
      onCancel: () => {
        job = null;
        roamEnd();
        status('Stopped.');
      }
    });
  }

  // ---- Panel behavior ----
  function open() {
    if (!host.isConnected) document.documentElement.append(host);
    if (pageUrl !== url()) {
      live.clear();
      marks = [];
      navigationVersion++;
    }
    opened = true;
    clearTimeout(hideTimer);
    if (host.style.display !== 'block') {
      // Start from the closed look, then let the transition play.
      host.style.display = 'block';
      panel.classList.add('closed');
      void panel.offsetWidth;
    }
    panel.classList.remove('closed');
    pageUrl = url();
    status('');
    reload();
  }
  function close() {
    stopJob();
    cancelPick();
    hideOutline();
    opened = false;
    panel.classList.add('closed');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (host.style.display = 'none'), 200);
  }
  // Deleting everything takes two clicks: the first turns the button into "Sure?" for a few seconds.
  let clearTimer;
  function resetClear() {
    clearTimeout(clearTimer);
    $('#clear').classList.remove('confirm');
    $('#clear .orb-label').textContent = 'Clear';
  }
  $('#clear').addEventListener('click', async () => {
    const button = $('#clear');
    if (!button.classList.contains('confirm')) {
      button.classList.add('confirm');
      $('#clear .orb-label').textContent = 'Sure?';
      clearTimer = setTimeout(resetClear, 3000);
      return;
    }
    resetClear();
    try {
      marks = await store('clear');
      live.clear();
      render();
      status('All checkpoints deleted.');
    } catch (error) {
      status(error.message);
    }
  });
  function fold(collapsed) {
    $('.panel').classList.toggle('folded', collapsed);
    $('#fold').setAttribute('aria-expanded', String(!collapsed));
  }
  $('#fold').addEventListener('click', () => fold(!$('.panel').classList.contains('folded')));
  $('.close').addEventListener('click', close);
  $('#stop').addEventListener('click', () => {
    stopJob();
    status('Stopped.');
  });
  $('header').addEventListener('mousedown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    dragging = true;
    const rect = host.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;
    host.style.right = 'auto';
    host.style.left = rect.left + 'px';
    host.style.top = rect.top + 'px';
    $('header').style.cursor = 'grabbing';
    event.preventDefault();
  });
  document.addEventListener('mousemove', event => {
    if (!dragging) return;
    host.style.left =
      clamp(event.clientX - dragOffsetX, 0, window.innerWidth - host.offsetWidth) + 'px';
    host.style.top = clamp(event.clientY - dragOffsetY, 0, window.innerHeight - 40) + 'px';
  });
  document.addEventListener('mouseup', () => {
    if (dragging) {
      dragging = false;
      $('header').style.cursor = '';
    }
  });
  $('#pick').addEventListener('click', () => {
    if (picking) {
      cancelPick();
      status('');
      return;
    }
    stopJob();
    picking = true;
    $('#pick .orb-label').textContent = 'Cancel';
    $('#pick').classList.add('on');
    document.documentElement.style.cursor = 'crosshair';
    cat('pick', 'Point at a box and I will remember it.');
    document.addEventListener('click', pick, true);
    document.addEventListener('mousemove', hover, true);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !opened) return;
    if (job) {
      stopJob();
      status('Stopped.');
    } else if (picking) {
      cancelPick();
      status('');
    } else if (!event.composedPath().some(node => node.tagName === 'INPUT')) close();
  });
  chrome.runtime.onMessage.addListener(message => {
    if (message.type === 'checkpoint-open') open();
    if (message.type === 'checkpoint-toggle') opened ? close() : open();
  });

  // ---- Page navigation (single-page apps change the URL without reloading) ----
  function handleUrlChange() {
    if (url() === pageUrl) return;
    pageUrl = url();
    navigationVersion++;
    live.clear();
    marks = [];
    stopJob();
    cancelPick();
    if (opened) {
      status('');
      render();
      reload();
    }
  }
  const pushState = history.pushState.bind(history),
    replaceState = history.replaceState.bind(history);
  history.pushState = (...args) => {
    pushState(...args);
    handleUrlChange();
  };
  history.replaceState = (...args) => {
    replaceState(...args);
    handleUrlChange();
  };
  window.addEventListener('popstate', handleUrlChange);
  window.addEventListener('hashchange', handleUrlChange);
  setInterval(handleUrlChange, 500);
})();
