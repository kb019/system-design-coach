'use strict';
/* The Coach tab: Claude's review, scorecard, comments and suggested changes. */

function targetName(id) {
  const n = getNode(id);
  if (n) return n.label || n.id;
  const e = getEdge(id);
  if (e) {
    return (getNode(e.from)?.label || '?') + ' → ' + (getNode(e.to)?.label || '?');
  }
  return id;
}
function annCard(a) {
  const s = SEV[a.severity] || SEV.suggestion;
  return `<div class="ann" data-target="${esc(a.target || '')}"><span class="sev sev-${esc(a.severity)}" title="${s.t}">${s.c}</span><div>${a.target ? `<div class="tgt">${esc(targetName(a.target))}</div>` : ''}<div class="atext">${inline(esc(a.text))}</div></div></div>`;
}
function renderFeedback() {
  const el = $('#p-feedback');
  if (!review) {
    el.innerHTML = `<div class="empty">No feedback yet.<br>Sketch your design, add your notes, then press <b>Request review</b>.<br>Stuck? <b>Hint</b> gives you one nudge.</div>`;
    return;
  }
  const modeName = { review: 'Review', hint: 'Hint', final: 'Final review' }[review.mode] || 'Review';
  const anns = [...(review.annotations || [])].sort(
    (a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity)
  );
  const sugs = review.suggestions || [];
  let h = `<div class="coachhead"><span class="av"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--signal)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v3.5a2 2 0 0 0 2 2H17.5V15"/></svg></span><div><b>${modeName}</b><span>Your coach, on version ${esc(review.for_version)}</span></div></div>`;
  h += `<div class="reply">${md(review.reply)}</div>`;
  if (review.next_step) h += `<div class="next"><b>Next:</b> ${inline(esc(review.next_step))}</div>`;
  if (review.scores?.length) {
    h +=
      `<h4>Scorecard</h4>` +
      review.scores
        .map(
          s =>
            `<div class="score"><span>${esc(s.dimension)}</span><span class="bar" title="${s.score} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= s.score ? 'f' : ''}"></i>`).join('')}</span>${s.note ? `<span class="note">${inline(esc(s.note))}</span>` : ''}</div>`
        )
        .join('');
  }
  if (anns.length) h += `<h4>Comments</h4>` + anns.map(annCard).join('');
  if (sugs.length) {
    h +=
      `<h4>Suggested changes</h4>` +
      sugs
        .map(s => {
          const stt = sugState[sugKey(s.id)];
          return `<div class="sug ${preview === s.id ? 'on' : ''} ${stt ? 'done' : ''}"><b>${esc(s.title)}</b>${s.why ? `<div class="why">${inline(esc(s.why))}</div>` : '<div style="height:8px"></div>'}
        <div class="acts">${
          stt
            ? `<span class="muted">${stt === 'applied' ? 'Applied' : 'Dismissed'}</span>${stt === 'dismissed' ? ` <button data-sa="restore" data-sid="${esc(s.id)}">Restore</button>` : ''}`
            : `<button data-sa="preview" data-sid="${esc(s.id)}">${preview === s.id ? 'Hide preview' : 'Preview'}</button><button class="primary" data-sa="apply" data-sid="${esc(s.id)}">Apply</button><button class="quiet" data-sa="dismiss" data-sid="${esc(s.id)}">Dismiss</button>`
        }</div></div>`;
        })
        .join('');
  }
  if (review.reference_diagram?.nodes?.length) {
    h += `<h4>${esc(review.reference_title || 'Reference solution')}</h4><button id="bRef">${showRef ? 'Back to my diagram' : 'Compare with the ' + esc((review.reference_title || 'reference solution').toLowerCase())}</button>`;
  }
  el.innerHTML = h;
  el.querySelectorAll('.ann').forEach(
    a =>
      (a.onclick = () => {
        if (a.dataset.target) focusTarget(a.dataset.target);
      })
  );
  el.querySelectorAll('[data-sa]').forEach(
    b =>
      (b.onclick = () => {
        const sid = b.dataset.sid,
          act = b.dataset.sa;
        if (act === 'preview') setPreview(preview === sid ? null : sid);
        else if (act === 'apply') applySuggestion(sid);
        else if (act === 'dismiss') {
          sugState[sugKey(sid)] = 'dismissed';
          saveSugState();
          if (preview === sid) setPreview(null);
          else renderFeedback();
        } else if (act === 'restore') {
          delete sugState[sugKey(sid)];
          saveSugState();
          renderFeedback();
        }
      })
  );
  if ($('#bRef')) $('#bRef').onclick = () => toggleRef(!showRef);
}
function onReview(isNew) {
  renderStages();
  preview = null;
  if (showRef) toggleRef(false);
  render();
  renderFeedback();
  renderInspector();
  if (!review) return;
  for (const s of review.suggestions || []) {
    if (s.auto_apply && !sugState[sugKey(s.id)]) applySuggestion(s.id, true);
  }
  if (isNew) {
    showTab('feedback');
    toast(
      review.mode === 'hint'
        ? 'Claude sent a hint'
        : review.mode === 'final'
          ? 'Your final review is ready'
          : "Claude's review is ready"
    );
  }
}
