'use strict';
/* Selecting things, the Selected tab, adding and deleting, and renaming in place. */

/* ---------- selection & inspector ---------- */
function select(kind, id, keepTab) {
  sel = kind ? { kind, id } : null;
  render();
  renderInspector();
  if (sel && !keepTab && currentTab() !== 'feedback') showTab('inspect');
}
function renderInspector() {
  const box = $('#p-inspect');
  const obj = sel && (sel.kind === 'node' ? getNode(sel.id) : getEdge(sel.id));
  if (!obj) {
    box.innerHTML = `<p class="lede">Select a component or connection to edit it.</p>
      <ul class="tips">
      <li><b>Add</b> a component by dragging it up from the dock, or double-click the board.</li>
      <li><b>Connect</b> two by dragging from the yellow dot on a component's right edge.</li>
      <li><b>Rename</b> with a double-click or <span class="kbd">Enter</span>. <span class="kbd">Delete</span> removes.</li>
      <li><b>Move around</b> by dragging empty space; scroll to zoom. <span class="kbd">Ctrl/⌘ Z</span> undoes.</li>
      <li><b>Details</b> like replicas, shard key or TTL go in the Details box. Claude reads them.</li></ul>`;
    return;
  }
  const anns = (review?.annotations || []).filter(a => a.target === obj.id);
  const annHtml = anns.length ? `<h4>Claude's comments</h4>` + anns.map(annCard).join('') : '';
  if (sel.kind === 'node') {
    const t = TYPES[obj.type] || TYPES.service;
    box.innerHTML = `<div style="display:flex;gap:12px;align-items:center;margin-bottom:4px"><span class="pchip" style="width:36px;height:36px;border-radius:9px;background:${t.color}22">${icon(obj.type, 20, t.color)}</span><div><h3 style="margin:0">${esc(obj.label || 'Component')}</h3><span class="muted" style="font-size:12.5px">${esc(typeLabel(obj))}</span></div></div>
      <label>Label</label><textarea id="iLabel" rows="${obj.type === 'note' ? 5 : 1}">${esc(obj.label)}</textarea>
      ${
        obj.type === 'note'
          ? ''
          : `<label>Type</label><select id="iType">${Object.entries(TYPES)
              .filter(([k]) => k !== 'note')
              .map(([k, tt]) => `<option value="${k}" ${k === obj.type ? 'selected' : ''}>${tt.label}</option>`)
              .join('')}</select>
      ${
        obj.type === 'custom'
          ? `<label>Kind <span class="muted">(what it is)</span></label><input id="iKind" value="${esc(obj.kind || '')}" placeholder="e.g. Vector database, Payment provider, Feature store">`
          : ''
      }
      <label>Details <span class="muted">(replicas, shard key, TTL, technology)</span></label><textarea id="iDetail" rows="4" placeholder="e.g. Postgres, 1 primary and 2 read replicas, sharded by user_id">${esc(obj.detail || '')}</textarea>`
      }
      <div style="margin-top:16px"><button class="danger" id="iDel">Delete component</button></div>${annHtml}`;
  } else {
    const a = getNode(obj.from),
      b = getNode(obj.to);
    box.innerHTML = `<h3>${esc(a?.label)} to ${esc(b?.label)}</h3><span class="muted" style="font-size:12.5px">Connection</span>
      <label>Label <span class="muted">(protocol, or what flows)</span></label><input id="iLabel" value="${esc(obj.label || '')}" placeholder="e.g. HTTPS, gRPC, writes, publish event">
      <label style="font-weight:400;display:flex;gap:9px;align-items:center"><input type="checkbox" id="iAsync" style="width:auto;accent-color:var(--signal)" ${obj.async ? 'checked' : ''}> Asynchronous (drawn dashed)</label>
      <label style="font-weight:400;display:flex;gap:9px;align-items:center;margin-top:4px"><input type="checkbox" id="iBidir" style="width:auto;accent-color:var(--signal)" ${obj.bidir ? 'checked' : ''}> Goes both ways</label>
      <div style="margin-top:16px;display:flex;gap:8px"><button id="iRev">Reverse direction</button><button class="danger" id="iDel">Delete connection</button></div>${annHtml}`;
  }
  let cp = false;
  const once = () => {
    if (!cp) {
      checkpoint();
      cp = true;
    }
  };
  const bind = (id, fn, ev = 'input') => {
    const el = $('#' + id);
    if (!el) return;
    el.addEventListener('focus', once);
    el.addEventListener(ev, () => {
      once();
      fn(el);
      render();
      scheduleSave();
    });
  };
  bind('iLabel', el => (obj.label = el.value));
  bind('iDetail', el => (obj.detail = el.value));
  bind('iKind', el => (obj.kind = el.value));
  bind(
    'iType',
    el => {
      obj.type = el.value;
      renderInspector(); // show or hide the Kind field
    },
    'change'
  );
  bind('iAsync', el => (obj.async = el.checked), 'change');
  bind('iBidir', el => (obj.bidir = el.checked), 'change');
  $('#iDel').onclick = deleteSelected;
  if ($('#iRev'))
    $('#iRev').onclick = () => {
      checkpoint();
      [obj.from, obj.to] = [obj.to, obj.from];
      changed();
    };
  box.querySelectorAll('.ann').forEach(
    el =>
      (el.onclick = () => {
        if (el.dataset.target) focusTarget(el.dataset.target);
      })
  );
}
function deleteSelected() {
  if (!sel) return;
  checkpoint();
  if (sel.kind === 'node') {
    state.nodes = state.nodes.filter(n => n.id !== sel.id);
    state.edges = state.edges.filter(e => e.from !== sel.id && e.to !== sel.id);
  } else state.edges = state.edges.filter(e => e.id !== sel.id);
  sel = null;
  changed();
}
function addNode(type, x, y, edit = true) {
  checkpoint();
  const n = {
    id: nextId('n', state.nodes),
    type,
    label: type === 'note' ? '' : TYPES[type].label,
    detail: '',
    x: Math.round(x),
    y: Math.round(y),
  };
  state.nodes.push(n);
  sel = { kind: 'node', id: n.id };
  changed();
  if (type === 'custom') showTab('inspect'); // its Kind field lives in the Selected tab
  if (edit) requestAnimationFrame(() => inlineEdit('node', n.id));
  return n;
}

/* ---------- inline editing ---------- */
let inlineCtx = null;
function inlineEdit(kind, id) {
  if (showRef || preview) return;
  const g = world.querySelector(`[data-kind="${kind}"][data-id="${CSS.escape(id)}"]`);
  if (!g) return;
  const obj = kind === 'node' ? getNode(id) : getEdge(id);
  const target = kind === 'edge' ? g.querySelector('.elbl') || g.querySelector('.line') : g.querySelector('.box');
  const r = target.getBoundingClientRect(),
    st = $('#stage').getBoundingClientRect();
  const ta = $('#inline'),
    w = Math.max(180, Math.min(300, r.width));
  ta.style.width = w + 'px';
  ta.rows = obj.type === 'note' ? 4 : 1;
  ta.style.left = r.left - st.left + r.width / 2 - w / 2 + 'px';
  ta.style.top = r.top - st.top + r.height / 2 - (obj.type === 'note' ? 40 : 17) + 'px';
  ta.value = obj.label || '';
  ta.placeholder = kind === 'edge' ? 'Label: HTTPS, writes, events…' : obj.type === 'note' ? 'Write a note…' : 'Name';
  ta.style.display = 'block';
  ta.focus();
  ta.select();
  inlineCtx = { kind, id, before: snapshot(), orig: obj.label || '' };
}
function commitInline(cancel) {
  if (!inlineCtx) return;
  const ta = $('#inline');
  const c = inlineCtx;
  inlineCtx = null;
  ta.style.display = 'none';
  const obj = c.kind === 'node' ? getNode(c.id) : getEdge(c.id);
  if (!obj) return;
  const v = ta.value.replace(/\s+$/, '');
  if (cancel || v === c.orig) return;
  undoStack.push(c.before);
  redoStack = [];
  obj.label = v;
  changed();
}
$('#inline').addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    commitInline(false);
  } else if (ev.key === 'Escape') {
    ev.preventDefault();
    commitInline(true);
  }
  ev.stopPropagation();
});
$('#inline').addEventListener('blur', () => commitInline(false));
