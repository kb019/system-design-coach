(() => {
  if (globalThis.CheckpointAnchors) return;
  const excluded = 'script,style,noscript,textarea,input,select,[contenteditable="true"],[data-checkpointer-root],[hidden],[aria-hidden="true"]';
  function index(root) {
    const doc = root.ownerDocument || root;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode(node) {
      return !node.parentElement || node.parentElement.closest(excluded) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }});
    let text = ''; const positions = []; let node;
    while ((node = walker.nextNode())) {
      for (let offset = 0; offset < node.data.length; offset++) {
        const char = /\s/.test(node.data[offset]) ? ' ' : node.data[offset];
        if (char === ' ' && (!text.length || text.endsWith(' '))) continue;
        text += char; positions.push({node,offset});
      }
    }
    return {text,positions};
  }
  function stableSelector(element) {
    for (let current = element; current && current !== document.body; current = current.parentElement) {
      for (const attr of ['data-message-id','id','data-testid']) {
        const value = current.getAttribute(attr);
        if (!value || value.length > 200) continue;
        const selector = '[' + attr + '="' + CSS.escape(value) + '"]';
        if (document.querySelectorAll(selector).length === 1) return selector;
      }
    }
    return null;
  }
  function makeRange(data,start,length) {
    const first = data.positions[start], last = data.positions[start + length - 1];
    if (!first || !last) return null;
    const range = document.createRange(); range.setStart(first.node, first.offset); range.setEnd(last.node,last.offset+1); return range;
  }
  function capture(element,caret) {
    const block = element.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,[data-message-id],[data-testid^="conversation-turn"],article') || element;
    const data = index(block);
    if (!data.text.trim()) throw new Error('Choose a passage with text.');
    let start = caret ? data.positions.findIndex(pos => pos.node === caret.startContainer && pos.offset >= caret.startOffset) : 0;
    if (start < 0) start = 0;
    start = Math.min(start,Math.max(0,data.text.length-100));
    const quote = data.text.slice(start,start+200).trimEnd();
    const selector = stableSelector(block);
    const scope = selector ? document.querySelector(selector) : document.body;
    const context = index(scope);
    const first = data.positions[start];
    const contextStart = context.positions.findIndex(pos => pos.node === first.node && pos.offset === first.offset);
    const range = makeRange(data,start,quote.length);
    return {mark:{id:crypto.randomUUID(),label:quote.slice(0,70),quote,prefix:context.text.slice(Math.max(0,contextStart-64),contextStart),suffix:context.text.slice(contextStart+quote.length,contextStart+quote.length+64),selector,createdAt:Date.now(),viewportOffset:Math.max(24,Math.min(innerHeight-80,range.getBoundingClientRect().top))},range};
  }
  function candidates(data,mark) {
    function run(q) {
      const matches = []; let from = 0;
      while (from <= data.text.length) {
        const at = data.text.indexOf(q,from); if (at < 0) break;
        let score = 0;
        if (mark.prefix && data.text.slice(Math.max(0,at-mark.prefix.length),at) === mark.prefix) score += 2;
        if (mark.suffix && data.text.slice(at+q.length,at+q.length+mark.suffix.length) === mark.suffix) score += 2;
        matches.push({at,score,len:q.length}); from = at+1;
      }
      return matches;
    }
    let matches = run(mark.quote);
    if (!matches.length && mark.quote.length > 60) matches = run(mark.quote.slice(0,60));
    if (!matches.length) return null;
    matches.sort((a,b) => b.score-a.score);
    return makeRange(data,matches[0].at,matches[0].len);
  }
  function resolve(mark,liveRange) {
    if (liveRange?.startContainer.isConnected && liveRange.toString().replace(/\s+/g,' ').trim() === mark.quote.trim()) return liveRange;
    if (mark.selector) {
      try { const scope = document.querySelector(mark.selector); if (scope) { const range = candidates(index(scope),mark); if (range) return range; } } catch {}
    }
    return candidates(index(document.body),mark);
  }
  function jump(range,offset) {
    const element = range.startContainer.parentElement;
    element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    // Correct each scroll container using the passage's current geometry, never saved pixels.
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.body || parent === document.documentElement) continue;
      const style = getComputedStyle(parent);
      if (/(auto|scroll|overlay)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight) {
        const bounds = parent.getBoundingClientRect();
        const target = Math.max(bounds.top+24,Math.min(bounds.bottom-60,offset));
        parent.scrollTop += range.getBoundingClientRect().top-target;
      }
    }
    window.scrollBy({top:range.getBoundingClientRect().top-offset,behavior:'instant'});
  }
  globalThis.CheckpointAnchors = {index,capture,resolve,jump};
})();