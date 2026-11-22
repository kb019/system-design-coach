// Putting a found passage at the right spot on screen and keeping it there.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('hold')) return;
  const {clamp, rectTop, scrollParents} = A;

  // Put the passage at `target` px from the top of the viewport; returns the remaining error.
  function align(range, target) {
    const element = range.startContainer.parentElement;
    if (!element) return 0;
    for (const parent of scrollParents(element)) {
      const bounds = parent.getBoundingClientRect();
      parent.scrollTop += rectTop(range) - clamp(target, bounds.top + 24, bounds.bottom - 60);
    }
    window.scrollBy({top: rectTop(range) - target, behavior: 'instant'});
    return rectTop(range) - target;
  }

  // Calls `callback` when the user takes over the page (wheel, touch, key or click), unless
  // `ignore(event)` says the event does not count. Returns a function that stops listening.
  A.watchUser = (ignore, callback) => {
    const names = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    const handler = event => {
      if (!ignore?.(event)) callback();
    };
    names.forEach(name => addEventListener(name, handler, {capture: true, passive: true}));
    return () => names.forEach(name => removeEventListener(name, handler, true));
  };

  // Keep the passage in place while images and lazy content settle. Observers re-align it the
  // moment its box, the page or its scrolling area changes size, and report whether it is really on
  // screen; a timer is only the backup. Any user input ends it.
  //
  //   get()           returns the passage's current range (or null)
  //   target          px from the top of the viewport where it should sit
  //   options.ignore  events that should not count as the user taking over
  //   options.onTick  called with the range after every alignment
  //   options.onDone  called once when it stops
  A.hold = (get, target, options = {}) => {
    let finished = false,
      calm = 0,
      ticks = 0,
      first = true,
      lastError = null,
      visible = false,
      watching = null,
      observers = [],
      off = () => {};
    const timer = setInterval(() => run(true), 100);

    function unwatch() {
      observers.forEach(observer => observer.disconnect());
      observers = [];
      watching = null;
    }
    // Observe the passage's box, the page and the content of its scrolling areas.
    function watch(range) {
      const element = range.startContainer.parentElement;
      const box = element?.closest(A.BOXES) || element;
      if (!box || box === watching) return;
      unwatch();
      watching = box;
      const intersection = new IntersectionObserver(
        entries => {
          visible = entries[entries.length - 1].isIntersecting;
        },
        {threshold: [0, 0.01]}
      );
      intersection.observe(box);
      const resize = new ResizeObserver(() => requestAnimationFrame(() => run(false)));
      resize.observe(box);
      resize.observe(document.body);
      for (const parent of scrollParents(box))
        if (parent.firstElementChild) resize.observe(parent.firstElementChild);
      observers.push(intersection, resize);
    }
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      unwatch();
      off();
      options.onDone?.();
    }
    function run(fromTimer) {
      if (finished) return;
      const range = get();
      if (range) {
        if (first) {
          first = false;
          range.startContainer.parentElement?.scrollIntoView({
            block: 'center',
            behavior: 'instant'
          });
        }
        watch(range);
        const error = align(range, target);
        options.onTick?.(range);
        // Settled means it stopped moving and is actually on screen.
        calm = (Math.abs(error) <= 3 || error === lastError) && visible ? calm + 1 : 0;
        lastError = error;
      } else calm = 0;
      if (fromTimer && (calm >= 6 || ++ticks >= 50)) finish();
    }

    off = A.watchUser(options.ignore, finish);
    run(true);
    return {cancel: finish};
  };
})();
