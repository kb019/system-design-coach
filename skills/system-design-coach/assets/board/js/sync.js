'use strict';
/* Talking to scripts/server.py: autosave, status, title block, submitting, and polling for reviews. */

/* ---------- server sync ---------- */
let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}
async function saveNow() {
  clearTimeout(saveTimer);
  try {
    await api('PUT', '/api/draft', {
      diagram: { nodes: state.nodes, edges: state.edges },
      notes: state.notes,
      saved_at: new Date().toISOString(),
    });
    setOnline(true);
  } catch (e) {
    setOnline(false);
  }
}
function setOnline(v) {
  online = v;
  $('#conn').classList.toggle('on', v);
  updateStatus();
}
function updateStatus() {
  const st = $('#status'),
    tx = $('#stext');
  st.classList.toggle('waiting', !!waitingFor && online);
  if (!online) {
    tx.textContent = 'Not connected. Is Claude Code still running?';
    return;
  }
  if (waitingFor) {
    const secs = (Date.now() - waitingSince) / 1000;
    tx.textContent =
      secs > 120
        ? `Still waiting on version ${waitingFor}. Check the terminal`
        : `Claude is reviewing version ${waitingFor}…`;
  } else tx.textContent = review ? `Reviewed version ${review.for_version}` : 'Connected';
  renderTitleBlock();
}
function renderTitleBlock() {
  const rev = Math.max(submission?.version || 0, review?.for_version || 0);
  $('#tbRev').textContent = rev ? 'v' + rev : '—';
  $('#tbDate').textContent = new Date().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  let st = 'Draft',
    cls = 'st-draft';
  if (waitingFor) {
    st = 'In review';
    cls = 'st-review';
  } else if (review) {
    const issues = (review.annotations || []).some(a => a.severity === 'issue');
    if (review.mode === 'hint') {
      st = 'Hinted';
      cls = 'st-review';
    } else if (issues) {
      st = 'Redlined';
      cls = 'st-redlined';
    } else {
      st = 'Approved';
      cls = 'st-approved';
    }
  }
  const el = $('#tbStatus');
  el.textContent = st;
  el.className = cls;
}
async function submit(mode) {
  if (mode !== 'hint' && !state.nodes.length && !Object.values(state.notes).some(v => v.trim())) {
    toast('Add a component first, or ask for a hint');
    return;
  }
  if (showRef) toggleRef(false);
  if (preview) setPreview(null);
  const message = $('#msg').value.trim();
  try {
    const r = await api('POST', '/api/submit', {
      mode,
      message,
      diagram: { nodes: state.nodes, edges: state.edges },
      notes: state.notes,
    });
    waitingFor = r.version;
    waitingSince = Date.now();
    $('#msg').value = '';
    renderFeedback();
    scrollToEnd();
    setOnline(true);
    toast(
      mode === 'hint'
        ? 'Asked for a hint'
        : mode === 'final'
          ? 'Sent for your final review'
          : 'Sent to Claude for review'
    );
  } catch (e) {
    setOnline(false);
    toast("Couldn't reach the board server. Check that Claude Code is running");
  }
}
function confirmFinish() {
  const b = $('#bFinish');
  if (b.dataset.armed) {
    delete b.dataset.armed;
    b.textContent = 'End session';
    return true;
  }
  b.dataset.armed = '1';
  b.textContent = 'End session?';
  setTimeout(() => {
    delete b.dataset.armed;
    b.textContent = 'End session';
  }, 3000);
  return false;
}
$('#msg').addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    submit('review');
  }
});

async function poll() {
  try {
    const s = await api('GET', '/api/state');
    setOnline(true);
    if (JSON.stringify(s.problem) !== JSON.stringify(problem)) {
      problem = s.problem;
      renderProblem();
      tickTimer();
    }
    const ck = s.cloud ? JSON.stringify(s.cloud) : '';
    if (ck !== seenCloudKey) {
      seenCloudKey = ck;
      cloud = s.cloud;
      if (cloudView && !cloudTarget()) cloudView = null;
      renderCloudbar();
      renderCloud();
      render();
      if (cloud && !firstPoll) toast('Cloud views are ready: pick one above the board');
    }
    submission = s.submission;
    const conv = s.conversation || [];
    const convKey = JSON.stringify(conv);
    const youAdded =
      convKey !== seenConversationKey && conv.length > conversation.length && conv.at(-1)?.role === 'you';
    if (convKey !== seenConversationKey) {
      seenConversationKey = convKey;
      conversation = conv;
      shownWaiting = -1; // redraw the thread below
    }
    const key = s.review ? JSON.stringify(s.review) : '';
    if (key !== seenReviewKey) {
      seenReviewKey = key;
      review = s.review;
      onReview(!firstPoll);
      if (!firstPoll && currentTab() !== 'feedback') $('#fbpip').classList.add('show');
    }
    if (firstPoll && submission && (!review || review.for_version < submission.version)) {
      waitingFor = submission.version;
      waitingSince = Date.now();
    }
    if (waitingFor && review && review.for_version >= waitingFor) waitingFor = 0;
    if (shownWaiting !== waitingFor) {
      shownWaiting = waitingFor;
      renderFeedback();
      if (youAdded) scrollToEnd();
    }
    firstPoll = false;
    updateStatus();
  } catch (e) {
    setOnline(false);
  }
  setTimeout(poll, 2000);
}
async function init() {
  renderInspector();
  renderFeedback();
  renderProblem();
  try {
    const s = await api('GET', '/api/state');
    if (s.draft?.diagram) {
      state.nodes = s.draft.diagram.nodes || [];
      state.edges = s.draft.diagram.edges || [];
    }
    if (s.draft?.notes) state.notes = Object.assign(state.notes, s.draft.notes);
    syncNotes();
    renderStages();
  } catch (e) {}
  render();
  if (state.nodes.length) fit();
  poll();
}
