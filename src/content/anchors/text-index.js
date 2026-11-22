// The page's text, indexed so a quote can be found and turned back into a DOM range.
//
// The index is the page text with whitespace collapsed, plus one record per text node saying where
// that node's text starts. One record per node (not per character) keeps this fast on very long
// pages. It is rebuilt only when the page changes.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('text-index')) return;

  // Text inside these is not part of the page's readable content.
  const EXCLUDED =
    'script,style,noscript,textarea,input,select,[contenteditable="true"],[data-checkpointer-root],[hidden],[aria-hidden="true"]';

  const isSpace = char => /\s/.test(char);

  // ---- Mapping between collapsed text and a text node's raw characters ----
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

  // ---- Building and caching the index ----
  function build(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return !node.parentElement || node.parentElement.closest(EXCLUDED)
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

  let cache = null,
    watcher = null;
  // The page index is reused until the DOM changes.
  A.index = (root = document.body) => {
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
  };

  // ---- Looking things up ----
  A.recordAt = (data, i) => {
    let low = 0,
      high = data.nodes.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (data.nodes[mid].start <= i) low = mid;
      else high = mid - 1;
    }
    return data.nodes[low];
  };
  function domPoint(data, i) {
    const record = A.recordAt(data, i);
    return {node: record.node, offset: rawOffset(record.node.data, i - record.start + record.lead)};
  }
  // A DOM range covering `length` characters of the index starting at `start`.
  A.makeRange = (data, start, length) => {
    if (!data.nodes.length || start < 0 || length < 1 || start + length > data.text.length)
      return null;
    const first = domPoint(data, start),
      last = domPoint(data, start + length - 1);
    const range = document.createRange();
    range.setStart(first.node, first.offset);
    range.setEnd(last.node, last.offset + 1);
    return range;
  };
  // Every position where `query` occurs in `text`.
  A.find = (text, query) => {
    const hits = [];
    let from = 0;
    for (;;) {
      const at = text.indexOf(query, from);
      if (at < 0) return hits;
      hits.push(at);
      from = at + 1;
    }
  };
  // First indexed character at or after a DOM point.
  A.positionAt = (data, node, offset) => {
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
  };

  // ---- Geometry ----
  // The text position under a screen point, as {node, offset}.
  A.caretAt = (x, y) => {
    if (document.caretPositionFromPoint) {
      const caret = document.caretPositionFromPoint(x, y);
      if (caret) return {node: caret.offsetNode, offset: caret.offset};
    }
    const range = document.caretRangeFromPoint?.(x, y);
    return range ? {node: range.startContainer, offset: range.startOffset} : null;
  };
  // Distance from the top of the viewport to the start of a range.
  A.rectTop = range => {
    const rect = range.getBoundingClientRect();
    if (rect.width || rect.height) return rect.top;
    return (range.startContainer.parentElement || document.body).getBoundingClientRect().top;
  };
  function boxOf(record) {
    const probe = document.createRange();
    probe.selectNodeContents(record.node);
    const box = probe.getBoundingClientRect();
    return box.height ? box : null;
  }
  // First on-screen character whose line ends below `y`. Bisect by position, then scan forward.
  A.visibleStart = (data, y) => {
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
          if (A.makeRange(data, mid, 1).getBoundingClientRect().bottom > y) last = mid;
          else first = mid + 1;
        }
        return first;
      }
    }
    return -1;
  };

  // Cheap test before a full search: a whitespace-free word of the quote must be in the page text.
  A.mayContain = mark => {
    const token = (mark.quote.match(/\S+/g) || []).reduce(
      (best, word) => (word.length > best.length ? word : best),
      ''
    );
    return !token || document.body.textContent.includes(token);
  };
})();
