// The orange outline drawn over a box on the page: while picking, and when going back to a
// checkpoint.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('highlight')) return;
  const {$} = P.dom;
  const outline = $('.outline');

  P.paint = rect => {
    outline.style.display = 'block';
    outline.style.left = rect.left + 'px';
    outline.style.top = rect.top + 'px';
    outline.style.width = rect.width + 'px';
    outline.style.height = rect.height + 'px';
  };

  P.hideOutline = () => {
    outline.style.display = 'none';
  };

  // The box a saved passage sits in, so going back highlights the same box that was picked.
  P.boxRect = range => {
    const element = range.startContainer.parentElement;
    return (
      element?.closest(globalThis.CheckpointAnchors.BOXES) ||
      element ||
      range
    ).getBoundingClientRect();
  };
})();
