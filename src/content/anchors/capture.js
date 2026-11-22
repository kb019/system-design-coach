// Saving a checkpoint: turning a picked box into a quote with enough context to find it again.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('capture')) return;
  const {clamp, index, positionAt, recordAt, caretAt, makeRange, visibleStart, find, rectTop} = A;

  // The kinds of element treated as one "box" of text when picking.
  A.BOXES = 'p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,article';

  // The box to pick for a pointer at (x, y) over `target`: the enclosing box or, when the pointer
  // is in a gap between boxes, the nearest text box, so a click never grabs a whole container.
  A.boxAt = (x, y, target) => {
    const direct = target.closest?.(A.BOXES);
    if (direct) return direct;
    const caret = caretAt(x, y);
    const node = caret && (caret.node.nodeType === 3 ? caret.node.parentElement : caret.node);
    const near = node?.closest?.(A.BOXES);
    if (near) {
      const rect = near.getBoundingClientRect();
      if (y >= rect.top - 80 && y <= rect.bottom + 80) return near;
    }
    return target;
  };

  // Attributes sites use to give each message or turn a stable identity.
  const IDENTITY_ATTRIBUTES = ['data-message-id', 'data-turn-id', 'data-testid', 'id'];

  // Selectors for the elements around `element` that have such an identity, innermost first (at
  // most three). Going back, the search can jump straight to one of them, even before the site has
  // drawn the message inside it.
  function identitiesOf(element) {
    const found = [];
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      for (const attribute of IDENTITY_ATTRIBUTES) {
        const value = node.getAttribute(attribute);
        if (!value || value.length > 200) continue;
        const selector = '[' + attribute + '="' + CSS.escape(value) + '"]';
        if (document.querySelectorAll(selector).length === 1 && !found.includes(selector))
          found.push(selector);
      }
      if (found.length >= 3) break;
    }
    return found.slice(0, 3);
  }

  // Where the passage sat on screen (to put it back there), which scrolling area it is in, and
  // which message or turn it belongs to.
  function position(range) {
    const element = range.startContainer.parentElement || document.body;
    const scroller = A.scrollerOf(element);
    return {
      scroller: A.describe(scroller.el),
      anchors: identitiesOf(element),
      top: clamp(rectTop(range), 24, Math.max(24, innerHeight - 80))
    };
  }

  // Where the checkpoint's quote begins in the page text.
  function startOf(data, x, y, element) {
    if (element) {
      const at = positionAt(data, element, 0);
      if (at >= 0 && element.contains(recordAt(data, at).node)) return {start: at, fromBox: true};
    }
    const caret = caretAt(x, y);
    const at = caret ? positionAt(data, caret.node, caret.offset) : -1;
    if (at >= 0 && Math.abs(makeRange(data, at, 1).getBoundingClientRect().top - y) < 160)
      return {start: at, fromBox: false};
    return {start: visibleStart(data, y), fromBox: false};
  }

  // Save a checkpoint at the start of `element`'s text (the box the user picked). Without an
  // element, fall back to the text under the point (x, y).
  A.capture = (x, y, element) => {
    const data = index();
    let {start, fromBox} = startOf(data, x, y, element);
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
  };
})();
