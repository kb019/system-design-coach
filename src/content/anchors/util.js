// Shared setup for the anchors modules.
//
// The anchors code (everything that saves, finds and scrolls to a passage, with no UI) is split
// across several files. Each one adds its functions to `globalThis.CheckpointAnchors`, and the
// files are injected in the order listed in `src/content/files.json`.
(() => {
  const A = (globalThis.CheckpointAnchors ||= {});
  const loaded = (A.loaded ||= new Set());

  // True the first time a module asks, so injecting the scripts twice does nothing the second time.
  A.once = name => {
    if (loaded.has(name)) return false;
    loaded.add(name);
    return true;
  };
  if (!A.once('util')) return;

  A.clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  // Debug logging to the page's console. TEMPORARY: switched on while testing; set DEBUG to false
  // (or `window.__checkpointerDebug = false` in the console) to silence it.
  const DEBUG = true;
  A.debugging = () => globalThis.__checkpointerDebug ?? DEBUG;
  A.debug = (...details) => {
    if (A.debugging()) console.log('[checkpointer]', ...details);
  };
})();
