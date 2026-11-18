(() => {
  if (globalThis.CheckpointAnchors) return;
  const excluded =
    'script,style,noscript,textarea,input,select,[contenteditable="true"],[data-checkpointer-root],[hidden],[aria-hidden="true"]';
  const scrollY_ = /(auto|scroll|overlay)/;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  // ---- Text index: whitespace-collapsed page text, mapped back to DOM nodes per text node ----
  // One record per text node (not per character) keeps this fast on very long pages.
  let cache = null,
    watcher = null;
  const isSpace = char => /\s/.test(char);
  function rawOffset(data, collapsed) {
    let count = 0;
    for (let i = 0; i < data.length; i++) {
      if (isSpace(data[i]) && i > 0 && isSpace(data[i - 1])) continue;
      if (count === collapsed) return i;
      count++;
    }
    return Math.max(0, data.length - 1);
  }
  function collapsedBefore(data, offset) {
    let count = 0;
    for (let i = 0; i < offset && i < data.length; i++) {
      if (isSpace(data[i]) && i > 0 && isSpace(data[i - 1])) continue;
      count++;
    }
    return count;
  }
  function build(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return !node.parentElement || node.parentElement.closest(excluded)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [],
      parts = [],
      map = new Map();
    let length = 0,
      endsSpace = true,
      node;
    while ((node = walker.nextNode())) {
      let chunk = node.data.replace(/\s+/g, ' '),
        lead = 0;
      if (endsSpace && chunk[0] === ' ') {
        chunk = chunk.slice(1);
        lead = 1;
      }
      if (!chunk) continue;
      const record = {node, start: length, length: chunk.length, lead};
      nodes.push(record);
      map.set(node, record);
      parts.push(chunk);
      length += chunk.length;
      endsSpace = chunk.endsWith(' ');
    }
    return {text: parts.join(''), nodes, map};
  }
  // The page index is reused until the DOM changes.
  function index(root = document.body) {
    if (root !== document.body) return build(root);
    if (!watcher) {
      watcher = new MutationObserver(() => {
        cache = null;
      });
      watcher.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['hidden', 'aria-hidden']
      });
    }
    if (watcher.takeRecords().length) cache = null;
    return cache || (cache = build(document.body));
  }
  function recordAt(data, i) {
    let low = 0,
      high = data.nodes.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (data.nodes[mid].start <= i) low = mid;
      else high = mid - 1;
    }
    return data.nodes[low];
  }
  function domPoint(data, i) {
    const record = recordAt(data, i);
    return {node: record.node, offset: rawOffset(record.node.data, i - record.start + record.lead)};
  }
  function makeRange(data, start, length) {
    if (!data.nodes.length || start < 0 || length < 1 || start + length > data.text.length)
      return null;
    const first = domPoint(data, start),
      last = domPoint(data, start + length - 1);
    const range = document.createRange();
    range.setStart(first.node, first.offset);
    range.setEnd(last.node, last.offset + 1);
    return range;
  }
  function find(text, query) {
    const hits = [];
    let from = 0;
    for (;;) {
      const at = text.indexOf(query, from);
      if (at < 0) return hits;
      hits.push(at);
      from = at + 1;
    }
  }
  // First indexed character at or after a DOM point.
  function positionAt(data, node, offset) {
    const record = node.nodeType === 3 ? data.map.get(node) : null;
    if (record) {
      const at = record.start + collapsedBefore(node.data, offset) - record.lead;
      return Math.max(record.start, at) < data.text.length ? Math.max(record.start, at) : -1;
    }
    const probe = document.createRange();
    try {
      probe.setStart(node, offset);
    } catch {
      return -1;
    }
    probe.collapse(true);
    let low = 0,
      high = data.nodes.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (probe.comparePoint(data.nodes[mid].node, 0) < 0) low = mid + 1;
      else high = mid;
    }
    return low < data.nodes.length ? data.nodes[low].start : -1;
  }
  function caretAt(x, y) {
    if (document.caretPositionFromPoint) {
      const caret = document.caretPositionFromPoint(x, y);
      if (caret) return {node: caret.offsetNode, offset: caret.offset};
    }
    const range = document.caretRangeFromPoint?.(x, y);
    return range ? {node: range.startContainer, offset: range.startOffset} : null;
  }
  function rectTop(range) {
    const rect = range.getBoundingClientRect();
    if (rect.width || rect.height) return rect.top;
    return (range.startContainer.parentElement || document.body).getBoundingClientRect().top;
  }
  function boxOf(record) {
    const probe = document.createRange();
    probe.selectNodeContents(record.node);
    const box = probe.getBoundingClientRect();
    return box.height ? box : null;
  }
  // First on-screen character whose line ends below `y`. Bisect by position, then scan forward.
  function visibleStart(data, y) {
    const nodes = data.nodes;
    let low = 0,
      high = nodes.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1,
        box = boxOf(nodes[mid]);
      if (box && box.bottom > y) high = mid;
      else low = mid + 1;
    }
    for (let i = Math.max(0, low - 8); i < nodes.length; i++) {
      const box = boxOf(nodes[i]);
      if (!box) continue;
      if (box.top >= innerHeight) break;
      if (box.bottom > y) {
        let first = nodes[i].start,
          last = first + nodes[i].length - 1;
        while (first < last) {
          const mid = (first + last) >> 1;
          if (makeRange(data, mid, 1).getBoundingClientRect().bottom > y) last = mid;
          else first = mid + 1;
        }
        return first;
      }
    }
    return -1;
  }
  // Cheap test before a full search: a whitespace-free word of the quote must be in the page text.
  function mayContain(mark) {
    const token = (mark.quote.match(/\S+/g) || []).reduce(
      (best, word) => (word.length > best.length ? word : best),
      ''
    );
    return !token || document.body.textContent.includes(token);
  }

  // ---- Scrolling model: one main scroller (window or an inner element) per page ----
  // Fallback guess: the tallest scrollable area, ignoring navigation sidebars (a long chat list
  // can be taller than the conversation itself).
  function mainScroller() {
    const root = document.scrollingElement || document.documentElement;
    let best = null,
      bestRange = root.scrollHeight - innerHeight;
    for (const el of document.body.querySelectorAll('*')) {
      const range = el.scrollHeight - el.clientHeight;
      if (
        range > bestRange &&
        el.clientHeight >= innerHeight * 0.4 &&
        scrollY_.test(getComputedStyle(el).overflowY) &&
        !el.closest('nav,aside,[role="navigation"],[role="complementary"]')
      ) {
        best = el;
        bestRange = range;
      }
    }
    return {el: best};
  }
  // The scrolling area a passage lives in: the tallest large scroller around it, or the window.
  function scrollerOf(element) {
    let best = null,
      bestRange = 0;
    for (const parent of scrollParents(element)) {
      if (parent.clientHeight < innerHeight * 0.4) continue;
      const range = parent.scrollHeight - parent.clientHeight;
      if (range > bestRange) {
        best = parent;
        bestRange = range;
      }
    }
    return {el: best};
  }
  // A selector that finds the same element again after a reload.
  function describe(element) {
    if (!element) return null;
    const parts = [];
    for (
      let node = element;
      node && node !== document.body && node !== document.documentElement;
      node = node.parentElement
    ) {
      if (node.id && document.querySelectorAll('[id="' + CSS.escape(node.id) + '"]').length === 1) {
        parts.unshift('#' + CSS.escape(node.id));
        return parts.join(' > ');
      }
      const tag = node.tagName.toLowerCase();
      const same = [...node.parentElement.children].filter(child => child.tagName === node.tagName);
      parts.unshift(same.length > 1 ? tag + ':nth-of-type(' + (same.indexOf(node) + 1) + ')' : tag);
    }
    return 'body > ' + parts.join(' > ');
  }
  // The scroller saved with a checkpoint if it is still there, otherwise a best guess.
  function pickScroller(descriptor) {
    let saved = null;
    try {
      saved = descriptor ? document.querySelector(descriptor) : null;
    } catch {}
    if (saved && saved.scrollHeight - saved.clientHeight > 50) return {el: saved};
    return mainScroller();
  }
  // True when the visible part of the scroller shows almost no text: placeholders or skeletons
  // that a site has not filled in yet.
  function looksBlank(scroller) {
    const box = scroller.el
      ? scroller.el.getBoundingClientRect()
      : {left: 0, top: 0, width: innerWidth, height: innerHeight};
    let seen = 0,
      withText = 0;
    for (let row = 1; row <= 5; row++) {
      for (let column = 1; column <= 4; column++) {
        const element = document.elementFromPoint(
          box.left + (box.width * column) / 5,
          box.top + (box.height * row) / 6
        );
        if (!element || element.closest('[data-checkpointer-root]')) continue;
        seen++;
        if (
          [...element.childNodes].some(node => node.nodeType === 3 && node.data.trim().length > 8)
        )
          withText++;
      }
    }
    return seen > 0 && withText / seen < 0.1;
  }
  function metrics(scroller) {
    if (scroller.el)
      return {
        y: scroller.el.scrollTop,
        total: scroller.el.scrollHeight,
        view: scroller.el.clientHeight
      };
    const root = document.scrollingElement || document.documentElement;
    return {y: root.scrollTop, total: root.scrollHeight, view: innerHeight};
  }
  function scrollTo(scroller, top) {
    if (scroller.el) scroller.el.scrollTo({top, behavior: 'instant'});
    else window.scrollTo({top, behavior: 'instant'});
  }
  function scrollParents(element) {
    const parents = [];
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.body || parent === document.documentElement) continue;
      if (
        parent.scrollHeight > parent.clientHeight + 1 &&
        scrollY_.test(getComputedStyle(parent).overflowY)
      )
        parents.push(parent);
    }
    return parents;
  }
  // Where the passage sits in the scroller, so a later search can start next to it.
  function position(range) {
    const scroller = scrollerOf(range.startContainer.parentElement || document.body),
      top = rectTop(range),
      now = metrics(scroller);
    const base = scroller.el ? scroller.el.getBoundingClientRect().top : 0;
    const y = now.y + top - base;
    return {
      y,
      total: now.total,
      scroller: describe(scroller.el),
      ratio: y / Math.max(1, now.total),
      top: clamp(top, 24, Math.max(24, innerHeight - 80))
    };
  }

  // ---- Capture and resolve ----
  // The kinds of element treated as one "box" of text when picking.
  const BOXES = 'p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,article';
  // The box to pick for a pointer at (x, y) over `target`: the enclosing box or, when the pointer
  // is in a gap between boxes, the nearest text box, so a click never grabs a whole container.
  function boxAt(x, y, target) {
    const direct = target.closest?.(BOXES);
    if (direct) return direct;
    const caret = caretAt(x, y);
    const node = caret && (caret.node.nodeType === 3 ? caret.node.parentElement : caret.node);
    const near = node?.closest?.(BOXES);
    if (near) {
      const rect = near.getBoundingClientRect();
      if (y >= rect.top - 80 && y <= rect.bottom + 80) return near;
    }
    return target;
  }
  // Save a checkpoint at the start of `element`'s text (the box the user picked). Without an
  // element, fall back to the text under the point (x, y).
  function capture(x, y, element) {
    const data = index();
    let start = -1;
    if (element) {
      const at = positionAt(data, element, 0);
      if (at >= 0 && element.contains(recordAt(data, at).node)) start = at;
    }
    const fromBox = start >= 0;
    if (start < 0) {
      const caret = caretAt(x, y);
      const at = caret ? positionAt(data, caret.node, caret.offset) : -1;
      if (at >= 0 && Math.abs(makeRange(data, at, 1).getBoundingClientRect().top - y) < 160)
        start = at;
    }
    if (start < 0) start = visibleStart(data, y);
    if (start < 0) throw new Error('Choose a passage with text.');
    // Outside a picked box, begin at a word boundary so the label reads naturally.
    if (!fromBox) {
      let back = start;
      while (back > 0 && data.text[back - 1] !== ' ' && start - back < 24) back--;
      if (back === 0 || data.text[back - 1] === ' ') start = back;
    }
    // Grow the quote until it is unique on the page (or hits the cap).
    let length = Math.min(160, data.text.length - start);
    while (
      length < 320 &&
      start + length < data.text.length &&
      find(data.text, data.text.slice(start, start + length)).length > 1
    )
      length = Math.min(length + 80, data.text.length - start);
    const quote = data.text.slice(start, start + length).trimEnd();
    const range = makeRange(data, start, quote.length);
    const end = start + quote.length;
    return {
      range,
      mark: {
        id: crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2),
        label: quote.slice(0, 80),
        quote,
        prefix: data.text.slice(Math.max(0, start - 48), start),
        suffix: data.text.slice(end, end + 48),
        createdAt: Date.now(),
        pos: position(range)
      }
    };
  }
  function overlap(a, b, fromEnd) {
    let n = 0;
    while (
      n < a.length &&
      n < b.length &&
      (fromEnd ? a[a.length - 1 - n] === b[b.length - 1 - n] : a[n] === b[n])
    )
      n++;
    return n;
  }
  function resolve(mark, live) {
    if (
      live?.startContainer.isConnected &&
      live.toString().replace(/\s+/g, ' ').trim() === mark.quote
    )
      return live;
    const data = index();
    let query = mark.quote,
      hits = find(data.text, query),
      exact = hits.length > 0;
    // Text edited after the quote's start: fall back to its opening words.
    if (!exact && query.length > 50) {
      query = query.slice(0, 50);
      hits = find(data.text, query);
    }
    if (!hits.length) return null;
    let best = hits[0],
      bestScore = -1;
    for (const at of hits) {
      const score =
        overlap(
          mark.prefix || '',
          data.text.slice(Math.max(0, at - (mark.prefix || '').length), at),
          true
        ) + overlap(mark.suffix || '', data.text.slice(at + query.length), false);
      if (score > bestScore) {
        best = at;
        bestScore = score;
      }
    }
    // A partial match is only trusted when it is unambiguous.
    if (!exact && hits.length > 1) return null;
    return makeRange(data, best, query.length);
  }

  // ---- Moving the page ----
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
  function watchUser(ignore, callback) {
    const names = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    const handler = event => {
      if (!ignore?.(event)) callback();
    };
    names.forEach(name => addEventListener(name, handler, {capture: true, passive: true}));
    return () => names.forEach(name => removeEventListener(name, handler, true));
  }
  // Keep the passage in place while images and lazy content settle. Any user input ends it.
  function hold(get, target, options = {}) {
    let finished = false,
      calm = 0,
      ticks = 0,
      first = true,
      lastError = null,
      off = () => {};
    const timer = setInterval(run, 100);
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      off();
      options.onDone?.();
    }
    function run() {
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
        const error = align(range, target);
        options.onTick?.(range);
        calm = Math.abs(error) <= 3 || error === lastError ? calm + 1 : 0;
        lastError = error;
      } else calm = 0;
      if (calm >= 6 || ++ticks >= 50) finish();
    }
    off = watchUser(options.ignore, finish);
    run();
    return {cancel: finish};
  }
  // Find a passage that is not on the page yet (lazy or virtualized content).
  // Jump to where it was saved, then fan out up and down, checking whenever the DOM changes.
  function seek(mark, options = {}) {
    const began = Date.now();
    let stopped = false,
      dirty = true,
      quiet = 0,
      wait = 0,
      rescan = 0,
      steps = 0,
      up = 0,
      down = 0;
    let atTop = false,
      atBottom = false,
      waited = false,
      lastMax = -1,
      scroller = pickScroller(mark.pos?.scroller);
    let changes = 0;
    // Set `window.__checkpointerDebug = true` in the page's console to see how a search proceeds.
    const debug = (...details) =>
      globalThis.__checkpointerDebug && console.log('[checkpointer]', ...details);
    debug('search started in', scroller.el || 'window', 'hint', mark.pos);
    const observer = new MutationObserver(() => {
      dirty = true;
      changes++;
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['hidden', 'aria-hidden']
    });
    let off = () => {};
    const timer = setInterval(tick, 50);
    function stop() {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      observer.disconnect();
      off();
    }
    function center(now) {
      const pos = mark.pos;
      if (!pos) return now.y + now.view / 2;
      return Math.abs(now.total - pos.total) <= pos.total * 0.15 ? pos.y : pos.ratio * now.total;
    }
    function tick() {
      if (stopped) return;
      const changed = dirty;
      let check = changed;
      if (changed) {
        dirty = false;
        quiet = 0;
      } else if (++quiet % 20 === 0) check = true; // re-check about once a second regardless
      if (check) {
        const range = mayContain(mark) ? resolve(mark, null) : null;
        if (range) {
          stop();
          options.onFound?.(range);
          return;
        }
        if (changed) quiet = 5; // new content arrived but not the passage: keep moving without waiting
      }
      // A page that never changes while we scroll has nothing more to reveal.
      if (steps >= 6 && changes === 0) {
        atTop = true;
        atBottom = true;
      }
      // Only give up once the page has really settled: loaded, quiet for a few seconds, and searched for a while.
      const settled =
        document.readyState === 'complete' && quiet >= 60 && Date.now() - began >= 5000;
      if (Date.now() - began > 60000 || (atTop && atBottom && settled)) {
        debug('gave up after', Date.now() - began, 'ms; changes', changes);
        stop();
        options.onGiveUp?.();
        return;
      }
      if (atTop && atBottom && !waited) {
        waited = true;
        options.onWait?.();
      }
      if (++rescan % 100 === 0) scroller = pickScroller(mark.pos?.scroller);
      // After each scroll give the page time to render before moving on. If what is on screen is
      // still blank (placeholders waiting to be filled in), wait much longer.
      if (wait > 0 && quiet < 5) {
        wait--;
        return;
      }
      if (wait > 0 && quiet < 16 && looksBlank(scroller)) {
        wait--;
        return;
      }
      const now = metrics(scroller),
        max = Math.max(0, now.total - now.view),
        step = now.view * 0.9;
      // New content (infinite scroll below, history loaded above) reopens the ends for another pass.
      if (max > lastMax + 10) {
        atBottom = false;
        atTop = false;
      }
      lastMax = max;
      if (atTop && atBottom) return;
      const base = clamp(center(now) - now.view / 2, 0, max);
      // The passage sits past everything loaded so far (infinite scroll): ride the bottom as it grows.
      const beyond = center(now) - now.view / 2 > max && !(atBottom && quiet >= 16);
      let top = base;
      if (beyond) {
        steps++;
        top = max;
      } else if (steps++ > 0) {
        const goDown = !atBottom && (atTop || steps % 2 === 1);
        top = goDown ? base + ++down * step : base - ++up * step;
      }
      top = clamp(top, 0, max);
      if (top >= max) atBottom = true;
      if (top <= 0) atTop = true;
      debug(
        'step',
        steps,
        'to',
        Math.round(top),
        'of',
        Math.round(max),
        'changes',
        changes,
        'blank',
        looksBlank(scroller)
      );
      options.onStep?.({progress: max ? top / max : 0, direction: top >= now.y ? 1 : -1});
      scrollTo(scroller, top);
      quiet = 0;
      wait = 30;
    }
    off = watchUser(options.ignore, () => {
      stop();
      options.onCancel?.();
    });
    tick();
    return {cancel: stop};
  }
  globalThis.CheckpointAnchors = {index, capture, resolve, hold, seek, boxAt, BOXES};
})();
