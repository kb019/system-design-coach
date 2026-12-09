'use strict';
/* Drawing the board: tiles, connections, badges, redlines, the preview banner, and zoom and fit. */

/* ---------- render ---------- */
function annotationsByTarget() {
  const m = {};
  if (showRef) return m;
  const src = cloudTarget() ? cloudTarget().annotations : review?.annotations;
  for (const a of src || []) if (a.target) (m[a.target] ||= []).push(a);
  return m;
}
function badge(list, x, y) {
  if (!list || !list.length) return '';
  const worst = SEV_ORDER.find(s => list.some(a => a.severity === s)) || 'suggestion';
  const tip = list.map(a => (SEV[a.severity]?.t || '') + ': ' + a.text).join('\n\n');
  return `<g class="badge" transform="translate(${x},${y})"><title>${esc(tip)}</title><circle r="10" fill="${SEV_COLOR[worst]}"/><text y="4" ${worst === 'issue' ? '' : 'style="fill:#0E2238"'}>${list.length > 1 ? list.length : SEV[worst].c}</text></g>`;
}
/* A reviewer's red-pen ring: two slightly offset loops so it reads as hand drawn. */
function redline(w, h) {
  const cx = w / 2,
    cy = h / 2,
    rx = w / 2 + 14,
    ry = h / 2 + 14;
  return `<ellipse class="redline" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(-2.5 ${cx} ${cy})"/>
    <path class="redline" style="opacity:.55" d="M${cx - rx * 0.92},${cy - ry * 0.35} C${cx - rx * 0.7},${cy - ry * 1.12} ${cx + rx * 0.85},${cy - ry * 1.08} ${cx + rx * 1.02},${cy - ry * 0.1}"/>`;
}
function render() {
  world.setAttribute('transform', `translate(${view.tx},${view.ty}) scale(${view.k})`);
  const st = $('#stage').style;
  st.setProperty('--gs', 24 * view.k + 'px');
  st.setProperty('--gx', view.tx + 'px');
  st.setProperty('--gy', view.ty + 'px');
  let d = state,
    ro = false;
  if (showRef && review?.reference_diagram) {
    d = placeMissing(clone(review.reference_diagram));
    d.nodes ||= [];
    d.edges ||= [];
    ro = true;
  } else if (preview) {
    const s = findSug(preview);
    if (s) {
      d = mergeDiff(state, applyOps(clone({ nodes: state.nodes, edges: state.edges }), s.ops));
      ro = true;
    }
  } else if (cloudTarget()) {
    const map = cloudTarget().nodes || {};
    d = {
      edges: state.edges,
      nodes: state.nodes.map(n => {
        const c = map[n.id];
        return c
          ? { ...n, label: c.service || n.label, _sub: n.label, detail: c.detail || '', _pc: CLOUD_COLOR[cloudView] }
          : n;
      }),
    };
    ro = true;
  }
  svg.classList.toggle('ro', ro);
  $('#empty').style.display = d.nodes.length ? 'none' : 'flex';
  const byId = Object.fromEntries(d.nodes.map(n => [n.id, n]));
  const ann = annotationsByTarget();
  const pairs = new Set(d.edges.map(e => e.from + '>' + e.to));
  let eh = '';
  for (const e of d.edges) {
    const off = pairs.has(e.to + '>' + e.from) ? 9 : 0;
    const g = edgeGeom(e, byId, off);
    if (!g) continue;
    const stt = e._st || '',
      isSel = !ro && sel?.kind === 'edge' && sel.id === e.id;
    const mk = stt === 'added' ? 'ar-add' : stt === 'removed' ? 'ar-rem' : isSel ? 'ar-sel' : 'ar';
    const mx = (g.x1 + g.x2) / 2,
      my = (g.y1 + g.y2) / 2,
      path = curve(g);
    const lab = trunc(e.label, 40),
      lw = lab.length * 6 + 16;
    eh += `<g class="edge ${stt} ${isSel ? 'sel' : ''}" data-kind="edge" data-id="${esc(e.id)}">
      <path class="hit" d="${path}"/>
      <path class="line ${e.async ? 'async' : ''}" d="${path}" marker-end="url(#${mk})" ${e.bidir ? `marker-start="url(#${mk})"` : ''}/>
      ${lab ? `<rect class="lbg" x="${mx - lw / 2}" y="${my - 10}" width="${lw}" height="19" rx="9.5"/><text class="elbl" x="${mx}" y="${my + 4}">${esc(lab)}</text>` : ''}
      ${badge(ann[e.id], mx + (lab ? lw / 2 : 0) + 4, my - 17)}
    </g>`;
  }
  $('#edges').innerHTML = eh;
  let nh = '';
  for (const n of d.nodes) {
    const t = TYPES[n.type] || TYPES.service,
      s = size(n),
      stt = n._st || '';
    const isSel = !ro && sel?.kind === 'node' && sel.id === n.id;
    const list = ann[n.id];
    let body;
    if (n.type === 'note') {
      body =
        `<g class="tile"><path class="box" d="M0,0 H${s.w} V${s.h - 14} L${s.w - 14},${s.h} H0 Z"/><path d="M${s.w},${s.h - 14} L${s.w - 14},${s.h - 14} L${s.w - 14},${s.h} Z" fill="#E9D58E"/></g>` +
        s.lines.map((l, i) => `<text class="ntext" x="14" y="${26 + i * 18}">${esc(l)}</text>`).join('');
    } else {
      const ry = 7;
      const shape = t.cyl
        ? `<g class="tile"><path class="box" d="M0,${ry} A${s.w / 2},${ry} 0 0 1 ${s.w},${ry} V${s.h - ry + 4} A${s.w / 2},${ry} 0 0 1 0,${s.h - ry + 4} Z"/></g><path d="M1,${ry} A${s.w / 2 - 1},${ry} 0 0 0 ${s.w - 1},${ry}" fill="none" stroke="${t.color}" stroke-opacity=".55" stroke-width="1.3"/>`
        : `<g class="tile"><rect class="box" width="${s.w}" height="${s.h}" rx="10"/></g>`;
      const dy = t.cyl ? 5 : 0;
      body =
        shape +
        `<rect x="12" y="${s.h / 2 - 15 + dy}" width="30" height="30" rx="8" fill="${t.color}" fill-opacity=".16"/>` +
        `<g transform="translate(18,${s.h / 2 - 9 + dy}) scale(.75)" fill="none" stroke="${t.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.type] || ICONS.service}</g>` +
        `<text class="lbl" x="52" y="${s.h / 2 - 2 + dy}">${esc(trunc(n.label, 28))}</text>` +
        `<text class="sub" x="52" y="${s.h / 2 + 14 + dy}">${esc(trunc(n._sub || typeLabel(n), 34))}</text>` +
        (n._pc
          ? `<rect x="${t.cyl ? 14 : 10}" y="${t.cyl ? -1 : 0}" width="${s.w - (t.cyl ? 28 : 20)}" height="3" rx="1.5" fill="${n._pc}"/>`
          : '') +
        (n.detail
          ? `<text class="det" x="2" y="${s.h + (list && list.some(a => a.severity === 'issue') ? 31 : 17)}">${esc(trunc(n.detail.replace(/\s+/g, ' '), 46))}</text>`
          : '');
    }
    const ring = list && list.some(a => a.severity === 'issue') ? redline(s.w, s.h) : '';
    nh += `<g class="node ${n.type === 'note' ? 'note' : ''} ${stt} ${isSel ? 'sel' : ''}" data-kind="node" data-id="${esc(n.id)}" transform="translate(${n.x},${n.y})">
      <title>${esc((n.label || '') + (n.detail ? '\n' + n.detail : ''))}</title>${ring}${body}
      ${ro ? '' : `<circle class="handle" data-handle="1" cx="${s.w}" cy="${s.h / 2}" r="6.5"/>`}
      ${badge(list, s.w - 2, 0)}
    </g>`;
  }
  $('#nodes').innerHTML = nh;
  renderBanner();
}
function renderBanner() {
  const b = $('#banner');
  if (showRef) {
    b.innerHTML = `<span>${esc(review?.reference_title || 'Reference solution')}, read-only</span><button id="bnBack">Back to my diagram</button>`;
    b.style.display = 'flex';
    $('#bnBack').onclick = () => toggleRef(false);
  } else if (preview) {
    const s = findSug(preview);
    b.innerHTML = `<span>Previewing <b>${esc(s?.title)}</b>: <span class="k-add">green is added</span>, <span class="k-rem">red is removed</span></span><button class="primary" id="bnApply">Apply</button><button id="bnCancel">Cancel</button>`;
    b.style.display = 'flex';
    $('#bnApply').onclick = () => applySuggestion(preview);
    $('#bnCancel').onclick = () => setPreview(null);
  } else b.style.display = 'none';
}
function setPreview(sid) {
  preview = sid;
  if (sid) {
    showRef = false;
    sel = null;
  }
  render();
  renderFeedback();
}
function toggleRef(on) {
  if (on) {
    savedView = { ...view };
    showRef = true;
    preview = null;
    sel = null;
    render();
    fit();
  } else {
    showRef = false;
    if (savedView) view = savedView;
    render();
  }
  renderFeedback();
}
function fit() {
  const d = showRef && review?.reference_diagram ? placeMissing(clone(review.reference_diagram)) : state;
  if (!d.nodes.length) {
    view = { tx: 60, ty: 40, k: 1 };
    render();
    return;
  }
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const n of d.nodes) {
    const s = size(n);
    x0 = Math.min(x0, n.x);
    y0 = Math.min(y0, n.y);
    x1 = Math.max(x1, n.x + s.w);
    y1 = Math.max(y1, n.y + s.h + 20);
  }
  const r = svg.getBoundingClientRect(),
    pad = 60;
  const k = Math.max(
    0.3,
    Math.min(1.3, Math.min((r.width - 2 * pad) / (x1 - x0 || 1), (r.height - 2 * pad) / (y1 - y0 || 1)))
  );
  view = { k, tx: (r.width - (x1 - x0) * k) / 2 - x0 * k, ty: (r.height - (y1 - y0) * k) / 2 - y0 * k };
  render();
}
function zoomBy(f) {
  const r = svg.getBoundingClientRect();
  const sx = r.width / 2,
    sy = r.height / 2;
  const k = Math.min(2.5, Math.max(0.25, view.k * f));
  view.tx = sx - ((sx - view.tx) * k) / view.k;
  view.ty = sy - ((sy - view.ty) * k) / view.k;
  view.k = k;
  render();
}
function focusTarget(id) {
  if (showRef) toggleRef(false);
  if (preview) setPreview(null);
  const n = getNode(id),
    e = getEdge(id);
  let c = null;
  if (n) {
    c = center(n);
    select('node', id, true);
  } else if (e) {
    const a = getNode(e.from),
      b = getNode(e.to);
    if (a && b) {
      const ca = center(a),
        cb = center(b);
      c = { x: (ca.x + cb.x) / 2, y: (ca.y + cb.y) / 2 };
    }
    select('edge', id, true);
  }
  if (!c) return toast('That item is no longer on the board');
  const r = svg.getBoundingClientRect();
  view.tx = r.width / 2 - c.x * view.k;
  view.ty = r.height / 2 - c.y * view.k;
  render();
}
