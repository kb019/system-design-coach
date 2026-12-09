'use strict';
/* The component dock: drag or click to add a component. */

/* ---------- palette ---------- */
(function buildPalette() {
  const groups = {};
  for (const [k, t] of Object.entries(TYPES)) (groups[t.group] ||= []).push([k, t]);
  let h = '';
  for (const [g, items] of Object.entries(groups)) {
    h +=
      (h ? '<span class="dsep" aria-hidden="true"></span>' : '') +
      items
        .map(
          ([k, t]) =>
            `<div class="pitem" tabindex="0" draggable="true" data-type="${k}" data-label="${t.label}" aria-label="Add ${t.label}"><span class="pchip" style="background:${t.color}26">${icon(k, 19, t.color)}</span></div>`
        )
        .join('');
  }
  $('#palette').innerHTML = h;
  $('#palette')
    .querySelectorAll('.pitem')
    .forEach(el => {
      el.addEventListener('dragstart', ev => {
        ev.dataTransfer.setData('text/plain', el.dataset.type);
        ev.dataTransfer.effectAllowed = 'copy';
      });
      const addHere = () => {
        if (showRef) toggleRef(false);
        if (preview) setPreview(null);
        const r = svg.getBoundingClientRect();
        const cx = (r.width / 2 - view.tx) / view.k,
          cy = (r.height / 2 - view.ty) / view.k;
        let x = cx - 78,
          y = cy - 30,
          i = 0;
        while (i++ < 30 && state.nodes.some(n => Math.abs(n.x - x) < 60 && Math.abs(n.y - y) < 40)) {
          x += 24;
          y += 24;
        }
        addNode(el.dataset.type, x, y);
      };
      el.addEventListener('click', addHere);
      el.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          addHere();
        }
      });
    });
  const st = $('#stage');
  st.addEventListener('dragover', ev => {
    ev.preventDefault();
    ev.dataTransfer.dropEffect = 'copy';
  });
  st.addEventListener('drop', ev => {
    ev.preventDefault();
    const type = ev.dataTransfer.getData('text/plain');
    if (!TYPES[type]) return;
    if (showRef) toggleRef(false);
    if (preview) setPreview(null);
    const p = toWorld(ev);
    addNode(type, p.x - 78, p.y - 30);
  });
})();
