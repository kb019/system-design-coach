(() => {
  if (globalThis.__checkpointerInstalled) return;
  globalThis.__checkpointerInstalled = true;
  const anchors = globalThis.CheckpointAnchors;
  const host = document.createElement('div'); host.dataset.checkpointerRoot = '';
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:20px;top:80px;';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `<style>:host{color-scheme:light}*{box-sizing:border-box}.panel{width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:#fffbf5;color:#2b2118;border:1px solid #f1e5d3;border-radius:24px;box-shadow:0 12px 34px rgba(120,70,20,.18),0 1px 4px rgba(0,0,0,.06);font:13px/1.5 system-ui,sans-serif;overflow:hidden}header{display:flex;align-items:center;gap:10px;padding:14px 12px 8px 14px;cursor:grab;-webkit-user-select:none;user-select:none}.mascot{width:76px;height:68px;flex:none;overflow:visible}h2{margin:0;font-size:16px;font-weight:700;letter-spacing:-.3px}.caption{margin:1px 0 0;font-size:12px;color:#9a8b7a;min-height:18px}.close{margin-left:auto;align-self:flex-start}button{font:inherit;cursor:pointer;border:0}button:focus-visible{outline:2px solid #e8893a;outline-offset:2px}.icon{background:transparent;color:#b3a291;padding:5px;border-radius:50%;font-size:15px;line-height:1;transition:background .12s,color .12s}.icon:hover{background:#fdeedb;color:#8a5320}.actions{padding:6px 14px 12px;display:flex;gap:8px}.primary{flex:1;background:#e8893a;color:#fff;border-radius:999px;padding:10px 14px;font-weight:700;font-size:12px;transition:background .12s,transform .12s}.primary:hover{background:#d97a2c}.primary:active{transform:scale(.97)}.secondary{background:#fdeedb;color:#8a5320;border-radius:999px;padding:10px 16px;font-size:12px;font-weight:600;white-space:nowrap}.secondary:hover{background:#fbe3c8}.meta{padding:4px 18px 2px;font-size:10px;letter-spacing:.7px;color:#b3a291;text-transform:uppercase;font-weight:600}.list{padding:2px 8px 8px;overflow:auto;min-height:0}.mark{display:flex;gap:2px;border-radius:16px;margin:2px 0}.mark:hover{background:#fff3e4}.jump{background:transparent;color:inherit;flex:1;min-width:0;padding:9px 8px;text-align:left;display:flex;gap:10px}.number{flex:none;width:22px;height:22px;border-radius:50%;background:#fdeedb;color:#b86a24;font-size:10px;font-weight:700;display:grid;place-items:center;font-variant-numeric:tabular-nums}.copy{min-width:0;flex:1}.label{display:block;font-size:12px;font-weight:600;overflow-wrap:anywhere;line-height:1.4}.date{display:block;font-size:10px;color:#b3a291;margin-top:2px}.tools{display:flex;align-items:center;padding:6px 4px}.tools button{font-size:13px}.empty{padding:14px 16px 22px;text-align:center;color:#9a8b7a;font-size:12px}.empty strong{display:block;font-size:13px;font-weight:700;color:#5a3d22;margin-bottom:4px}footer{padding:9px 16px 13px;font-size:10px;color:#c2b3a3;text-align:center}.status{display:none;align-items:center;gap:8px;margin:0 14px 10px;padding:8px 12px;border-radius:14px;background:#fff3e4;font-size:11px;color:#8a5320;overflow-wrap:anywhere}.status.on{display:flex}.msg{flex:1;min-width:0}.spin{display:none;width:12px;height:12px;flex:none;border:2px solid #f3d9b8;border-top-color:#e8893a;border-radius:50%;animation:spin .8s linear infinite}.stop{display:none;background:#fff;color:#a2452f;border:1px solid #efc9bd;border-radius:999px;padding:3px 11px;font-size:11px;font-weight:700}.stop:hover{background:#fdf0ec}.busy .spin,.busy .stop{display:block}.outline{position:fixed;pointer-events:none;border:2px solid #e8893a;background:rgba(232,137,58,.1);border-radius:6px;display:none}.rename{width:100%;padding:6px 10px;border:1px solid #efd3b3;border-radius:999px;font:12px system-ui;color:#2b2118;outline:none;background:#fff}.rename:focus{border-color:#e8893a;box-shadow:0 0 0 3px rgba(232,137,58,.18)}.e-happy,.e-sad,.m-happy,.m-sad,.blush,.tear,.nape,.paper,.hearts{display:none}.happy .e-open,.sad .e-open,.happy .m-smile,.sad .m-smile{display:none}.happy .e-happy,.sad .e-sad,.happy .m-happy,.sad .m-sad,.happy .blush,.sad .tear,.happy .hearts{display:block}.search .face{display:none}.search .nape,.search .paper{display:block}.search .inner{opacity:0}.search .cat{transform:scale(.74);transform-origin:38px 68px}.tail{animation:wag 1.6s ease-in-out infinite alternate;transform-origin:56px 58px}.e-open{animation:blink 4.5s infinite;transform-origin:38px 34px}.idle .cat{animation:breathe 3.2s ease-in-out infinite;transform-origin:38px 68px}.search .head{animation:read 1.4s ease-in-out infinite;transform-origin:38px 54px}.search .scan{animation:scan 1.4s steps(3) infinite}.search .tail{animation-duration:.5s}.happy .cat{animation:cheer .5s ease-out 3;transform-origin:38px 68px}.happy .h1{animation:float 1.2s ease-out infinite}.happy .h2{animation:float 1.2s ease-out .5s infinite}.sad .head{transform:translateY(3px) rotate(-3deg);transform-origin:38px 54px}.sad .el{transform:rotate(-16deg);transform-origin:24px 22px}.sad .er{transform:rotate(16deg);transform-origin:52px 22px}.sad .tail{animation:none;transform:rotate(25deg)}.sad .tear{animation:drip 1.4s ease-in infinite}@keyframes spin{to{transform:rotate(360deg)}}@keyframes wag{from{transform:rotate(-8deg)}to{transform:rotate(12deg)}}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}@keyframes breathe{50%{transform:scale(1.025)}}@keyframes read{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(21px)}}@keyframes cheer{50%{transform:translateY(-8px)}}@keyframes float{from{transform:translateY(8px);opacity:0}30%{opacity:1}to{transform:translateY(-8px);opacity:0}}@keyframes drip{from{transform:translateY(-2px);opacity:1}to{transform:translateY(12px);opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><section class="panel" aria-label="Page checkpoints"><header><svg class="mascot idle" viewBox="0 0 76 68" aria-hidden="true"><g class="paper"><rect x="6" y="2" width="64" height="40" rx="5" fill="#fff" stroke="#eadcc8"/><rect x="13" y="9" width="50" height="3" rx="1.5" fill="#e6d9c6"/><rect x="13" y="16" width="42" height="3" rx="1.5" fill="#e6d9c6"/><rect x="13" y="23" width="48" height="3" rx="1.5" fill="#e6d9c6"/><rect class="scan" x="10" y="6.5" width="56" height="8" rx="4" fill="#f0a050" opacity=".3"/></g><g class="cat"><path class="tail" d="M56 58 C72 58 74 42 66 40" fill="none" stroke="#f0a050" stroke-width="7" stroke-linecap="round"/><ellipse cx="38" cy="56" rx="23" ry="13" fill="#f0a050"/><ellipse cx="28" cy="66" rx="6" ry="3" fill="#fbe3c4"/><ellipse cx="48" cy="66" rx="6" ry="3" fill="#fbe3c4"/><g class="head"><g class="ear el"><path d="M17 24 L15 6 L32 16Z" fill="#f0a050"/><path class="inner" d="M19 20 L18 10 L28 16Z" fill="#f4a9a0"/></g><g class="ear er"><path d="M59 24 L61 6 L44 16Z" fill="#f0a050"/><path class="inner" d="M57 20 L58 10 L48 16Z" fill="#f4a9a0"/></g><circle cx="38" cy="34" r="23" fill="#f0a050"/><path d="M33 13 v6 M38 12 v7 M43 13 v6" stroke="#c97a30" stroke-width="2.4" stroke-linecap="round" fill="none"/><g class="nape"><path d="M30 18 v12 M38 16 v14 M46 18 v12 M24 34 q14 8 28 0" stroke="#c97a30" stroke-width="3" stroke-linecap="round" fill="none"/></g><g class="face"><circle class="blush" cx="24" cy="41" r="4.5" fill="#f4a9a0"/><circle class="blush" cx="52" cy="41" r="4.5" fill="#f4a9a0"/><g class="e-open"><ellipse cx="28" cy="34" rx="3" ry="4" fill="#2a1d12"/><ellipse cx="48" cy="34" rx="3" ry="4" fill="#2a1d12"/><circle cx="27" cy="32.5" r="1.1" fill="#fff"/><circle cx="47" cy="32.5" r="1.1" fill="#fff"/></g><g class="e-happy"><path d="M24 36 q4 -7 8 0 M44 36 q4 -7 8 0" stroke="#2a1d12" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><g class="e-sad"><ellipse cx="28" cy="35" rx="3" ry="3.6" fill="#2a1d12"/><ellipse cx="48" cy="35" rx="3" ry="3.6" fill="#2a1d12"/><circle cx="27" cy="33.8" r="1.1" fill="#fff"/><circle cx="47" cy="33.8" r="1.1" fill="#fff"/><path d="M23 31 L33 27.5 M53 31 L43 27.5" stroke="#c97a30" stroke-width="2" stroke-linecap="round"/></g><path d="M35.5 40 h5 l-2.5 3 Z" fill="#e57a86"/><path class="m-smile" d="M32 45 q3 3 6 0 q3 3 6 0" stroke="#2a1d12" stroke-width="1.6" fill="none" stroke-linecap="round"/><path class="m-happy" d="M31 44 q7 10 14 0 Z" fill="#7a2f2f"/><path class="m-sad" d="M32 49 q6 -6 12 0" stroke="#2a1d12" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M20 42 L7 39 M20 45 L8 48 M56 42 L69 39 M56 45 L68 48" stroke="#b98a5a" stroke-width="1" stroke-linecap="round"/><path class="tear" d="M26 40 q-3 5 0 6.5 q3 -1.5 0 -6.5Z" fill="#7cc4ee"/></g></g></g><g class="hearts" fill="#e86a7a"><text class="h h1" x="58" y="16" font-size="11">♥</text><text class="h h2" x="8" y="20" font-size="8">♥</text></g></svg><div><h2>Checkpointer</h2><p class="caption">A little way back.</p></div><button class="icon close" title="Close" aria-label="Close checkpoints">✕</button></header><div class="actions"><button class="primary" id="pick">＋ Pick a point</button><button class="secondary" id="current">Mark here</button></div><div class="status" role="status" aria-live="polite"><span class="spin"></span><span class="msg"></span><button class="stop" id="stop">Stop</button></div><div class="meta"></div><div class="list"></div><footer>Saved on this device · This page only</footer></section><div class="outline"></div>`;
  const $ = selector => shadow.querySelector(selector);
  const isOwn = event => event.composedPath().includes(host);
  const clamp = (value,low,high) => Math.max(low,Math.min(high,value));
  let opened = false, picking = false, marks = [], busy = false, navigationVersion = 0, flashTimer, job = null;
  let dragging = false, dragOffsetX = 0, dragOffsetY = 0;
  let pageUrl = url(); const live = new Map();

  function url() { return location.href; }
  function status(text,working = false) {
    $('.msg').textContent = text; $('.status').classList.toggle('on',!!text); $('.status').classList.toggle('busy',working);
  }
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
          event.stopPropagation();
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
  // ---- Picking a passage ----
  function paint(rect) {
    const overlay = $('.outline'); overlay.style.display = 'block';
    overlay.style.left = rect.left+'px'; overlay.style.top = rect.top+'px'; overlay.style.width = rect.width+'px'; overlay.style.height = rect.height+'px';
  }
  const IDLE = 'A little way back.';
  let catTimer;
  // The mascot shows what is happening: idle, search (reading the page), happy, sad.
  function cat(state,caption,revertAfter = 0) {
    clearTimeout(catTimer);
    $('.mascot').setAttribute('class','mascot '+state); $('.caption').textContent = caption;
    if (revertAfter) catTimer = setTimeout(() => cat('idle',IDLE),revertAfter);
  }
  function hideOutline() { $('.outline').style.display = 'none'; }
  function cancelPick() {
    if (!picking) return;
    picking = false; $('#pick').textContent = '＋ Pick a point';
    document.removeEventListener('click',pick,true); document.removeEventListener('mousemove',hover,true);
    hideOutline(); document.documentElement.style.cursor = '';
  }
  function hover(event) {
    if (isOwn(event)) return;
    const target = event.target.closest?.('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,article') || event.target;
    paint(target.getBoundingClientRect());
  }
  function pick(event) {
    if (isOwn(event)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const {clientX,clientY} = event;
    cancelPick(); status('');
    save(() => anchors.capture(clientX,clientY));
  }
  async function save(build) {
    if (busy) return; busy = true;
    pageUrl = url();
    const version = navigationVersion;
    try {
      const captured = build();
      const result = await store('add',{mark:captured.mark});
      if (version !== navigationVersion) return;
      marks = result; live.set(captured.mark.id,captured.range); render(); status('Saved. Keep going.'); cat('happy','Saved!',1800);
    } catch(error) { status(error.message); } finally { busy = false; }
  }

  // ---- Going back to a checkpoint ----
  function stopJob() { job?.cancel(); job = null; cat('idle',IDLE); }
  function go(mark) {
    cancelPick(); stopJob(); hideOutline();
    const range = anchors.resolve(mark,live.get(mark.id));
    if (range) land(mark,range); else search(mark);
  }
  function land(mark,range) {
    live.set(mark.id,range);
    const target = clamp(mark.pos?.top ?? mark.viewportOffset ?? innerHeight*0.3,24,Math.max(24,innerHeight-80));
    const flashUntil = Date.now()+1600;
    clearTimeout(flashTimer);
    status('Back at “'+mark.label.slice(0,40)+'”');
    job = anchors.hold(() => {
      const current = anchors.resolve(mark,live.get(mark.id));
      if (current) live.set(mark.id,current);
      return current;
    },target,{
      ignore:isOwn,
      onTick:current => { if (Date.now() < flashUntil) paint(current.getBoundingClientRect()); else hideOutline(); },
      onDone:() => { job = null; flashTimer = setTimeout(hideOutline,Math.max(0,flashUntil-Date.now())); }
    });
    cat('happy','Found it!',2600);
  }
  function search(mark) {
    status('Looking for it…',true); cat('search','Reading through the page…');
    job = anchors.seek(mark,{
      ignore:isOwn,
      onFound:range => { job = null; land(mark,range); },
      onGiveUp:() => { job = null; cat('sad',"Couldn't find it.",4500); status('Could not find it. The text may have changed or been removed.'); },
      onCancel:() => { job = null; cat('idle',IDLE); status('Stopped.'); }
    });
  }

  // ---- Panel behavior ----
  function open() {
    if (!host.isConnected) document.documentElement.append(host);
    if (pageUrl !== url()) { live.clear(); marks = []; navigationVersion++; }
    opened = true; host.style.display = 'block'; pageUrl = url(); status(''); reload();
  }
  function close() { stopJob(); cancelPick(); hideOutline(); opened = false; host.style.display = 'none'; }
  $('.close').addEventListener('click',close);
  $('#stop').addEventListener('click',() => { stopJob(); status('Stopped.'); });
  $('header').addEventListener('mousedown',event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    dragging = true;
    const rect = host.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left; dragOffsetY = event.clientY - rect.top;
    host.style.right = 'auto'; host.style.left = rect.left+'px'; host.style.top = rect.top+'px';
    $('header').style.cursor = 'grabbing';
    event.preventDefault();
  });
  document.addEventListener('mousemove',event => {
    if (!dragging) return;
    host.style.left = clamp(event.clientX - dragOffsetX,0,window.innerWidth - host.offsetWidth)+'px';
    host.style.top = clamp(event.clientY - dragOffsetY,0,window.innerHeight - 40)+'px';
  });
  document.addEventListener('mouseup',() => { if (dragging) { dragging = false; $('header').style.cursor = ''; } });
  $('#pick').addEventListener('click',() => {
    if (picking) { cancelPick(); status(''); return; }
    stopJob(); picking = true; $('#pick').textContent = 'Cancel picking';
    status('Click a passage to mark it. Escape to cancel.'); document.documentElement.style.cursor = 'crosshair';
    document.addEventListener('click',pick,true); document.addEventListener('mousemove',hover,true);
  });
  $('#current').addEventListener('click',() => {
    cancelPick(); stopJob();
    const selection = window.getSelection();
    let range = null;
    if (selection?.rangeCount && !selection.isCollapsed) {
      const candidate = selection.getRangeAt(0);
      if (!host.contains(candidate.commonAncestorContainer)) range = candidate;
    }
    save(() => anchors.capture(innerWidth/2,innerHeight*0.3,range));
  });
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape' || !opened) return;
    if (job) { stopJob(); status('Stopped.'); }
    else if (picking) { cancelPick(); status(''); }
    else if (!event.composedPath().some(node => node.tagName === 'INPUT')) close();
  });
  chrome.runtime.onMessage.addListener(message => {
    if (message.type === 'checkpoint-open') open();
    if (message.type === 'checkpoint-toggle') opened ? close() : open();
  });

  // ---- Page navigation (single-page apps change the URL without reloading) ----
  function handleUrlChange() {
    if (url() === pageUrl) return;
    pageUrl = url(); navigationVersion++; live.clear(); marks = []; stopJob(); cancelPick();
    if (opened) { status(''); render(); reload(); }
  }
  const pushState = history.pushState.bind(history), replaceState = history.replaceState.bind(history);
  history.pushState = (...args) => { pushState(...args); handleUrlChange(); };
  history.replaceState = (...args) => { replaceState(...args); handleUrlChange(); };
  window.addEventListener('popstate',handleUrlChange);
  window.addEventListener('hashchange',handleUrlChange);
  setInterval(handleUrlChange,500);
})();
