'use strict';
/* Applying Claude's suggested changes: change operations, auto-layout and the preview diff. */

/* ---------- suggestions / ops ---------- */
function applyOps(d, ops) {
  const idMap = {},
    m = id => idMap[id] || id;
  for (const op of ops || []) {
    try {
      if (op.op === 'add_node') {
        const n = Object.assign({ type: 'service', label: '', detail: '' }, clone(op.node || {}));
        const want = n.id;
        if (!n.id || d.nodes.some(x => x.id === n.id)) n.id = nextId('n', d.nodes);
        if (want) idMap[want] = n.id;
        if (!TYPES[n.type]) n.type = 'service';
        if (!n.label) n.label = TYPES[n.type].label;
        d.nodes.push(n);
      } else if (op.op === 'add_edge') {
        const e = Object.assign({ label: '', async: false, bidir: false }, clone(op.edge || {}));
        e.from = m(e.from);
        e.to = m(e.to);
        if (!d.nodes.some(n => n.id === e.from) || !d.nodes.some(n => n.id === e.to)) continue;
        if (!e.id || d.edges.some(x => x.id === e.id)) e.id = nextId('e', d.edges);
        d.edges.push(e);
      } else if (op.op === 'remove_node') {
        const id = m(op.id);
        d.nodes = d.nodes.filter(n => n.id !== id);
        d.edges = d.edges.filter(e => e.from !== id && e.to !== id);
      } else if (op.op === 'remove_edge') {
        const id = m(op.id);
        d.edges = d.edges.filter(e => e.id !== id);
      } else if (op.op === 'update_node') {
        const n = d.nodes.find(x => x.id === m(op.id));
        if (!n) continue;
        for (const k of ['label', 'type', 'kind', 'detail', 'x', 'y']) if (op[k] !== undefined) n[k] = op[k];
        if (!TYPES[n.type]) n.type = 'service';
      } else if (op.op === 'update_edge') {
        const e = d.edges.find(x => x.id === m(op.id));
        if (!e) continue;
        for (const k of ['label', 'async', 'bidir']) if (op[k] !== undefined) e[k] = op[k];
        if (op.from !== undefined) e.from = m(op.from);
        if (op.to !== undefined) e.to = m(op.to);
      }
    } catch (err) {
      console.warn('bad op', op, err);
    }
  }
  placeMissing(d);
  return d;
}
const hasPos = n => typeof n.x === 'number' && typeof n.y === 'number';
function placeMissing(d) {
  const missing = d.nodes.filter(n => !hasPos(n));
  if (!missing.length) return d;
  if (missing.length === d.nodes.length) return autoLayout(d);
  for (const n of missing) {
    const nbId = d.edges
      .map(e => (e.from === n.id ? e.to : e.to === n.id ? e.from : null))
      .find(id => id && hasPos(d.nodes.find(x => x.id === id) || {}));
    const nb = nbId && d.nodes.find(x => x.id === nbId);
    let bx, by;
    if (nb) {
      const isTarget = d.edges.some(e => e.from === nb.id && e.to === n.id);
      bx = nb.x + (isTarget ? 260 : -260);
      by = nb.y;
    } else {
      const placed = d.nodes.filter(hasPos);
      bx = Math.max(...placed.map(p => p.x)) + 270;
      by = Math.min(...placed.map(p => p.y));
    }
    let y = by,
      tries = 0;
    while (
      tries++ < 40 &&
      d.nodes.some(o => o !== n && hasPos(o) && Math.abs(o.x - bx) < 190 && Math.abs(o.y - y) < 80)
    )
      y += 92;
    n.x = bx;
    n.y = y;
  }
  return d;
}
function autoLayout(d) {
  const layer = {};
  d.nodes.forEach(n => (layer[n.id] = 0));
  for (let it = 0; it < d.nodes.length; it++) {
    let ch = false;
    for (const e of d.edges) {
      if (e.from in layer && e.to in layer && layer[e.to] < layer[e.from] + 1 && layer[e.from] + 1 < d.nodes.length) {
        layer[e.to] = layer[e.from] + 1;
        ch = true;
      }
    }
    if (!ch) break;
  }
  const cols = {};
  d.nodes.forEach(n => (cols[layer[n.id]] ||= []).push(n));
  for (const [L, arr] of Object.entries(cols))
    arr.forEach((n, i) => {
      n.x = 40 + L * 280;
      n.y = 40 + i * 104;
    });
  return d;
}
function mergeDiff(before, after) {
  const bN = Object.fromEntries(before.nodes.map(n => [n.id, n])),
    aN = Object.fromEntries(after.nodes.map(n => [n.id, n]));
  const bE = Object.fromEntries(before.edges.map(e => [e.id, e])),
    aE = Object.fromEntries(after.edges.map(e => [e.id, e]));
  const nodes = after.nodes
    .map(n => {
      const o = bN[n.id];
      if (!o) return { ...n, _st: 'added' };
      const ch =
        o.label !== n.label ||
        o.type !== n.type ||
        (o.kind || '') !== (n.kind || '') ||
        (o.detail || '') !== (n.detail || '');
      return { ...n, x: o.x, y: o.y, _st: ch ? 'changed' : '' };
    })
    .concat(before.nodes.filter(n => !aN[n.id]).map(n => ({ ...n, _st: 'removed' })));
  const edges = after.edges
    .map(e => {
      const o = bE[e.id];
      if (!o) return { ...e, _st: 'added' };
      const ch =
        o.label !== e.label || !!o.async !== !!e.async || !!o.bidir !== !!e.bidir || o.from !== e.from || o.to !== e.to;
      return { ...e, _st: ch ? 'changed' : '' };
    })
    .concat(before.edges.filter(e => !aE[e.id]).map(e => ({ ...e, _st: 'removed' })));
  return { nodes, edges };
}
const sugKey = sid => (review ? review.for_version : 0) + ':' + sid;
const findSug = sid => (review?.suggestions || []).find(s => s.id === sid);
function applySuggestion(sid, silent) {
  const s = findSug(sid);
  if (!s) return;
  checkpoint();
  const after = applyOps(clone({ nodes: state.nodes, edges: state.edges }), s.ops);
  state.nodes = after.nodes;
  state.edges = after.edges;
  sugState[sugKey(sid)] = 'applied';
  saveSugState();
  if (preview === sid) setPreview(null);
  changed();
  renderFeedback();
  if (!silent) toast('Applied: ' + s.title);
}
