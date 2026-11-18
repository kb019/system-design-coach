(() => {
  if (globalThis.__checkpointerInstalled) return;
  globalThis.__checkpointerInstalled = true;
  const anchors = globalThis.CheckpointAnchors;
  const host = document.createElement('div'); host.dataset.checkpointerRoot = '';
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:20px;top:80px;';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `<style>:host{color-scheme:light}*{box-sizing:border-box}.panel{width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:#fffbf5;color:#2b2118;border:1px solid #f1e5d3;border-radius:24px;box-shadow:0 12px 34px rgba(120,70,20,.18),0 1px 4px rgba(0,0,0,.06);font:13px/1.5 system-ui,sans-serif;overflow:hidden}header{display:flex;align-items:center;gap:10px;padding:14px 12px 8px 14px;cursor:grab;-webkit-user-select:none;user-select:none}h2{margin:0;font-size:16px;font-weight:700;letter-spacing:-.3px}.caption{margin:1px 0 0;font-size:12px;color:#9a8b7a;min-height:18px}.close{margin-left:auto;align-self:flex-start}button{font:inherit;cursor:pointer;border:0}button:focus-visible{outline:2px solid #e8893a;outline-offset:2px}.icon{background:transparent;color:#b3a291;padding:5px;border-radius:50%;font-size:15px;line-height:1;transition:background .12s,color .12s}.icon:hover{background:#fdeedb;color:#8a5320}.actions{padding:6px 14px 12px;display:flex;gap:8px}.primary{flex:1;background:#e8893a;color:#fff;border-radius:999px;padding:10px 14px;font-weight:700;font-size:12px;transition:background .12s,transform .12s}.primary:hover{background:#d97a2c}.primary:active{transform:scale(.97)}.secondary{background:#fdeedb;color:#8a5320;border-radius:999px;padding:10px 16px;font-size:12px;font-weight:600;white-space:nowrap}.secondary:hover{background:#fbe3c8}.meta{display:flex;align-items:center;justify-content:space-between;width:100%;background:none;text-align:left;color:#b3a291;padding:4px 18px 2px;font-size:10px;letter-spacing:.7px;color:#b3a291;text-transform:uppercase;font-weight:600}.meta:hover{color:#8a5320}.chev{flex:none;transition:transform .18s}.folded .chev{transform:rotate(-90deg)}.fold{display:grid;grid-template-rows:1fr;min-height:0;transition:grid-template-rows .28s cubic-bezier(.4,0,.2,1)}.folded .fold{grid-template-rows:0fr}.list{padding:2px 8px 8px;overflow:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#ecd5b5 transparent;transition:opacity .2s ease,padding .28s ease}.folded .list{opacity:0;padding-top:0;padding-bottom:0;overflow:hidden}.mark{display:flex;gap:2px;border-radius:16px;margin:2px 0}.mark:hover{background:#fff3e4}.jump{background:transparent;color:inherit;flex:1;min-width:0;padding:9px 8px;text-align:left;display:flex;gap:10px}.number{flex:none;width:22px;height:22px;border-radius:50%;background:#fdeedb;color:#b86a24;font-size:10px;font-weight:700;display:grid;place-items:center;font-variant-numeric:tabular-nums}.copy{min-width:0;flex:1}.label{display:block;font-size:12px;font-weight:600;overflow-wrap:anywhere;line-height:1.4}.date{display:block;font-size:10px;color:#b3a291;margin-top:2px}.tools{display:flex;align-items:center;padding:6px 4px}.tools button{font-size:13px}.empty{padding:14px 16px 22px;text-align:center;color:#9a8b7a;font-size:12px}.empty strong{display:block;font-size:13px;font-weight:700;color:#5a3d22;margin-bottom:4px}footer{padding:9px 16px 13px;font-size:10px;color:#c2b3a3;text-align:center}.status{display:none;align-items:center;gap:8px;margin:0 14px 10px;padding:8px 12px;border-radius:14px;background:#fff3e4;font-size:11px;color:#8a5320;overflow-wrap:anywhere}.status.on{display:flex}.msg{flex:1;min-width:0}.spin{display:none;width:12px;height:12px;flex:none;border:2px solid #f3d9b8;border-top-color:#e8893a;border-radius:50%;animation:spin .8s linear infinite}.stop{display:none;background:#fff;color:#a2452f;border:1px solid #efc9bd;border-radius:999px;padding:3px 11px;font-size:11px;font-weight:700}.stop:hover{background:#fdf0ec}.busy .spin,.busy .stop{display:block}.outline{position:fixed;pointer-events:none;border:2px solid #e8893a;background:rgba(232,137,58,.1);border-radius:6px;display:none}.rename{width:100%;padding:6px 10px;border:1px solid #efd3b3;border-radius:999px;font:12px system-ui;color:#2b2118;outline:none;background:#fff}.rename:focus{border-color:#e8893a;box-shadow:0 0 0 3px rgba(232,137,58,.18)}.mascot{width:84px;height:76px;flex:none;overflow:visible}.weather,.fx,.paper,.nape,.e-happy,.e-sad,.m-happy,.m-sad,.blush,.tear{display:none}.happy .e-open,.sad .e-open,.happy .m-smile,.sad .m-smile{display:none}.happy .e-happy,.sad .e-sad,.happy .m-happy,.sad .m-sad,.happy .blush,.sad .tear,.happy .fx,.sad .weather{display:block}.search .face{display:none}.search .nape,.search .paper{display:block}.search .inner{opacity:0}.search .cat{transform:scale(.74);transform-origin:40px 72px}.cat,.head,.ground{transform-origin:40px 72px}.tail{animation:wag 2s ease-in-out infinite alternate;transform-origin:60px 60px}.el{animation:twitch 6s ease-in-out infinite;transform-origin:26px 24px}.e-open{animation:blink 4.8s infinite;transform-origin:40px 33px}.idle .cat{animation:breathe 3.4s ease-in-out infinite}.idle .head{animation:tilt 7s ease-in-out infinite;transform-origin:40px 54px}.search .head{animation:read 1.5s ease-in-out infinite;transform-origin:40px 56px}.search .scan{animation:scan 1.5s steps(4) infinite}.search .lens{animation:sweep 1.5s ease-in-out infinite alternate}.search .tail{animation-duration:.55s}.happy .cat{animation:cheer .55s ease-in-out 3}.happy .ground{animation:shadow .55s ease-in-out 3}.happy .tail{animation-duration:.35s}.happy .sp{animation:twinkle 1s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.happy .s2{animation-delay:.4s}.happy .h1{animation:float 1.3s ease-out infinite}.happy .h2{animation:float 1.3s ease-out .6s infinite}.sad .cat{transform:translateY(5px) scale(.94,.92)}.sad .head{transform:translateY(2px) rotate(-3deg);transform-origin:40px 54px}.sad .el{animation:none;transform:rotate(-18deg)}.sad .er{transform:rotate(18deg);transform-origin:54px 24px}.sad .tail{animation:none;transform:rotate(28deg)}.sad .tear{animation:drip 1.5s ease-in infinite}.sad .rd{animation:rain .9s linear infinite}.sad .r2{animation-delay:.3s}.sad .r3{animation-delay:.6s}@keyframes spin{to{transform:rotate(360deg)}}@keyframes wag{from{transform:rotate(-9deg)}to{transform:rotate(13deg)}}@keyframes twitch{0%,90%,100%{transform:rotate(0)}94%{transform:rotate(-9deg)}97%{transform:rotate(2deg)}}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,1.03)}}@keyframes tilt{0%,45%,100%{transform:rotate(0)}60%,85%{transform:rotate(4deg)}}@keyframes read{0%,100%{transform:rotate(-10deg) translateY(0)}50%{transform:rotate(10deg) translateY(1px)}}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(24px)}}@keyframes sweep{from{transform:translateX(0)}to{transform:translateX(46px)}}@keyframes cheer{0%,100%{transform:scale(1,1)}20%{transform:scale(1.07,.9)}50%{transform:translateY(-11px) scale(.96,1.07)}80%{transform:scale(1.05,.93)}}@keyframes shadow{50%{transform:scale(.8);opacity:.08}}@keyframes twinkle{0%,100%{transform:scale(.5);opacity:.3}50%{transform:scale(1.15);opacity:1}}@keyframes float{from{transform:translateY(8px);opacity:0}30%{opacity:1}to{transform:translateY(-9px);opacity:0}}@keyframes drip{from{transform:translateY(-2px);opacity:1}to{transform:translateY(13px);opacity:0}}@keyframes rain{from{transform:translateY(-3px);opacity:0}30%{opacity:1}to{transform:translateY(7px);opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}</style><section class="panel" aria-label="Page checkpoints"><header><svg class="mascot idle" viewBox="0 0 80 72" aria-hidden="true"><defs><radialGradient id="fur" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffc783"/><stop offset="1" stop-color="#f2a24f"/></radialGradient><radialGradient id="cream" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff6e6"/><stop offset="1" stop-color="#fbdcb4"/></radialGradient><radialGradient id="iris" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e8a02c"/></radialGradient></defs><g class="weather"><path d="M20 2 q-8 0 -8 6 q0 6 8 6 h40 q8 0 8 -6 q0 -6 -8 -6 q-3 -5 -9 -3 q-5 -4 -11 -1 q-6 -2 -9 4Z" fill="#cfd8e1"/><path class="rd r1" d="M18 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/><path class="rd r2" d="M40 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/><path class="rd r3" d="M62 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/></g><g class="paper"><rect x="8" y="1" width="64" height="35" rx="6" fill="#fff" stroke="#eadcc8"/><rect x="15" y="8" width="50" height="3" rx="1.5" fill="#e6d9c6"/><rect x="15" y="15" width="40" height="3" rx="1.5" fill="#e6d9c6"/><rect x="15" y="22" width="46" height="3" rx="1.5" fill="#e6d9c6"/><rect x="15" y="29" width="30" height="3" rx="1.5" fill="#e6d9c6"/><rect class="scan" x="11" y="5.5" width="58" height="8" rx="4" fill="#f2a24f" opacity=".28"/><g class="lens"><circle cx="14" cy="17" r="6" fill="rgba(255,255,255,.55)" stroke="#8a5320" stroke-width="2"/><path d="M18.5 21.5 L24 27" stroke="#8a5320" stroke-width="2.6" stroke-linecap="round"/></g></g><ellipse class="ground" cx="40" cy="70.5" rx="22" ry="2.6" fill="#7a4a1a" opacity=".13"/><g class="cat"><path class="tail" d="M60 60 C77 63 79 45 70 40" fill="none" stroke="url(#fur)" stroke-width="8" stroke-linecap="round"/><path class="tail" d="M60 60 C77 63 79 45 70 40" fill="none" stroke="#c9772c" stroke-width="8" stroke-dasharray="3 9" opacity=".45"/><ellipse cx="40" cy="58" rx="24" ry="14" fill="url(#fur)"/><ellipse cx="40" cy="63" rx="14" ry="8" fill="url(#cream)" opacity=".9"/><path d="M24 52 q-1 4 1 7 M56 52 q1 4 -1 7" stroke="#c9772c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="29" cy="69" rx="7.5" ry="3.8" fill="url(#cream)"/><ellipse cx="51" cy="69" rx="7.5" ry="3.8" fill="url(#cream)"/><path d="M27 68 v2.4 M31 68 v2.4 M49 68 v2.4 M53 68 v2.4" stroke="#e5bf94" stroke-width="1" stroke-linecap="round"/><g class="head"><g class="ear el"><path d="M16 28 Q10 11 14 3.5 Q25 6 35 14 Z" fill="url(#fur)"/><path class="inner" d="M18.5 22 Q15.5 12 16.5 8.5 Q23 10.5 29 15.5 Z" fill="#f6aab0"/></g><g class="ear er"><path d="M64 28 Q70 11 66 3.5 Q55 6 45 14 Z" fill="url(#fur)"/><path class="inner" d="M61.5 22 Q64.5 12 63.5 8.5 Q57 10.5 51 15.5 Z" fill="#f6aab0"/></g><ellipse cx="40" cy="34" rx="26" ry="22" fill="url(#fur)"/><path d="M16 38 L9 42.5 L17.5 44.5Z M64 38 L71 42.5 L62.5 44.5Z" fill="#f2a24f"/><path d="M34 13 v6 M40 12 v8 M46 13 v6" stroke="#c9772c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".85"/><path d="M15 31 h5 M16 36 h4 M65 31 h-5 M64 36 h-4" stroke="#c9772c" stroke-width="2" stroke-linecap="round" opacity=".6"/><g class="nape"><path d="M31 16 v12 M40 14 v15 M49 16 v12 M20 34 q20 13 40 0" stroke="#c9772c" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/></g><g class="face"><ellipse class="blush" cx="22.5" cy="41" rx="5.5" ry="3.2" fill="#f58f9b" opacity=".55"/><ellipse class="blush" cx="57.5" cy="41" rx="5.5" ry="3.2" fill="#f58f9b" opacity=".55"/><g class="e-open"><ellipse cx="30" cy="33" rx="4.4" ry="5.4" fill="url(#iris)"/><ellipse cx="50" cy="33" rx="4.4" ry="5.4" fill="url(#iris)"/><ellipse cx="30" cy="33" rx="1.8" ry="4.4" fill="#2a1d12"/><ellipse cx="50" cy="33" rx="1.8" ry="4.4" fill="#2a1d12"/><circle cx="28.6" cy="30.6" r="1.6" fill="#fff"/><circle cx="48.6" cy="30.6" r="1.6" fill="#fff"/><circle cx="31.6" cy="35.8" r=".7" fill="#fff"/><circle cx="51.6" cy="35.8" r=".7" fill="#fff"/></g><g class="e-happy"><path d="M25 35.5 q5 -8.5 10 0 M45 35.5 q5 -8.5 10 0" stroke="#2a1d12" stroke-width="2.8" stroke-linecap="round" fill="none"/></g><g class="e-sad"><ellipse cx="30" cy="34" rx="4.8" ry="5.8" fill="url(#iris)"/><ellipse cx="50" cy="34" rx="4.8" ry="5.8" fill="url(#iris)"/><circle cx="30" cy="34.5" r="3" fill="#2a1d12"/><circle cx="50" cy="34.5" r="3" fill="#2a1d12"/><circle cx="28.4" cy="32" r="2" fill="#fff"/><circle cx="48.4" cy="32" r="2" fill="#fff"/><circle cx="31.8" cy="36.6" r="1" fill="#fff"/><circle cx="51.8" cy="36.6" r="1" fill="#fff"/><path d="M24 27.5 L35 24.5 M56 27.5 L45 24.5" stroke="#c9772c" stroke-width="2.2" stroke-linecap="round"/></g><path d="M37.4 40 h5.2 q0 2.8 -2.6 3.8 q-2.6 -1 -2.6 -3.8Z" fill="#ee8795"/><path class="m-smile" d="M40 43.8 v1.8 M40 45.6 q-3.4 3.4 -6.2 .6 M40 45.6 q3.4 3.4 6.2 .6" stroke="#2a1d12" stroke-width="1.5" fill="none" stroke-linecap="round"/><g class="m-happy"><path d="M33 44.5 q7 12 14 0 Z" fill="#7a2f2f"/><ellipse cx="40" cy="51" rx="3.6" ry="2.4" fill="#ee7f8e"/></g><path class="m-sad" d="M34 50 q6 -6 12 0" stroke="#2a1d12" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M21 40.5 Q11 37 4 38.5 M21 43.5 Q11 44.5 5 48 M59 40.5 Q69 37 76 38.5 M59 43.5 Q69 44.5 75 48" stroke="#c9a27a" stroke-width="1" fill="none" stroke-linecap="round"/><path class="tear" d="M23.5 38 q-3.4 5.4 0 7.6 q3.4 -2.2 0 -7.6Z" fill="#8fd0f5"/></g></g></g><g class="fx"><path class="sp s1" d="M10 20 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6Z" fill="#ffd36b"/><path class="sp s2" d="M70 14 l1.3 3 3 1.3 -3 1.3 -1.3 3 -1.3 -3 -3 -1.3 3 -1.3Z" fill="#ffd36b"/><text class="h h1" x="60" y="20" font-size="11" fill="#ee6c7e">♥</text><text class="h h2" x="6" y="30" font-size="8" fill="#ee6c7e">♥</text></g></svg><div><h2>Checkpointer</h2><p class="caption">A little way back.</p></div><button class="icon close" title="Close" aria-label="Close checkpoints">✕</button></header><div class="actions"><button class="primary" id="pick">＋ Pick a point</button><button class="secondary" id="current">Mark here</button></div><div class="status" role="status" aria-live="polite"><span class="spin"></span><span class="msg"></span><button class="stop" id="stop">Stop</button></div><button class="meta" id="fold" aria-expanded="true" title="Collapse or expand the list"><span class="count"></span><svg class="chev" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="fold"><div class="list"></div></div><footer>Saved on this device · This page only</footer></section><div class="outline"></div>`;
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
    $('.count').textContent = marks.length + ' saved checkpoint' + (marks.length === 1 ? '' : 's');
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
      marks = result; live.set(captured.mark.id,captured.range); fold(false); render(); status('Saved. Keep going.'); cat('happy','Saved!',1800);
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
  function fold(collapsed) {
    $('.panel').classList.toggle('folded',collapsed); $('#fold').setAttribute('aria-expanded',String(!collapsed));
  }
  $('#fold').addEventListener('click',() => fold(!$('.panel').classList.contains('folded')));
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
