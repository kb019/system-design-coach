(() => {
  if (globalThis.__checkpointerInstalled) return;
  globalThis.__checkpointerInstalled = true;
  const anchors = globalThis.CheckpointAnchors;
  const host = document.createElement('div'); host.dataset.checkpointerRoot = '';
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:20px;top:80px;';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = '<style>:host{color-scheme:light}*{box-sizing:border-box}.panel{width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:#fafaf9;color:#111c1a;border:1px solid #e0e8e4;border-radius:14px;box-shadow:0 4px 24px rgba(0,0,0,.10),0 1px 4px rgba(0,0,0,.05);font:13px/1.5 system-ui}header{padding:16px 16px 12px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #f0f4f2;cursor:grab;-webkit-user-select:none;user-select:none}.symbol{background:#1a3d32;color:#fff;border-radius:8px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;flex-shrink:0}h2{font-size:14px;font-weight:600;letter-spacing:-.3px;margin:0;color:#111c1a}header p{font-size:11px;margin:0;color:#8a9a94}.close{margin-left:auto}button{font:inherit;cursor:pointer;border:0}button:focus-visible{outline:2px solid #3b8c68;outline-offset:2px}.icon{background:transparent;color:#8a9a94;padding:5px;border-radius:6px;font-size:16px;line-height:1;transition:background .12s,color .12s}.icon:hover{background:#f0f5f2;color:#1a3d32}.actions{padding:12px 14px;display:flex;gap:8px}.primary{background:#1a3d32;color:#fff;border-radius:7px;padding:9px 12px;font-weight:600;font-size:12px;flex:1;transition:background .12s}.primary:hover{background:#224d40}.secondary{background:#f0f5f2;color:#1a3d32;border-radius:7px;padding:9px 12px;font-size:12px;font-weight:500;white-space:nowrap}.secondary:hover{background:#e4ede8}.meta{padding:6px 14px 2px;font-size:10px;letter-spacing:.7px;color:#9aaba4;text-transform:uppercase;font-weight:500}.list{padding:0 8px 6px;overflow:auto;min-height:0}.mark{display:flex;gap:2px;border-radius:8px;margin:1px 0}.mark:hover{background:#f5f8f6}.jump{background:transparent;color:inherit;flex:1;min-width:0;padding:10px 8px;text-align:left;display:flex;gap:10px}.number{font-size:10px;color:#aab8b2;padding-top:2px;min-width:18px;font-variant-numeric:tabular-nums}.copy{min-width:0;flex:1}.label{display:block;font-size:12px;font-weight:500;overflow-wrap:anywhere;line-height:1.4;color:#111c1a}.date{display:block;font-size:10px;color:#9aaba4;margin-top:3px}.tools{display:flex;align-items:center;padding:6px 4px}.tools button{font-size:13px}.empty{padding:24px 16px 28px;text-align:center;color:#8a9a94;font-size:11px}.empty strong{display:block;font-size:13px;font-weight:600;color:#2a4a40;margin-bottom:6px}footer{padding:10px 14px 14px;font-size:10px;color:#b0bdb8;border-top:1px solid #f0f4f2}.status{padding:0 14px 8px;font-size:11px;color:#286f4f;overflow-wrap:anywhere}.status:empty{display:none}.outline{position:fixed;pointer-events:none;border:2px solid #3b8c68;background:rgba(59,140,104,.08);border-radius:4px;display:none}.rename{width:100%;padding:5px 8px;border:1px solid #c0d4cc;border-radius:5px;font:12px system-ui;color:#111c1a;outline:none;background:#fff}.rename:focus{border-color:#3b8c68;box-shadow:0 0 0 2px rgba(59,140,104,.15)}</style><section class="panel" aria-label="Page checkpoints"><header><span class="symbol"><svg viewBox="0 0 20 20" width="14" height="14" fill="white"><path d="M4 1h12q2 0 2 2v16l-8-5-8 5V3q0-2 2-2z"/></svg></span><div><h2>Checkpointer</h2><p>A little way back.</p></div><button class="icon close" title="Close" aria-label="Close checkpoints">✕</button></header><div class="actions"><button class="primary" id="pick">＋ Pick a point</button><button class="secondary" id="current">Mark here</button></div><div class="status" role="status" aria-live="polite"></div><div class="meta"></div><div class="list"></div><footer>Saved on this device · This page only</footer></section><div class="outline"></div>';
  const $ = selector => shadow.querySelector(selector);
  let opened = false, picking = false, marks = [], busy = false, navigationVersion = 0, flashTimer, dragging = false, dragOffsetX = 0, dragOffsetY = 0;
  let pageUrl = url(); const live = new Map();
  function url() { return location.href; }
  function status(text) { $('.status').textContent = text; }
  async function store(operation,extra = {}) {
    const result = await chrome.runtime.sendMessage({type:'checkpoint-store',url:pageUrl,operation,...extra});
    if (result?.error) throw new Error(result.error);
    if (!result?.marks) throw new Error('Extension was updated. Reload this page.');
    return result.marks;
  }
  async function reload() {
    pageUrl = url();
    const version = ++navigationVersion;
    try { const result = await store('list'); if (version !== navigationVersion) return; marks = result; render(); }
    catch(error) { status(error.message); }
  }
  function render() {
    $('.meta').textContent = marks.length + ' saved checkpoint' + (marks.length === 1 ? '' : 's');
    const list = $('.list'); list.replaceChildren();
    if (!marks.length) {
      const empty = document.createElement('div'); empty.className = 'empty';
      const title = document.createElement('strong'); title.textContent = 'Your place, remembered.';
      empty.append(title,document.createTextNode('Pick a passage in the page, then jump back with one click.')); list.append(empty);
    }
    marks.forEach((mark,i) => {
      const row = document.createElement('div'); row.className = 'mark';
      const jump = document.createElement('button'); jump.className = 'jump'; jump.title = mark.quote;
      const number = document.createElement('span'); number.className = 'number'; number.textContent = String(i+1).padStart(2,'0');
      const copy = document.createElement('span'); copy.className = 'copy';
      const label = document.createElement('span'); label.className = 'label'; label.textContent = mark.label;
      const date = document.createElement('span'); date.className = 'date'; date.textContent = new Date(mark.createdAt).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
      copy.append(label,date); jump.append(number,copy); jump.addEventListener('click',() => go(mark));
      const tools = document.createElement('div'); tools.className = 'tools';
      const rename = document.createElement('button'); rename.className = 'icon'; rename.textContent = '✎'; rename.title = 'Rename checkpoint'; rename.setAttribute('aria-label','Rename '+mark.label);
      rename.addEventListener('click',() => {
        const input = document.createElement('input'); input.className = 'rename'; input.maxLength = 100; input.value = mark.label; input.setAttribute('aria-label','Checkpoint name');
        jump.replaceWith(input); input.focus(); input.select();
        input.addEventListener('keydown',async event => {
          if (event.key === 'Escape') render();
          if (event.key === 'Enter' && input.value.trim()) {
            input.disabled = true;
            try { marks = await store('rename',{id:mark.id,label:input.value.trim()}); render(); }
            catch(error) { input.disabled = false; status(error.message); }
          }
        });
        input.addEventListener('blur',() => { if (!input.disabled) render(); });
      });
      const remove = document.createElement('button'); remove.className = 'icon'; remove.textContent = '×'; remove.title = 'Delete checkpoint'; remove.setAttribute('aria-label','Delete '+mark.label);
      remove.addEventListener('click',async () => {
        remove.disabled = true;
        try { marks = await store('delete',{id:mark.id}); live.delete(mark.id); render(); status('Checkpoint deleted.'); }
        catch(error) { remove.disabled = false; status(error.message); }
      });
      tools.append(rename,remove); row.append(jump,tools); list.append(row);
    });
  }
  function paint(rect) {
    const overlay = $('.outline'); overlay.style.display = 'block';
    overlay.style.left = rect.left+'px'; overlay.style.top = rect.top+'px'; overlay.style.width = rect.width+'px'; overlay.style.height = rect.height+'px';
  }
  function cancelPick() {
    picking = false; $('#pick').textContent = '＋ Pick a point';
    document.removeEventListener('click',pick,true); document.removeEventListener('mousemove',hover,true); $('.outline').style.display = 'none';
    document.documentElement.style.cursor = '';
  }
  function hover(event) {
    if (event.composedPath().includes(host)) return;
    const target = event.target.closest?.('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,article') || event.target;
    paint(target.getBoundingClientRect());
  }
  function caretAt(x,y) {
    if (document.caretPositionFromPoint) {
      const caret = document.caretPositionFromPoint(x,y);
      if (caret) { const range = document.createRange(); range.setStart(caret.offsetNode,caret.offset); range.collapse(true); return range; }
    }
    return document.caretRangeFromPoint?.(x,y) || null;
  }
  async function save(element,caret) {
    if (busy) return; busy = true;
    pageUrl = url();
    const version = navigationVersion;
    try {
      const captured = anchors.capture(element,caret);
      const result = await store('add',{mark:captured.mark});
      if (version !== navigationVersion) return;
      marks = result; live.set(captured.mark.id,captured.range); render(); status('Checkpoint saved. Keep going.');
    } catch(error) { status(error.message); } finally { busy = false; }
  }
  function pick(event) {
    if (event.composedPath().includes(host)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const caret = caretAt(event.clientX,event.clientY); const element = event.target;
    cancelPick(); save(element,caret);
  }
  function go(mark) {
    cancelPick();
    const range = anchors.resolve(mark,live.get(mark.id));
    if (!range) { seekAndGo(mark); return; }
    live.set(mark.id,range); anchors.jump(range,mark.viewportOffset);
    paint(range.getBoundingClientRect()); clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { if (!picking) $('.outline').style.display = 'none'; },1600);
    status('Back at "'+mark.label+'".');
  }
  function seekAndGo(mark) {
    status('Scrolling to find your checkpoint…');
    let found = false;
    function land(range) {
      found = true; clearInterval(ticker); observer.disconnect();
      live.set(mark.id,range); anchors.jump(range,mark.viewportOffset);
      paint(range.getBoundingClientRect()); clearTimeout(flashTimer);
      flashTimer = setTimeout(() => { if (!picking) $('.outline').style.display = 'none'; },1600);
      status('Back at "'+mark.label+'".');
    }
    const observer = new MutationObserver(() => {
      if (found) return;
      const range = anchors.resolve(mark,live.get(mark.id));
      if (range) land(range);
    });
    observer.observe(document.body,{childList:true,subtree:true});
    // Find the most-scrolled scrollable container (chat UIs scroll a div, not window)
    let container = null, bestTop = 0;
    document.querySelectorAll('*').forEach(el => {
      if (el.scrollTop > bestTop) {
        const s = getComputedStyle(el);
        if (/(auto|scroll|overlay)/.test(s.overflowY)) { container = el; bestTop = el.scrollTop; }
      }
    });
    let prevWinY = -1, prevContTop = -1, stuckTicks = 0;
    const ticker = setInterval(() => {
      if (found) { clearInterval(ticker); return; }
      const winY = window.scrollY;
      const contTop = container ? container.scrollTop : 0;
      const moved = winY !== prevWinY || contTop !== prevContTop;
      prevWinY = winY; prevContTop = contTop;
      if (!moved) stuckTicks++; else stuckTicks = 0;
      // Reached the top and nothing more is loading — give up
      if (stuckTicks >= 3) {
        clearInterval(ticker); observer.disconnect();
        if (!found) status('Checkpoint not found — content may no longer be available on this page.');
        return;
      }
      window.scrollBy({top:-window.innerHeight*3,behavior:'instant'});
      if (container) container.scrollBy({top:-container.clientHeight*3,behavior:'instant'});
    },200);
  }
  function open() {
    if (!host.isConnected) document.documentElement.append(host);
    if (pageUrl !== url()) { live.clear(); marks = []; navigationVersion++; }
    opened = true; host.style.display = 'block'; pageUrl = url(); status(''); reload();
  }
  function close() { cancelPick(); opened = false; host.style.display = 'none'; }
  $('.close').addEventListener('click',close);
  $('header').addEventListener('mousedown',e => {
    if (e.button !== 0 || e.target.closest('button')) return;
    dragging = true;
    const rect = host.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left; dragOffsetY = e.clientY - rect.top;
    host.style.right = 'auto'; host.style.left = rect.left+'px'; host.style.top = rect.top+'px';
    $('header').style.cursor = 'grabbing';
    e.preventDefault();
  });
  document.addEventListener('mousemove',e => {
    if (!dragging) return;
    host.style.left = Math.max(0,Math.min(window.innerWidth - host.offsetWidth,e.clientX - dragOffsetX))+'px';
    host.style.top = Math.max(0,Math.min(window.innerHeight - 40,e.clientY - dragOffsetY))+'px';
  });
  document.addEventListener('mouseup',() => { if (dragging) { dragging = false; $('header').style.cursor = ''; } });
  $('#pick').addEventListener('click',() => {
    if (picking) { cancelPick(); status(''); return; }
    picking = true; $('#pick').textContent = 'Cancel picking'; status('Click a passage to mark it. Escape to cancel.'); document.documentElement.style.cursor = 'crosshair';
    document.addEventListener('click',pick,true); document.addEventListener('mousemove',hover,true);
  });
  $('#current').addEventListener('click',() => {
    cancelPick(); const selection = window.getSelection();
    if (selection?.rangeCount && !selection.isCollapsed) {
      const range = selection.getRangeAt(0);
      const element = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      if (!element.closest('[data-checkpointer-root]')) { save(element,range); return; }
    }
    const x = Math.min(innerWidth/3,400), y = Math.min(innerHeight/3,220);
    const element = document.elementFromPoint(x,y);
    if (element && element !== host) save(element,caretAt(x,y)); else status('Use Pick a point to choose a visible passage.');
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && opened) {
      if (picking) { cancelPick(); status(''); } else if (!event.composedPath().some(node => node.tagName === 'INPUT')) close();
    }
  });
  chrome.runtime.onMessage.addListener(message => {
    if (message.type === 'checkpoint-open') open();
    if (message.type === 'checkpoint-toggle') opened ? close() : open();
  });
  // Detect SPA navigation immediately rather than polling
  function handleUrlChange() {
    if (url() === pageUrl) return;
    pageUrl = url(); navigationVersion++; live.clear(); marks = []; cancelPick();
    if (opened) { status(''); render(); reload(); }
  }
  const _push = history.pushState.bind(history);
  const _replace = history.replaceState.bind(history);
  history.pushState = (...a) => { _push(...a); handleUrlChange(); };
  history.replaceState = (...a) => { _replace(...a); handleUrlChange(); };
  window.addEventListener('popstate', handleUrlChange);
  window.addEventListener('hashchange', handleUrlChange);
  // Catch navigations that bypass our pushState wrapper (SPA routers that saved the original ref)
  const titleEl = document.querySelector('title');
  if (titleEl) new MutationObserver(handleUrlChange).observe(titleEl, {childList:true, characterData:true, subtree:true});
  setInterval(handleUrlChange, 300);
})();
