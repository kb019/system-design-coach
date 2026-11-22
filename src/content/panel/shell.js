// The panel as a whole: opening, closing, dragging, the keyboard, messages from the extension, and
// following the page when a single-page app changes its URL. This file comes last, because it
// brings everything else to life.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('shell')) return;
  const {host, $, panel} = P.dom;
  const {clamp} = globalThis.CheckpointAnchors;
  const S = P.state;

  // ---- Opening and closing ----
  let hideTimer;
  function open() {
    if (!host.isConnected) document.documentElement.append(host);
    if (S.pageUrl !== P.url()) {
      S.live.clear();
      S.marks = [];
      S.navigationVersion++;
    }
    S.opened = true;
    clearTimeout(hideTimer);
    if (host.style.display !== 'block') {
      // Start from the closed look, then let the transition play.
      host.style.display = 'block';
      panel.classList.add('closed');
      void panel.offsetWidth;
    }
    panel.classList.remove('closed');
    S.pageUrl = P.url();
    P.status('');
    P.reload();
  }
  function close() {
    P.stopJob();
    P.cancelPick();
    P.hideOutline();
    S.opened = false;
    panel.classList.add('closed');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (host.style.display = 'none'), 200);
  }
  $('.close').addEventListener('click', close);

  // Messages from the toolbar popup and the keyboard shortcut.
  chrome.runtime.onMessage.addListener(message => {
    if (message.type === 'checkpoint-open') open();
    if (message.type === 'checkpoint-toggle') S.opened ? close() : open();
  });

  // Escape stops a search, then cancels picking, then closes the panel.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !S.opened) return;
    if (S.job) {
      P.stopJob();
      P.status('Stopped.');
    } else if (S.picking) {
      P.cancelPick();
      P.status('');
    } else if (!event.composedPath().some(node => node.tagName === 'INPUT')) close();
  });

  // ---- Dragging the panel by its header ----
  let dragging = false,
    dragOffsetX = 0,
    dragOffsetY = 0;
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

  // ---- Following the page when its URL changes (single-page apps do this without reloading) ----
  function handleUrlChange() {
    if (P.url() === S.pageUrl) return;
    S.pageUrl = P.url();
    S.navigationVersion++;
    S.live.clear();
    S.marks = [];
    P.stopJob();
    P.cancelPick();
    if (S.opened) {
      P.status('');
      P.render();
      P.reload();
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
