// The cat in the panel: what it says, which mood it is in, and where it looks.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('mascot')) return;
  const {$} = P.dom;
  const {clamp} = globalThis.CheckpointAnchors;
  const S = P.state;

  P.IDLE = 'Where shall we leave a checkpoint?';

  // Put `text` in the speech bubble, with a little pop.
  P.say = text => {
    const bubble = $('.bubble');
    bubble.textContent = text;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  };

  // The mascot shows what is happening: idle, pick, happy or sad (and search while it is out on
  // the page). Say `caption`, and go back to idle after `revertAfter` ms if given.
  let revertTimer;
  P.cat = (state, caption, revertAfter = 0) => {
    clearTimeout(revertTimer);
    P.say(caption);
    if (!S.roaming) $('.mascot').setAttribute('class', 'mascot ' + state);
    if (revertAfter) revertTimer = setTimeout(() => P.cat('idle', P.IDLE), revertAfter);
  };

  // While you pick a point, the cat tilts its head and follows the pointer with its eyes.
  P.lookAt = (x, y) => {
    const box = $('.mascot').getBoundingClientRect(),
      dx = x - (box.left + box.width / 2),
      dy = y - (box.top + box.height / 2);
    const length = Math.max(1, Math.hypot(dx, dy)),
      nx = dx / length,
      ny = dy / length,
      look = $('.mascot').style;
    look.setProperty('--ex', (nx * 2.8).toFixed(2) + 'px');
    look.setProperty('--ey', (ny * 2.4).toFixed(2) + 'px');
    look.setProperty('--hx', (nx * 2.2).toFixed(2) + 'px');
    look.setProperty('--hy', (ny * 1.6).toFixed(2) + 'px');
    look.setProperty('--tilt', (clamp(dx / 260, -1, 1) * 15).toFixed(1) + 'deg');
  };
})();
