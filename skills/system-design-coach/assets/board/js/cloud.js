'use strict';
/* The cloud view: the cloud switch above the board and the Cloud tab. */

/* ---------- cloud view ---------- */
function setCloud(k) {
  cloudView = k;
  if (showRef) toggleRef(false);
  preview = null;
  sel = null;
  renderCloudbar();
  render();
  renderCloud();
  renderInspector();
  if (k) showTab('cloud');
}
function renderCloudbar() {
  const bar = $('#cloudbar'),
    tab = document.querySelector('.tab[data-tab="cloud"]');
  const keys = cloud?.targets
    ? CLOUD_ORDER.filter(k => cloud.targets[k]).concat(Object.keys(cloud.targets).filter(k => !CLOUD_ORDER.includes(k)))
    : [];
  tab.hidden = !keys.length;
  if (!keys.length) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'flex';
  bar.innerHTML =
    `<button data-cv="" class="${cloudView ? '' : 'on'}" role="tab">Design</button>` +
    keys
      .map(
        k =>
          `<button data-cv="${esc(k)}" class="${cloudView === k ? 'on' : ''}" style="--pc:${CLOUD_COLOR[k] || 'var(--signal)'}" role="tab"><i></i>${esc(cloud.targets[k].name || k)}</button>`
      )
      .join('');
  bar.querySelectorAll('[data-cv]').forEach(b => (b.onclick = () => setCloud(b.dataset.cv || null)));
}
function renderCloud() {
  const el = $('#p-cloud');
  if (!cloud?.targets) {
    el.innerHTML = `<div class="empty">No cloud plan yet.<br>Ask Claude in the terminal to map this design to AWS, Google Cloud or Azure.</div>`;
    return;
  }
  const keys = CLOUD_ORDER.filter(k => cloud.targets[k]).concat(
    Object.keys(cloud.targets).filter(k => !CLOUD_ORDER.includes(k))
  );
  const max = Math.max(1, ...keys.map(k => cloud.targets[k].monthly_usd || 0));
  let h = `<h3>Your design on the cloud</h3><p class="lede">${esc(cloud.summary || 'Rough monthly estimates. Nothing is deployed until you say so in the terminal.')}</p>`;
  h +=
    `<div style="margin:10px 0 4px">` +
    keys
      .map(k => {
        const t = cloud.targets[k];
        return `<div class="cmp ${cloudView === k ? 'on' : ''}" data-cv="${esc(k)}" style="--pc:${CLOUD_COLOR[k] || 'var(--signal)'}"><span>${esc(t.name || k)}</span><span class="cb" style="width:${Math.round((100 * (t.monthly_usd || 0)) / max)}%"></span><b>${esc(t.monthly_estimate || '')}</b></div>`;
      })
      .join('') +
    `</div>`;
  const t = cloudTarget();
  if (!t) {
    h += `<p class="muted" style="margin-top:14px">Pick a cloud above the board, or here, to see which service each component becomes.</p>`;
  } else {
    h += `<h4>${esc(t.name)}</h4><div class="total">${esc(t.monthly_estimate || '')}<span class="muted" style="font-size:14px;font-weight:400"> a month, roughly</span></div>`;
    if (t.notes) h += `<div class="reply" style="margin-top:6px">${md(t.notes)}</div>`;
    if (t.annotations?.length)
      h +=
        `<h4>Claude's notes</h4>` +
        [...t.annotations]
          .sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity))
          .map(annCard)
          .join('');
    const rows = state.nodes.filter(n => t.nodes?.[n.id]);
    if (rows.length)
      h +=
        `<h4>Services</h4>` +
        rows
          .map(n => {
            const c = t.nodes[n.id];
            return `<div class="maprow"><div><div>${esc(c.service)}</div><div class="from">${esc(n.label)}${c.detail ? ': ' + esc(c.detail) : ''}</div></div><span class="cost">${esc(c.cost || '')}</span></div>`;
          })
          .join('');
    if (t.files?.length)
      h += `<h4>Starter code</h4><div class="files">${t.files.map(f => `<code>${esc(f)}</code>`).join('')}</div>`;
  }
  el.innerHTML = h;
  el.querySelectorAll('[data-cv]').forEach(r => (r.onclick = () => setCloud(r.dataset.cv)));
  el.querySelectorAll('.ann').forEach(
    a =>
      (a.onclick = () => {
        if (a.dataset.target) {
          const n = getNode(a.dataset.target);
          if (n) {
            const c = center(n),
              r = svg.getBoundingClientRect();
            view.tx = r.width / 2 - c.x * view.k;
            view.ty = r.height / 2 - c.y * view.k;
            render();
          }
        }
      })
  );
}
