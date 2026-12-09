'use strict';
/* Start-up: theme, tool buttons, composer buttons, then load the board. Loaded last. */

/* ---------- theme ---------- */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  saveStore('sdc-theme', t);
}
setTheme(loadStore('sdc-theme', 'blueprint'));
$('#bTheme').onclick = () => setTheme(document.documentElement.dataset.theme === 'paper' ? 'blueprint' : 'paper');

/* ---------- buttons ---------- */
$('#bReview').onclick = () => submit('review');
$('#bHint').onclick = () => submit('hint');
$('#bFinish').onclick = () => {
  if (confirmFinish()) submit('final');
};
$('#bUndo').onclick = undo;
$('#bRedo').onclick = redo;
$('#zIn').onclick = () => zoomBy(1.2);
$('#zOut').onclick = () => zoomBy(1 / 1.2);
$('#zFit').onclick = fit;

window.addEventListener('resize', render);
init();
