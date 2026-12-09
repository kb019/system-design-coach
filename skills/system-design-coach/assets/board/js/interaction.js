'use strict';
/* Pointer, wheel and keyboard input on the board. */

/* ---------- pointer interaction ---------- */
svg.addEventListener('pointerdown', ev => {
  if (inlineCtx) commitInline(false);
  const p = toWorld(ev),
    ro = showRef || !!preview;
  const handle = ev.target.closest('[data-handle]');
  const g = ev.target.closest('[data-kind]');
  if (ev.button === 0 && !ro && handle && g) {
    drag = { mode: 'connect', from: g.dataset.id, x: p.x, y: p.y };
    svg.setPointerCapture(ev.pointerId);
    drawTemp();
    return;
  }
  if (ev.button === 0 && !ro && g && g.dataset.kind === 'node') {
    const n = getNode(g.dataset.id);
    if (!n) return;
    if (!(sel?.kind === 'node' && sel.id === n.id)) select('node', n.id);
    drag = { mode: 'move', id: n.id, dx: p.x - n.x, dy: p.y - n.y, before: snapshot(), moved: false };
    svg.setPointerCapture(ev.pointerId);
    return;
  }
  if (ev.button === 0 && !ro && g && g.dataset.kind === 'edge') {
    select('edge', g.dataset.id);
    return;
  }
  if (!ro && !g && sel) select(null);
  drag = { mode: 'pan', sx: ev.clientX, sy: ev.clientY, tx: view.tx, ty: view.ty };
  svg.setPointerCapture(ev.pointerId);
});
svg.addEventListener('pointermove', ev => {
  if (!drag) return;
  if (drag.mode === 'pan') {
    view.tx = drag.tx + ev.clientX - drag.sx;
    view.ty = drag.ty + ev.clientY - drag.sy;
    world.setAttribute('transform', `translate(${view.tx},${view.ty}) scale(${view.k})`);
    const st = $('#stage').style;
    st.setProperty('--gx', view.tx + 'px');
    st.setProperty('--gy', view.ty + 'px');
  } else if (drag.mode === 'move') {
    const p = toWorld(ev),
      n = getNode(drag.id);
    if (!n) return;
    const nx = Math.round((p.x - drag.dx) / 6) * 6,
      ny = Math.round((p.y - drag.dy) / 6) * 6;
    if (nx !== n.x || ny !== n.y) {
      n.x = nx;
      n.y = ny;
      drag.moved = true;
      render();
    }
  } else if (drag.mode === 'connect') {
    const p = toWorld(ev);
    drag.x = p.x;
    drag.y = p.y;
    drawTemp();
  }
});
svg.addEventListener('pointerup', ev => {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.mode === 'move' && d.moved) {
    undoStack.push(d.before);
    redoStack = [];
    scheduleSave();
  }
  if (d.mode === 'connect') {
    $('#temp').innerHTML = '';
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    const tg = el && el.closest && el.closest('[data-kind="node"]');
    if (tg && tg.dataset.id !== d.from) {
      const to = tg.dataset.id;
      const dup = state.edges.find(e => e.from === d.from && e.to === to);
      if (dup) {
        select('edge', dup.id);
        return;
      }
      checkpoint();
      const e = { id: nextId('e', state.edges), from: d.from, to, label: '', async: false, bidir: false };
      state.edges.push(e);
      sel = { kind: 'edge', id: e.id };
      changed();
      showTab('inspect');
      requestAnimationFrame(() => inlineEdit('edge', e.id));
    }
  }
});
svg.addEventListener('dblclick', ev => {
  if (showRef || preview) return;
  const g = ev.target.closest('[data-kind]');
  if (g) {
    inlineEdit(g.dataset.kind, g.dataset.id);
    return;
  }
  const p = toWorld(ev);
  addNode('service', p.x - 78, p.y - 30);
});
svg.addEventListener(
  'wheel',
  ev => {
    ev.preventDefault();
    const r = svg.getBoundingClientRect(),
      sx = ev.clientX - r.left,
      sy = ev.clientY - r.top;
    const k = Math.min(2.5, Math.max(0.25, view.k * Math.exp(-ev.deltaY * 0.0015)));
    view.tx = sx - ((sx - view.tx) * k) / view.k;
    view.ty = sy - ((sy - view.ty) * k) / view.k;
    view.k = k;
    render();
  },
  { passive: false }
);
function drawTemp() {
  const a = getNode(drag.from);
  if (!a) return;
  const c = center(a);
  const x1 = a.x + c.s.w,
    y1 = c.y,
    cx = (drag.x - x1) * 0.5;
  $('#temp').innerHTML =
    `<path d="M${x1},${y1} C${x1 + Math.abs(cx)},${y1} ${drag.x - cx},${drag.y} ${drag.x},${drag.y}"/>`;
}
document.addEventListener('keydown', ev => {
  const t = ev.target.tagName,
    typing = t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT';
  const mod = ev.metaKey || ev.ctrlKey;
  if (mod && ev.key.toLowerCase() === 'z' && !typing) {
    ev.preventDefault();
    ev.shiftKey ? redo() : undo();
  } else if (mod && ev.key.toLowerCase() === 'y' && !typing) {
    ev.preventDefault();
    redo();
  } else if (ev.key === 'Escape' && !typing) {
    if (showRef) toggleRef(false);
    else if (preview) setPreview(null);
    else if (cloudView) setCloud(null);
    else if (sel) select(null);
  } else if ((ev.key === 'Delete' || ev.key === 'Backspace') && !typing && sel && !preview && !showRef) {
    ev.preventDefault();
    deleteSelected();
  } else if (ev.key === 'Enter' && !typing && sel) {
    ev.preventDefault();
    inlineEdit(sel.kind, sel.id);
  }
});
