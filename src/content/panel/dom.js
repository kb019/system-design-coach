// The panel's DOM: a host element on the page with a shadow root that holds the markup and styles,
// so the page's own CSS cannot touch the panel.
//
// The panel code is split across several files. Each one adds what it provides to
// `globalThis.CheckpointPanel` (called `P` in those files), and the files are injected in the order
// listed in `src/content/files.json`. This one comes first and creates the shared namespace.
(() => {
  const P = (globalThis.CheckpointPanel ||= {});
  const loaded = (P.loaded ||= new Set());

  // True the first time a module asks, so injecting the scripts twice does nothing the second time.
  P.once = name => {
    if (loaded.has(name)) return false;
    loaded.add(name);
    return true;
  };
  if (!P.once('dom')) return;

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
        <div class="actions">
          <button class="icon paint" title="Change theme" aria-label="Change theme" aria-expanded="false">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.6-1-2.7 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4c0-4-4-8-9-8z"/>
              <circle cx="7.5" cy="11" r="1" fill="currentColor"/>
              <circle cx="10.5" cy="7" r="1" fill="currentColor"/>
              <circle cx="15.5" cy="7.5" r="1" fill="currentColor"/>
            </svg>
          </button>
          <button class="icon close" title="Close" aria-label="Close checkpoints">✕</button>
        </div>
      </header>
      <div class="themes" role="group" aria-label="Theme"></div>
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
        <path d="M9 40 V6" style="stroke:var(--accent-dark)" stroke-width="2.6" stroke-linecap="round"/>
        <path class="pennant" d="M9.5 6 L29 13 L9.5 20 Z" style="fill:var(--accent)"/>
        <circle cx="9" cy="5" r="2.2" style="fill:var(--accent)"/>
      </svg>
    </div>
    <div class="outline"></div>
  `;

  P.dom = {
    host,
    shadow,
    // The first element in the panel matching a selector.
    $: selector => shadow.querySelector(selector),
    panel: shadow.querySelector('.panel'),
    // True for events that come from inside the panel itself.
    isOwn: event => event.composedPath().includes(host)
  };
})();
