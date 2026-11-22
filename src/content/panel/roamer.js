// The cat out on the page. While a search runs it leaves the panel, works its way up and down the
// page, celebrates beside the passage it found (or sulks), and then walks home.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('roamer')) return;
  const {$} = P.dom;
  const {clamp} = globalThis.CheckpointAnchors;
  const S = P.state;

  const roamer = $('.roamer'),
    rcat = $('.rcat'),
    scanline = $('.scanline');
  // The cat is drawn at this size and scaled: small when it leaves the panel, full size on the page.
  const W = 132,
    H = 120;
  let timer;

  // Where the roamer should sit to look like the panel's own cat.
  function homeSpot() {
    const home = $('.mascot').getBoundingClientRect();
    return {home, x: home.left - (W - home.width) / 2, y: home.bottom - H};
  }

  // Move to (x, y) at `scale`, in the given mood: 'search', 'happy', 'sad' or 'walk'.
  function to(x, y, state, scale = 1) {
    roamer.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    roamer.style.setProperty('--s', scale);
    roamer.classList.toggle('searching', state === 'search');
    scanline.style.transform = 'translateY(' + Math.round(y + H * 0.45) + 'px)';
    scanline.classList.toggle('on', state === 'search');
    if (state) rcat.setAttribute('class', 'rcat ' + state);
  }

  // The spot beside the panel for a search that is `progress` (0 to 1) of the way down the page.
  function lane(progress) {
    const box = $('.panel').getBoundingClientRect();
    const x =
      box.left - W - 16 >= 6 ? box.left - W - 16 : Math.min(innerWidth - W - 6, box.right + 12);
    return {x, y: 10 + clamp(progress, 0, 1) * Math.max(0, innerHeight - H - 40)};
  }

  // Step out of the panel onto the page.
  function start() {
    clearTimeout(timer);
    if (S.roaming) return;
    const {home, x, y} = homeSpot(),
      spot = lane(0);
    roamer.classList.add('snap');
    to(x, y, 'search', home.width / W);
    scanline.classList.remove('on');
    roamer.classList.add('on');
    void roamer.offsetWidth;
    roamer.classList.remove('snap');
    $('.mascot').setAttribute('class', 'mascot away');
    S.roaming = true;
    to(spot.x, spot.y, 'search', 1);
  }

  // Turn around and walk back to the panel, shrinking as it goes, then settle in.
  function walkHome() {
    clearTimeout(timer);
    const {home, x, y} = homeSpot();
    rcat.setAttribute('class', 'rcat walk');
    roamer.classList.remove('searching');
    scanline.classList.remove('on');
    roamer.style.transitionDuration = '1.3s,.3s';
    roamer.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    roamer.style.setProperty('--s', home.width / W);
    timer = setTimeout(() => end(), 1350);
  }

  // Back in the panel, right away or after `delay` ms.
  function end(delay = 0) {
    clearTimeout(timer);
    const done = () => {
      roamer.style.transitionDuration = '';
      roamer.classList.remove('on', 'searching');
      scanline.classList.remove('on');
      S.roaming = false;
      P.cat('idle', P.IDLE);
    };
    if (delay) timer = setTimeout(done, delay);
    else done();
  }

  // Look sad (nothing was found).
  function sulk() {
    rcat.setAttribute('class', 'rcat sad');
    roamer.classList.remove('searching');
    scanline.classList.remove('on');
  }

  // Start the walk home after `ms`.
  function walkHomeIn(ms) {
    clearTimeout(timer);
    timer = setTimeout(walkHome, ms);
  }

  P.roam = {W, H, lane, start, to, end, sulk, walkHomeIn};
})();
