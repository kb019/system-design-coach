// Searching for a passage that is not on the page yet (lazy, virtualized or still-loading content).
//
// The search always starts the same way: at the bottom, where the newest content is, then scrolls
// up a screen at a time. If it reaches the top without finding anything it looks again, slower and
// in smaller steps; after that it goes back to the bottom and follows the page for as long as it
// keeps loading more. It checks for the passage whenever the page changes, and only gives up once
// the page has finished loading and gone quiet.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('seek')) return;

  const STEP_INTERVAL = 50; // how often the search loop runs, in ms
  const GIVE_UP_AFTER = 120000; // hard limit on one search, in ms
  const MIN_SEARCH_BEFORE_GIVING_UP = 5000;
  const QUIET_TO_GIVE_UP = 60; // loop ticks without any page change (about 3 s)
  const QUIET_BETWEEN_STEPS = 5; // ticks without a change before the next scroll
  const QUIET_WHEN_BLANK = 16; // the same, while the screen still shows placeholders
  const MAX_WAIT_AFTER_STEP = 30; // upper bound on the above, in ticks
  const SAVED_MESSAGE_MAX_WAIT = 20000; // how long to wait for the saved message to be drawn, in ms
  const SHELL_MIN_WAIT = 60; // ticks to wait for undrawn messages on screen (about 3 s) ...
  const SHELL_MAX_WAIT = 300; // ... and at most this long while the page keeps changing (15 s)

  // Callbacks in `options`:
  //   onFound(range)               the passage appeared
  //   onGiveUp()                   it never did
  //   onWait()                     everything was searched but the page is still loading
  //   onStep({progress, direction}) each time the search scrolls (progress is 0 to 1)
  //   onCancel()                   the user took over by scrolling or clicking
  //   ignore(event)                user events that should not cancel the search
  // Returns {cancel}. Each step is logged to the page's console (see `A.debug`).
  A.seek = (mark, options = {}) => {
    const began = Date.now();
    const debug = A.debug;
    // Each message (or, on other pages, each text box) on screen is logged once, the first time the
    // search gets to look at it.
    const inspected = new WeakSet();
    function logInspected() {
      if (!A.debugging()) return;
      const scope = scroller.el || document;
      const selector = scope.querySelector(A.MESSAGES) ? A.MESSAGES : A.BOXES;
      const view = scroller.el
        ? scroller.el.getBoundingClientRect()
        : {top: 0, bottom: innerHeight};
      let shown = 0,
        pending = 0;
      for (const block of scope.querySelectorAll(selector)) {
        if (inspected.has(block) || shown >= 20) continue;
        const rect = block.getBoundingClientRect();
        if (rect.bottom < view.top || rect.top > view.bottom) continue;
        // A message the site has not drawn yet is only a shell: look again once it has filled in.
        if (A.isUndrawn(block)) {
          pending++;
          continue;
        }
        const text = A.textOf(block);
        inspected.add(block);
        shown++;
        debug('inspected:', text.length > 100 ? text.slice(0, 100) + '…' : text);
      }
      if (pending) debug(pending, 'message(s) on screen have not been drawn by the site yet');
    }

    // What the search has seen and done so far.
    let stopped = false,
      dirty = true, // the page changed since the last check
      quiet = 0, // loop ticks since the page last changed
      wait = 0, // ticks still to wait after the last step
      steps = 0,
      changes = 0, // page changes seen since the search began
      rescan = 0;
    let phase = 'up', // 'up' scrolls up from the bottom; 'bottom' follows a page that keeps loading
      pass = 1, // 1 is the fast pass, 2 the slow one
      exhausted = false, // everything has been looked at
      waited = false;
    let anchorTried = false, // jumping to the saved message has been tried
      savedMessage = null, // the saved message, while we wait for the site to draw it
      savedMessageSince = 0,
      savedMessageLength = 0,
      shellWaited = 0, // ticks spent waiting for undrawn messages on this screen
      shellChecked = 0,
      shellsPending = false,
      restart = false, // start the bottom-up sweep again (after the saved message did not pan out)
      lastMax = -1,
      lastGrowth = began,
      lastStep = 0,
      scrolling = false,
      loaded = document.readyState === 'complete',
      scrollSource = null,
      scroller = A.pickScroller(mark.pos?.scroller);
    // How long this page takes to draw content after a scroll, learned from the first change that
    // follows each step. Sites that render on a delay need us to stay on each screen that long.
    let lag = 0,
      awaitingChange = false;

    // ---- Events ----
    const onLoad = () => (loaded = true);
    const onScrollEnd = () => (scrolling = false);
    if (!loaded) addEventListener('load', onLoad, {once: true});
    // Know when a scroll has actually finished, instead of guessing with a fixed delay.
    function listenForScrollEnd() {
      const source = scroller.el || document;
      if (source === scrollSource) return;
      scrollSource?.removeEventListener('scrollend', onScrollEnd);
      source.addEventListener('scrollend', onScrollEnd);
      scrollSource = source;
    }
    listenForScrollEnd();
    const observer = new MutationObserver(() => {
      dirty = true;
      changes++;
      if (awaitingChange) {
        awaitingChange = false;
        lag = Math.min(1500, Math.max(lag * 0.9, Date.now() - lastStep));
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['hidden', 'aria-hidden']
    });
    let stopWatchingUser = () => {};
    const timer = setInterval(tick, STEP_INTERVAL);
    function stop() {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      observer.disconnect();
      scrollSource?.removeEventListener('scrollend', onScrollEnd);
      removeEventListener('load', onLoad);
      stopWatchingUser();
    }

    // ---- One pass of the loop ----
    function tick() {
      if (stopped) return;
      if (lookForPassage()) return;
      // A page that never changes while we scroll has nothing more to reveal.
      if (steps >= 6 && changes === 0) exhausted = true;
      if (giveUpIfSettled()) return;
      if (exhausted && !waited) {
        waited = true;
        options.onWait?.();
      }
      if (++rescan % 100 === 0) {
        scroller = A.pickScroller(mark.pos?.scroller);
        listenForScrollEnd();
      }
      if (stillSettlingAfterLastStep()) return;

      const now = A.metrics(scroller),
        max = Math.max(0, now.total - now.view);
      // New content (older history above, more items below) means there is more to look through.
      if (max > lastMax + 10) {
        lastGrowth = Date.now();
        exhausted = false;
      }
      lastMax = max;
      if (exhausted) return;
      if (!anchorTried && jumpToSavedMessage()) return;
      const top = nextTop(now, max);
      if (top !== null) stepTo(top, now, max);
    }

    // Jump to the message the checkpoint was saved in, if the page still has it (even as an empty
    // shell), and stay there while the site draws it. Returns true if it jumped.
    function jumpToSavedMessage() {
      anchorTried = true;
      for (const selector of mark.pos?.anchors || []) {
        let element = null;
        try {
          element = document.querySelector(selector);
        } catch {}
        if (!element) continue;
        debug('jumping to the saved message', selector);
        awaitingChange = true;
        lastStep = Date.now();
        element.scrollIntoView({block: 'center', behavior: 'instant'});
        steps++;
        quiet = 0;
        wait = MAX_WAIT_AFTER_STEP;
        shellWaited = 0;
        savedMessage = element;
        savedMessageSince = Date.now();
        savedMessageLength = A.textOf(element).length;
        restart = true; // if it is not there after all, sweep from the bottom as usual
        options.onStep?.({progress: 0.5, direction: -1});
        return true;
      }
      debug('no saved message found on the page; sweeping from the bottom');
      return false;
    }

    // Look for the passage when the page changed (and about once a second regardless).
    // Returns true if it was found.
    function lookForPassage() {
      const changed = dirty;
      let check = changed;
      if (changed) {
        dirty = false;
        quiet = 0;
      } else if (++quiet % 20 === 0) check = true;
      if (!check) return false;
      logInspected();
      const mayContain = A.mayContain(mark);
      if (!mayContain) debug('the quote is not in the page text yet');
      const range = mayContain ? A.resolve(mark, null) : null;
      if (range) {
        stop();
        options.onFound?.(range);
        return true;
      }
      if (changed) quiet = QUIET_BETWEEN_STEPS; // new content but not the passage: keep moving
      return false;
    }

    // Only give up once the page has really settled: loaded, quiet for a few seconds, and searched
    // for a while. Returns true if it gave up.
    function giveUpIfSettled() {
      const elapsed = Date.now() - began;
      const settled = loaded && quiet >= QUIET_TO_GIVE_UP && elapsed >= MIN_SEARCH_BEFORE_GIVING_UP;
      if (elapsed <= GIVE_UP_AFTER && !(exhausted && settled)) return false;
      debug('gave up after', elapsed, 'ms; changes', changes);
      stop();
      options.onGiveUp?.();
      return true;
    }

    // After each scroll, give the page time to finish scrolling and to draw its content: as long as
    // this page has needed so far, and much longer while the screen still shows placeholders.
    function stillSettlingAfterLastStep() {
      if (savedMessageIsStillEmpty()) return true;
      if (scrolling && Date.now() - lastStep < 400) return true;
      if (steps > 0 && Date.now() - lastStep < Math.max(250, lag * 1.6) * pass) return true;
      if (wait > 0 && quiet < QUIET_BETWEEN_STEPS) {
        wait--;
        return true;
      }
      if (wait > 0 && quiet < QUIET_WHEN_BLANK && A.looksBlank(scroller)) {
        wait--;
        return true;
      }
      return waitingForUndrawnMessages();
    }

    // True while the saved message is still an empty shell: it has not grown since we got there.
    // Gives up on it after a while (or if it disappears), and then the sweep takes over.
    function savedMessageIsStillEmpty() {
      if (!savedMessage) return false;
      const drawn = A.textOf(savedMessage).length > Math.max(60, savedMessageLength + 20);
      if (
        drawn ||
        !savedMessage.isConnected ||
        Date.now() - savedMessageSince > SAVED_MESSAGE_MAX_WAIT
      ) {
        debug(drawn ? 'the saved message has been drawn' : 'gave up waiting for the saved message');
        savedMessage = null;
        return false;
      }
      return true;
    }

    // Do not move on while messages on screen are still undrawn shells: wait a couple of seconds,
    // and longer for as long as the page keeps changing (the site is busy drawing them).
    function waitingForUndrawnMessages() {
      if (steps === 0 || shellWaited >= SHELL_MAX_WAIT) return false;
      if (Date.now() - shellChecked > 250) {
        shellChecked = Date.now();
        shellsPending = A.hasUndrawnMessages(scroller);
      }
      if (!shellsPending || (shellWaited >= SHELL_MIN_WAIT && quiet >= QUIET_BETWEEN_STEPS * 4))
        return false;
      shellWaited++;
      return true;
    }

    // Where to scroll next, or null to wait where we are.
    function nextTop(now, max) {
      if (steps === 0 || restart) {
        restart = false;
        return max;
      }
      if (phase === 'bottom') {
        if (Date.now() - lastGrowth > 2500) exhausted = true;
        return max;
      }
      if (now.y > 2) return Math.max(0, now.y - now.view * (pass === 1 ? 0.85 : 0.5));
      if (quiet < QUIET_WHEN_BLANK) return null; // at the top: give anything still loading a moment
      if (pass === 1) {
        // Nothing found at the usual pace: look again, slower and in smaller steps, in case some
        // screens were left before the site had finished drawing them.
        pass = 2;
        return max;
      }
      phase = 'bottom';
      return max;
    }

    function stepTo(top, now, max) {
      debug('step', steps, phase, 'to', Math.round(top), 'of', Math.round(max), 'changes', changes);
      options.onStep?.({progress: max ? top / max : 0, direction: top >= now.y ? 1 : -1});
      scrolling = true;
      awaitingChange = true;
      lastStep = Date.now();
      A.scrollTo(scroller, top);
      steps++;
      quiet = 0;
      wait = MAX_WAIT_AFTER_STEP;
      shellWaited = 0;
      shellChecked = 0;
    }

    debug('search started in', scroller.el || 'window');
    stopWatchingUser = A.watchUser(options.ignore, () => {
      stop();
      options.onCancel?.();
    });
    tick();
    return {cancel: stop};
  };
})();
