// The guard. It stands in front of the send: while you type, the message is scanned in the
// background, so by the time you press send the answer is usually ready. A message with a secret is
// held back; a clean one goes through untouched.
(() => {
  const L = (globalThis.Leakcat ||= {});
  if (L.guard) return;
  L.guard = true;

  const RANK = {low: 0, medium: 1, high: 2};
  // Scans that finish faster than this never bring the card up, so ordinary messages go out
  // without any flicker.
  const SHOW_CARD_AFTER = 160;
  // How long after the last keystroke the message is scanned ahead of time.
  const PRESCAN_AFTER = 250;
  const SETTINGS = {enabled: true, minConfidence: 'medium'};

  let busy = false; // a message is being checked right now
  let letThrough = false; // true while the guard itself is sending a message that passed
  // The last message that was scanned ahead of time, and what the scan said.
  let known = {text: null, result: null};
  let prescanTimer;

  // ---- Settings (kept up to date from storage) ----
  const apply = stored => {
    if (typeof stored.enabled === 'boolean') SETTINGS.enabled = stored.enabled;
    if (stored.minConfidence in RANK) SETTINGS.minConfidence = stored.minConfidence;
  };
  try {
    chrome.storage.local.get(['enabled', 'minConfidence']).then(apply);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const [key, change] of Object.entries(changes)) apply({[key]: change.newValue});
    });
  } catch {}

  // ---- Asking the engine ----
  async function scan(text) {
    try {
      const reply = await chrome.runtime.sendMessage({type: 'leakcat-scan', text});
      if (!reply || reply.error) return {error: reply?.error || 'The scanner did not answer.'};
      return reply;
    } catch {
      return {error: 'Leakcat was updated or restarted. Reload this page and try again.'};
    }
  }

  // The findings that should stop the message under the current settings.
  const blockingIn = result =>
    result.findings.filter(f => RANK[f.confidence] >= RANK[SETTINGS.minConfidence]);

  // ---- Scanning ahead of time ----
  function prescan(box) {
    clearTimeout(prescanTimer);
    prescanTimer = setTimeout(async () => {
      const text = L.sites.read(box);
      if (!text.trim()) {
        known = {text: null, result: null};
        return;
      }
      const result = await scan(text);
      if (L.sites.read(box) === text) known = {text, result};
    }, PRESCAN_AFTER);
  }

  // ---- Sending a message that passed ----
  // Click the send button if there is one; otherwise press Enter in the box on the person's behalf.
  function sendNow(box) {
    letThrough = true;
    try {
      const button = L.sites.findSend(box);
      if (button) button.click();
      else
        box.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true,
            composed: true
          })
        );
    } finally {
      setTimeout(() => (letThrough = false), 0);
    }
  }

  // ---- The check ----
  async function check(box) {
    busy = true;
    const timer = setTimeout(() => L.card.scanning(), SHOW_CARD_AFTER);
    try {
      // If the text changes while it is being scanned, scan what is there now.
      let text = L.sites.read(box);
      let result = known.text === text && known.result ? known.result : await scan(text);
      for (let again = 0; again < 2 && L.sites.read(box) !== text; again++) {
        text = L.sites.read(box);
        result = await scan(text);
      }
      clearTimeout(timer);

      const done = () => L.card.hide();
      const actions = {
        edit() {
          done();
          box.focus();
        },
        send() {
          done();
          sendNow(box);
        }
      };

      if (result.error) return L.card.failed(result.error, actions);

      const blocking = blockingIn(result);
      if (blocking.length) {
        return L.card.blocked(
          {
            findings: blocking,
            others: result.findings.length - blocking.length,
            truncated: result.truncated
          },
          actions
        );
      }
      known = {text, result};
      L.card.clean();
      sendNow(box);
    } finally {
      clearTimeout(timer);
      busy = false;
    }
  }

  // ---- Saying hello ----
  // The popup asks this to show whether Leakcat is watching the tab, and whether it can see a
  // message box right now.
  try {
    chrome.runtime.onMessage.addListener((message, sender, reply) => {
      if (message?.type !== 'leakcat-ping') return;
      const box = [...document.querySelectorAll('textarea, [contenteditable]')].find(el =>
        L.sites.composerOf(el)
      );
      reply({watching: true, enabled: SETTINGS.enabled, messageBox: !!box});
    });
  } catch {}
  console.info('[Leakcat] watching this page for secrets');

  // ---- Catching the send ----
  // Returns true when the event was taken over (and should not reach the page).
  function intercept(event, box) {
    if (letThrough || !SETTINGS.enabled || !box) return false;
    const text = L.sites.read(box);
    if (!text.trim()) return false;
    // Already scanned while typing and found clean: nothing to do, the page carries on by itself.
    if (
      known.text === text &&
      known.result &&
      !known.result.error &&
      !blockingIn(known.result).length
    )
      return false;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!busy) check(box);
    return true;
  }

  // These listen on the window, in the capture phase, and start before the page's own scripts, so
  // they see each event before any listener the site adds.

  // Enter in the message box.
  window.addEventListener(
    'keydown',
    event => {
      if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.isComposing) return;
      intercept(event, L.sites.composerOf(event.target));
    },
    true
  );

  // A click on the send button.
  window.addEventListener(
    'click',
    event => {
      const button = L.sites.isSendButton(event.target);
      if (!button) return;
      intercept(event, L.sites.composerFor(button));
    },
    true
  );

  // Typing: scan ahead of time, and put the card away if it was showing an old message.
  window.addEventListener(
    'input',
    event => {
      const box = L.sites.composerOf(event.target);
      if (!box || letThrough) return;
      if (!busy && L.card.visible) L.card.hide();
      if (SETTINGS.enabled) prescan(box);
    },
    true
  );

  // A form being submitted some other way.
  window.addEventListener(
    'submit',
    event => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const box = [...form.querySelectorAll('textarea, [contenteditable]')].find(el =>
        L.sites.composerOf(el)
      );
      intercept(event, box ? L.sites.composerOf(box) : null);
    },
    true
  );
})();
