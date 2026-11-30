// How to find the message box and the send button on the sites Leakcat watches. Claude and ChatGPT
// (which includes Codex) build their pages differently, and both change them often, so this looks
// for what any chat box has in common instead of relying on one site's class names.
(() => {
  const L = (globalThis.Leakcat ||= {});
  if (L.sites) return;

  const EDITABLE =
    'textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';
  // The send button, by the labels these sites use. Most specific first.
  const SEND = [
    'button[data-testid="send-button"]',
    'button[aria-label="Send message"]',
    'button[aria-label="Send prompt"]',
    'button[aria-label*="send" i]',
    'button[data-testid*="send" i]',
    'button[type="submit"]'
  ];

  // A message box is a big text area. This leaves out tiny fields that happen to be editable.
  const looksLikeMessageBox = box => {
    const {width, height} = box.getBoundingClientRect();
    return width >= 120 && height >= 18;
  };

  const usable = button =>
    button && !button.disabled && button.getAttribute('aria-disabled') !== 'true';

  // The send button that belongs to a message box: the closest one found by looking in the box's
  // surroundings, a level at a time.
  function findSend(box) {
    let scope = box;
    for (let depth = 0; scope && depth < 8; depth++, scope = scope.parentElement) {
      for (const selector of SEND) {
        const found = [...scope.querySelectorAll(selector)].find(usable);
        if (found) return found;
      }
    }
    return null;
  }

  L.sites = {
    // The message box an event came from, or null if it did not come from one. Single-line inputs
    // (search, rename) are left alone because they are not matched at all. Whether a send button
    // can be found is not required: the page might draw it late or in an unusual way.
    composerOf(target) {
      const box = target instanceof Element ? target.closest(EDITABLE) : null;
      if (!box || box.closest('[data-leakcat-root]')) return null;
      // An open suggestion list (slash commands, mentions) means Enter is meant for the list.
      if (box.getAttribute('aria-expanded') === 'true') return null;
      return looksLikeMessageBox(box) ? box : null;
    },

    // What has been typed, with line breaks kept.
    read(box) {
      return box.matches('textarea') ? box.value : box.innerText;
    },

    findSend,

    // True when a click landed on a send button (or something inside one).
    isSendButton(target) {
      const button = target instanceof Element ? target.closest('button') : null;
      if (!button) return null;
      return SEND.some(selector => button.matches(selector)) ? button : null;
    },

    // The message box a send button is for.
    composerFor(button) {
      for (
        let scope = button, depth = 0;
        scope && depth < 8;
        depth++, scope = scope.parentElement
      ) {
        const box = [...scope.querySelectorAll(EDITABLE)].find(
          candidate => !candidate.closest('[data-leakcat-root]') && looksLikeMessageBox(candidate)
        );
        if (box) return box;
      }
      return null;
    }
  };
})();
