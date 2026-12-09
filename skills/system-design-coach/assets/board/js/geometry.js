'use strict';
/* Sizes and positions of components, connection curves, and screen-to-board coordinates. */

/* ---------- geometry ---------- */
function wrapLines(text, max) {
  const out = [];
  for (const para of String(text || '').split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/)) {
      if (!w) continue;
      if ((line + ' ' + w).trim().length > max && line) {
        out.push(line);
        line = w;
      } else line = (line + ' ' + w).trim();
    }
    out.push(line);
  }
  return out.length ? out : [''];
}
function size(n) {
  if (n.type === 'note') {
    const lines = wrapLines(n.label, 28);
    return { w: 220, h: Math.max(48, 22 + lines.length * 18), lines };
  }
  const len = Math.max(String(n.label || '').length, (TYPES[n.type]?.label || '').length * 0.8);
  return { w: Math.min(270, Math.max(156, len * 7.4 + 66)), h: 60 };
}
function center(n) {
  const s = size(n);
  return { x: n.x + s.w / 2, y: n.y + s.h / 2, s };
}
/* Connections leave and enter on the side facing the other component, so curves read like a flow chart. */
function edgeGeom(e, byId, offset) {
  const a = byId[e.from],
    b = byId[e.to];
  if (!a || !b) return null;
  const ca = center(a),
    cb = center(b),
    dx = cb.x - ca.x,
    dy = cb.y - ca.y;
  const off = offset * (String(e.from) < String(e.to) ? 1 : -1);
  const horiz = Math.abs(dx) >= Math.abs(dy) * 0.9;
  if (horiz) {
    const s = Math.sign(dx) || 1;
    return { horiz, x1: ca.x + s * (ca.s.w / 2 + 1), y1: ca.y + off, x2: cb.x - s * (cb.s.w / 2 + 3), y2: cb.y + off };
  }
  const s = Math.sign(dy) || 1;
  return { horiz, x1: ca.x + off, y1: ca.y + s * (ca.s.h / 2 + 1), x2: cb.x + off, y2: cb.y - s * (cb.s.h / 2 + 3) };
}
function curve(g) {
  if (g.horiz) {
    const c = (g.x2 - g.x1) * 0.5;
    return `M${g.x1},${g.y1} C${g.x1 + c},${g.y1} ${g.x2 - c},${g.y2} ${g.x2},${g.y2}`;
  }
  const c = (g.y2 - g.y1) * 0.5;
  return `M${g.x1},${g.y1} C${g.x1},${g.y1 + c} ${g.x2},${g.y2 - c} ${g.x2},${g.y2}`;
}
function toWorld(ev) {
  const r = svg.getBoundingClientRect();
  return { x: (ev.clientX - r.left - view.tx) / view.k, y: (ev.clientY - r.top - view.ty) / view.k };
}
