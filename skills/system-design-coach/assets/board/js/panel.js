'use strict';
/* Coach panel tabs, the Notes tab, the Brief tab, the timer and the interview-stage checklist. */

/* ---------- tabs, notes, problem ---------- */
const currentTab = () => document.querySelector('.tab.on')?.dataset.tab;
function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + name));
  if (name === 'feedback') {
    $('#fbpip').classList.remove('show');
    scrollToLatest();
  }
}
document.querySelectorAll('.tab').forEach(t => (t.onclick = () => showTab(t.dataset.tab)));
document.querySelectorAll('[data-note]').forEach(ta => {
  let cp = false;
  ta.addEventListener('focus', () => {
    cp = false;
  });
  ta.addEventListener('input', () => {
    if (!cp) {
      checkpoint();
      cp = true;
    }
    state.notes[ta.dataset.note] = ta.value;
    scheduleSave();
    renderStages();
  });
});
function syncNotes() {
  document.querySelectorAll('[data-note]').forEach(ta => (ta.value = state.notes[ta.dataset.note] || ''));
}
function list(title, arr) {
  return arr && arr.length ? `<h4>${title}</h4><ul>${arr.map(x => `<li>${inline(esc(x))}</li>`).join('')}</ul>` : '';
}
function renderProblem() {
  const el = $('#p-problem');
  if (!problem) {
    el.innerHTML = `<div class="empty">No problem yet.<br>Tell Claude in the terminal which system you'd like to design.</div>`;
    $('#ptitle').textContent = 'No problem yet';
    return;
  }
  $('#ptitle').textContent = problem.title || '';
  document.title = (problem.title || 'System design') + ' · Coach';
  el.innerHTML = `<h3>${esc(problem.title)}</h3>
    <div class="meta">${problem.level ? `<span class="chip">${esc(problem.level)} level</span>` : ''}${problem.mode ? `<span class="chip">${esc(problem.mode)} mode</span>` : ''}${problem.timebox_minutes ? `<span class="chip">${problem.timebox_minutes} minutes</span>` : ''}</div>
    ${problem.prompt ? `<div class="reply" style="margin-top:12px">${md(problem.prompt)}</div>` : ''}
    ${list('What it must do', problem.functional)}${list('How well it must do it', problem.non_functional)}
    ${list('Scale', problem.scale)}${list('Out of scope', problem.out_of_scope)}
    ${problem.mode === 'interview' ? '<p class="muted" style="margin-top:16px">Interview mode: ask clarifying questions in the message box or the terminal. The answers appear here.</p>' : ''}
    ${problem.mode === 'repo' ? '' : '<h4>Interview stages</h4><ul class="stages" id="stages"></ul>'}`;
  renderStages();
}
function tickTimer() {
  const el = $('#timer');
  if (!problem?.started_at) {
    el.textContent = '—';
    return;
  }
  const s = Math.max(0, Math.floor((Date.now() - Date.parse(problem.started_at)) / 1000));
  if (isNaN(s)) {
    el.textContent = '—';
    return;
  }
  const mm = String(Math.floor(s / 60)).padStart(2, '0'),
    ss = String(s % 60).padStart(2, '0');
  el.textContent = `${mm}:${ss}` + (problem.timebox_minutes ? ` of ${problem.timebox_minutes}m` : '');
  el.style.color = problem.timebox_minutes && s > problem.timebox_minutes * 60 ? 'var(--red)' : '';
}
setInterval(tickTimer, 1000);

function renderStages() {
  const el = document.getElementById('stages');
  if (!el) return;
  const n = state.notes,
    real = state.nodes.filter(x => x.type !== 'note');
  const items = [
    ['Requirements and scope', !!n.requirements?.trim()],
    ['Capacity estimates', !!n.estimates?.trim()],
    ['API and data model', !!(n.api?.trim() || n.datamodel?.trim())],
    ['High-level diagram', real.length >= 3 && state.edges.length >= 2],
    ['Deep dive with your coach', !!review && review.mode !== 'hint'],
  ];
  el.innerHTML = items.map(([t, d]) => `<li class="${d ? 'done' : ''}"><i>${d ? '✓' : ''}</i>${t}</li>`).join('');
}
