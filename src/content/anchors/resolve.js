// Finding a saved checkpoint's passage on the page again.
(() => {
  const A = globalThis.CheckpointAnchors;
  if (!A.once('resolve')) return;
  const {index, find, makeRange} = A;

  // How many characters two strings share at their start, or at their end when `fromEnd` is set.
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

  // The DOM range of the passage, or null if it is not on the page. `live` is the range from the
  // last time it was found, reused while it still reads the same. When the quote appears more than
  // once, the match whose surrounding text agrees best wins.
  A.resolve = (mark, live) => {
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
    A.debug(
      'found',
      hits.length,
      'match' + (hits.length === 1 ? '' : 'es'),
      exact ? '(exact)' : '(partial)'
    );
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
  };
})();
