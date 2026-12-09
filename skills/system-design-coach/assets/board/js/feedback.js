'use strict';
/* The Coach tab: the conversation so far, with Claude's latest review live (redlines, Preview, Apply). */

const MODE_NAME = { review: 'Review', hint: 'Hint', final: 'Full review' };
const ASKED = { review: 'Requested a review', hint: 'Asked for a hint', final: 'Asked for a full review' };
const COACH_MARK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--signal)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v3.5a2 2 0 0 0 2 2H17.5V15"/></svg>`;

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
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* The body of one review. Only the live one gets Preview, Apply and the reference solution:
   an earlier review's suggestions point at an older version of the diagram. */
function reviewBody(r, live) {
  const anns = [...(r.annotations || [])].sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity));
  const sugs = r.suggestions || [];
  let h = `<div class="reply">${md(r.reply)}</div>`;
  if (r.next_step) h += `<div class="next"><b>Next:</b> ${inline(esc(r.next_step))}</div>`;
  if (r.scores?.length) {
    h +=
      `<h4>Scorecard</h4>` +
      r.scores
        .map(
          s =>
            `<div class="score"><span>${esc(s.dimension)}</span><span class="bar" title="${s.score} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= s.score ? 'f' : ''}"></i>`).join('')}</span>${s.note ? `<span class="note">${inline(esc(s.note))}</span>` : ''}</div>`
        )
        .join('');
  }
  if (anns.length) h += `<h4>Comments</h4>` + anns.map(annCard).join('');
  if (sugs.length && !live) {
    h +=
      `<h4>Suggested changes</h4>` +
      sugs
        .map(
          s =>
            `<div class="sug done"><b>${esc(s.title)}</b>${s.why ? `<div class="why">${inline(esc(s.why))}</div>` : ''}</div>`
        )
        .join('');
  }
  if (sugs.length && live) {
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
  if (live && r.reference_diagram?.nodes?.length) {
    h += `<h4>${esc(r.reference_title || 'Reference solution')}</h4><button id="bRef">${showRef ? 'Back to my diagram' : 'Compare with the ' + esc((r.reference_title || 'reference solution').toLowerCase())}</button>`;
  }
  return h;
}
function youTurn(t) {
  return `<div class="turn you" data-k="you-${esc(t.version)}"><div class="who">You · ${ASKED[t.mode] || 'Submitted'} · v${esc(t.version)}</div>${t.message ? `<div class="msg">${inline(esc(t.message))}</div>` : ''}</div>`;
}
function pastTurn(r) {
  const counts = [
    r.annotations?.length && plural(r.annotations.length, 'comment'),
    r.suggestions?.length && plural(r.suggestions.length, 'suggestion'),
  ].filter(Boolean);
  return `<details class="turn past" data-k="coach-${esc(r.for_version)}"><summary><b>${MODE_NAME[r.mode] || 'Review'}</b> · v${esc(r.for_version)}${counts.length ? ' · ' + counts.join(' · ') : ''}</summary><div class="pastbody">${reviewBody(r, false)}</div></details>`;
}
function liveTurn() {
  return `<section class="turn live" id="liveTurn" data-k="coach-${esc(review.for_version)}"><div class="coachhead"><span class="av">${COACH_MARK}</span><div><b>${MODE_NAME[review.mode] || 'Review'}</b><span>Your coach, on version ${esc(review.for_version)}</span></div></div>${reviewBody(review, true)}</section>`;
}

function renderFeedback() {
  const el = $('#p-feedback');
  if (!review && !conversation.length && !waitingFor) {
    el.innerHTML = `<div class="empty">No feedback yet.<br>Sketch your design, add your notes, then press <b>Review my design</b>.<br>Stuck? <b>Ask</b> gives you one nudge.</div>`;
    return;
  }
  let h = '',
    liveShown = false;
  for (const t of conversation) {
    if (t.role === 'you') h += youTurn(t);
    else if (t.role === 'coach' && t.review) {
      if (review && t.for_version === review.for_version && !liveShown) {
        h += liveTurn();
        liveShown = true;
      } else if (!review || t.for_version !== review.for_version) h += pastTurn(t.review);
    }
  }
  if (review && !liveShown) h += liveTurn(); // a review that hasn't reached the conversation yet
  if (waitingFor)
    h += `<div class="turn pending" data-k="pending-${esc(waitingFor)}"><span class="spin"></span>Claude is reviewing version ${esc(waitingFor)}…</div>`;
  const top = el.scrollTop;
  el.innerHTML = h;
  el.scrollTop = top;
  // Slide in only what's new: the thread is redrawn often, and nothing should move on page load.
  // A reply often triggers two redraws back to back; keep sliding through the second one.
  const now = performance.now();
  el.querySelectorAll('[data-k]').forEach(n => {
    const k = n.dataset.k;
    if (!seenTurns.has(k) && !firstPoll) enteredAt.set(k, now);
    seenTurns.add(k);
    if (now - (enteredAt.get(k) ?? -1e9) < 300) n.classList.add('enter');
  });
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
const seenTurns = new Set(); // thread items already shown, so only new ones slide in
const enteredAt = new Map(); // when each new item first appeared
const scrollBehavior = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
/* Scroll on the next frame: a reply often redraws the thread twice in a row, and a redraw
   restores the old scroll position, which would cancel a smooth scroll already under way. */
function scrollToLatest() {
  requestAnimationFrame(() => {
    const live = $('#liveTurn'),
      pane = $('#p-feedback');
    if (live)
      pane.scrollTo({
        top: pane.scrollTop + live.getBoundingClientRect().top - pane.getBoundingClientRect().top - 8,
        behavior: scrollBehavior(),
      });
  });
}
function scrollToEnd() {
  requestAnimationFrame(() => {
    const pane = $('#p-feedback');
    pane.scrollTo({ top: pane.scrollHeight, behavior: scrollBehavior() });
  });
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
  scrollToLatest();
  if (isNew) {
    showTab('feedback');
    scrollToLatest();
    toast(
      review.mode === 'hint'
        ? 'Claude sent a hint'
        : review.mode === 'final'
          ? 'Your full review is ready'
          : "Claude's review is ready"
    );
  }
}
