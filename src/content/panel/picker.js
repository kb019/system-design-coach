// Picking a box on the page and saving it as a checkpoint.
//
// While picking, the box under the pointer is highlighted and the cat watches the pointer. Clicking
// saves that box, and a flag drops onto it.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('picker')) return;
  const {$, isOwn} = P.dom;
  const anchors = globalThis.CheckpointAnchors;
  const S = P.state;

  function hover(event) {
    P.lookAt(event.clientX, event.clientY);
    if (isOwn(event)) return;
    P.paint(anchors.boxAt(event.clientX, event.clientY, event.target).getBoundingClientRect());
  }

  function pick(event) {
    if (isOwn(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const {clientX, clientY} = event;
    const box = anchors.boxAt(clientX, clientY, event.target);
    const rect = box.getBoundingClientRect();
    P.cancelPick();
    P.status('');
    save(
      () => anchors.capture(clientX, clientY, box),
      () => plantFlag(rect)
    );
  }

  // A little flag drops onto the box that was just picked.
  function plantFlag(rect) {
    const flag = $('.flagdrop');
    flag.classList.remove('go');
    flag.style.setProperty('--fx', Math.round(Math.max(4, rect.left - 2)) + 'px');
    flag.style.setProperty('--fy', Math.round(Math.max(4, rect.top - 30)) + 'px');
    void flag.offsetWidth;
    flag.classList.add('go');
  }

  // Build a checkpoint with `build()`, store it and show it. `onSaved` runs once it is saved.
  async function save(build, onSaved) {
    if (S.busy) return;
    S.busy = true;
    S.pageUrl = P.url();
    const version = S.navigationVersion;
    try {
      const captured = build();
      const result = await P.store('add', {mark: captured.mark});
      if (version !== S.navigationVersion) return;
      S.marks = result;
      S.live.set(captured.mark.id, captured.range);
      P.fold(false);
      P.render();
      P.status('Saved. Keep going.');
      onSaved?.();
      P.cat('happy', 'Got it! I will remember this.', 2200);
    } catch (error) {
      P.status(error.message);
    } finally {
      S.busy = false;
    }
  }

  // Leave picking mode without saving anything.
  P.cancelPick = () => {
    if (!S.picking) return;
    S.picking = false;
    $('#pick .orb-label').textContent = 'Pick';
    $('#pick').classList.remove('on');
    document.removeEventListener('click', pick, true);
    document.removeEventListener('mousemove', hover, true);
    P.hideOutline();
    document.documentElement.style.cursor = '';
    if (!S.roaming && $('.mascot').classList.contains('pick')) P.cat('idle', P.IDLE);
  };

  // The Pick button starts picking, or cancels it when already picking.
  $('#pick').addEventListener('click', () => {
    if (S.picking) {
      P.cancelPick();
      P.status('');
      return;
    }
    P.stopJob();
    S.picking = true;
    $('#pick .orb-label').textContent = 'Cancel';
    $('#pick').classList.add('on');
    document.documentElement.style.cursor = 'crosshair';
    P.cat('pick', 'Point at a box and I will remember it.');
    document.addEventListener('click', pick, true);
    document.addEventListener('mousemove', hover, true);
  });
})();
