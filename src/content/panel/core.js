// What the panel modules share: the current state, the status line, and talking to the background
// service worker that stores the checkpoints.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('core')) return;
  const {$} = P.dom;

  // Shared state. Each module keeps its own private details (timers and so on) to itself.
  P.state = {
    opened: false, // the panel is showing
    picking: false, // waiting for the user to click a box
    roaming: false, // the cat is out on the page
    busy: false, // a checkpoint is being saved
    marks: [], // this page's checkpoints
    live: new Map(), // checkpoint id -> the passage's current DOM range
    job: null, // the running search or position hold, if any
    pageUrl: location.href,
    navigationVersion: 0 // bumps when the page changes, so late answers for an old page are ignored
  };

  P.url = () => location.href;

  // The line under the cat. `working` shows the spinner and the Stop button.
  P.status = (text, working = false) => {
    $('.msg').textContent = text;
    $('.status').classList.toggle('on', !!text);
    $('.status').classList.toggle('busy', working);
  };

  // Ask the service worker to list, add, rename, delete or clear this page's checkpoints. Resolves
  // with the page's checkpoints afterwards.
  P.store = async (operation, extra = {}) => {
    const result = await chrome.runtime.sendMessage({
      type: 'checkpoint-store',
      url: P.state.pageUrl,
      operation,
      ...extra
    });
    if (result?.error) throw new Error(result.error);
    if (!result?.marks) throw new Error('Extension was updated. Reload this page.');
    return result.marks;
  };

  // Load this page's checkpoints into the list.
  P.reload = async () => {
    const S = P.state;
    S.pageUrl = P.url();
    const version = ++S.navigationVersion;
    try {
      const result = await P.store('list');
      if (version !== S.navigationVersion) return;
      S.marks = result;
      P.render();
    } catch (error) {
      P.status(error.message);
    }
  };
})();
