// Which area of the page scrolls, how far it can go, and how to move it.
//
// A "scroller" here is `{el}`: an element that scrolls, or `{el: null}` for the window itself.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('scrolling')) return;

  const SCROLLABLE = /(auto|scroll|overlay)/;

  // The scrolling elements around `element`, innermost first.
  A.scrollParents = element => {
    const parents = [];
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.body || parent === document.documentElement) continue;
      if (
        parent.scrollHeight > parent.clientHeight + 1 &&
        SCROLLABLE.test(getComputedStyle(parent).overflowY)
      )
        parents.push(parent);
    }
    return parents;
  };

  // Fallback guess: the tallest scrollable area, ignoring navigation sidebars (a long chat list
  // can be taller than the conversation itself).
  A.mainScroller = () => {
    const root = document.scrollingElement || document.documentElement;
    let best = null,
      bestRange = root.scrollHeight - innerHeight;
    for (const el of document.body.querySelectorAll('*')) {
      const range = el.scrollHeight - el.clientHeight;
      if (
        range > bestRange &&
        el.clientHeight >= innerHeight * 0.4 &&
        SCROLLABLE.test(getComputedStyle(el).overflowY) &&
        !el.closest('nav,aside,[role="navigation"],[role="complementary"]')
      ) {
        best = el;
        bestRange = range;
      }
    }
    return {el: best};
  };

  // The scrolling area a passage lives in: the tallest large scroller around it, or the window.
  A.scrollerOf = element => {
    let best = null,
      bestRange = 0;
    for (const parent of A.scrollParents(element)) {
      if (parent.clientHeight < innerHeight * 0.4) continue;
      const range = parent.scrollHeight - parent.clientHeight;
      if (range > bestRange) {
        best = parent;
        bestRange = range;
      }
    }
    return {el: best};
  };

  // A selector that finds the same element again after a reload.
  A.describe = element => {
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
  };

  // The scroller saved with a checkpoint if it is still there, otherwise a best guess.
  A.pickScroller = descriptor => {
    let saved = null;
    try {
      saved = descriptor ? document.querySelector(descriptor) : null;
    } catch {}
    if (saved && saved.scrollHeight - saved.clientHeight > 50) return {el: saved};
    return A.mainScroller();
  };

  // True when the visible part of the scroller shows almost no text: placeholders or skeletons
  // that a site has not filled in yet.
  A.looksBlank = scroller => {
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
  };

  // Chat-style messages or turns, as sites mark them.
  A.MESSAGES =
    '[data-message-id],[data-message-author-role],[data-testid^="conversation-turn"],article[data-testid]';

  // The readable text of an element, with whitespace collapsed.
  A.textOf = element => element.textContent.replace(/\s+/g, ' ').trim();

  // A message that has almost no text is only a shell (a heading and nothing else): the site has
  // not drawn its content yet.
  A.isUndrawn = element => A.textOf(element).length < 30;

  // True when a message on screen (or within a quarter screen of it) is still an undrawn shell.
  A.hasUndrawnMessages = scroller => {
    const scope = scroller.el || document;
    const view = scroller.el ? scroller.el.getBoundingClientRect() : {top: 0, bottom: innerHeight};
    const margin = (view.bottom - view.top) / 4;
    for (const block of scope.querySelectorAll(A.MESSAGES)) {
      const rect = block.getBoundingClientRect();
      if (rect.height === 0 || rect.bottom < view.top - margin || rect.top > view.bottom + margin)
        continue;
      if (A.isUndrawn(block)) return true;
    }
    return false;
  };

  // Where a scroller is now: scroll position, total height and visible height.
  A.metrics = scroller => {
    if (scroller.el)
      return {
        y: scroller.el.scrollTop,
        total: scroller.el.scrollHeight,
        view: scroller.el.clientHeight
      };
    const root = document.scrollingElement || document.documentElement;
    return {y: root.scrollTop, total: root.scrollHeight, view: innerHeight};
  };

  A.scrollTo = (scroller, top) => {
    if (scroller.el) scroller.el.scrollTo({top, behavior: 'instant'});
    else window.scrollTo({top, behavior: 'instant'});
  };
})();
