(() => {
  if (globalThis.LeakcatStyles) return;
  // The card's styles live inside a shadow root so the host page's CSS cannot touch them. The colours
  // come from the theme (see themes.js) as CSS variables on the host.
  globalThis.LeakcatStyles = `
    * {
      box-sizing: border-box;
    }

    /* The cat's flag from the drawing is not used here. */
    .flag {
      display: none;
    }

    .card {
      position: fixed;
      right: 24px;
      bottom: 112px;
      width: min(360px,calc(100vw - 32px));
      max-height: calc(100vh - 140px);
      display: flex;
      flex-direction: column;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 24px;
      box-shadow: 0 12px 34px rgba(var(--shadow-rgb),.2),0 1px 4px rgba(0,0,0,.06);
      font: 13px/1.5 system-ui,sans-serif;
      overflow: hidden;
      pointer-events: auto;
      transform-origin: bottom right;
      transition: opacity .22s ease,transform .32s cubic-bezier(.34,1.4,.64,1);
    }

    .card.closed {
      opacity: 0;
      transform: translateY(10px) scale(.94);
      pointer-events: none;
      transition: opacity .16s ease,transform .18s ease;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 10px 0 18px;
    }

    h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -.3px;
    }

    button {
      font: inherit;
      cursor: pointer;
      border: 0;
    }

    button:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .close {
      background: transparent;
      color: var(--muted);
      padding: 5px;
      border-radius: 50%;
      font-size: 15px;
      line-height: 1;
      transition: background .12s,color .12s;
    }

    .close:hover {
      background: var(--tint);
      color: var(--accent-dark);
    }

    .hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 4px 16px 6px;
    }

    .bubble {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      max-width: 292px;
      margin: 0 0 12px;
      padding: 7px 14px;
      border: 1px solid var(--border);
      border-radius: 16px;
      background: var(--surface);
      box-shadow: 0 3px 10px rgba(var(--shadow-rgb),.1);
      color: var(--soft);
      font-size: 12.5px;
      line-height: 1.35;
      text-align: center;
    }

    .bubble::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: -6px;
      width: 10px;
      height: 10px;
      border-right: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      background: var(--surface);
      transform: translateX(-50%) rotate(45deg);
    }

    .bubble.pop {
      animation: bubble .38s cubic-bezier(.34,1.56,.64,1);
    }

    @keyframes bubble {
      from {
        opacity: 0;
        transform: scale(.7);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .findings {
      display: none;
      list-style: none;
      margin: 0;
      padding: 4px 12px 0;
      overflow: auto;
      min-height: 0;
      scrollbar-width: thin;
      scrollbar-color: var(--scroll) transparent;
    }

    .blocked .findings {
      display: block;
    }

    .finding {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 9px 8px;
      border-radius: 14px;
    }

    .finding:hover {
      background: var(--tint2);
    }

    .badge {
      flex: none;
      margin-top: 1px;
      padding: 1px 8px;
      border-radius: 999px;
      background: var(--tint);
      color: var(--accent-text);
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: .5px;
      text-transform: uppercase;
    }

    .badge.high {
      background: var(--danger-bg);
      color: var(--danger);
    }

    .badge.low {
      background: transparent;
      box-shadow: inset 0 0 0 1px var(--border);
      color: var(--muted2);
    }

    .what {
      min-width: 0;
      flex: 1;
    }

    .what strong {
      display: block;
      font-size: 12.5px;
      line-height: 1.35;
      overflow-wrap: anywhere;
    }

    .where {
      display: block;
      margin-top: 1px;
      color: var(--muted2);
      font-size: 11px;
    }

    .where code {
      font: 11px ui-monospace,Consolas,monospace;
      color: var(--accent-dark);
    }

    .note {
      display: none;
      margin: 6px 18px 0;
      color: var(--muted2);
      font-size: 11px;
      line-height: 1.45;
    }

    .blocked .note {
      display: block;
    }

    .actions {
      display: none;
      gap: 8px;
      padding: 12px 14px 14px;
    }

    .blocked .actions,
    .failed .actions {
      display: flex;
    }

    .primary,
    .secondary {
      flex: 1;
      padding: 9px 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      transition: background .14s,transform .14s;
    }

    .primary {
      background: var(--accent);
      color: var(--on-accent);
      box-shadow: 0 4px 10px rgba(var(--accent-rgb),.35);
    }

    .primary:hover {
      background: var(--accent-hover);
      transform: translateY(-1px);
    }

    .secondary {
      background: var(--surface);
      color: var(--danger);
      box-shadow: inset 0 0 0 1px var(--danger-border);
    }

    .secondary:hover {
      background: var(--danger-hover);
    }

    .scanning .actions,
    .clean .actions {
      display: none;
    }

    .spacer {
      height: 6px;
    }

    .scanning .spacer,
    .clean .spacer {
      height: 14px;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }


    .mascot {
      width: 112px;
      height: 101px;
      flex: none;
      overflow: visible;
    }

    .weather,
    .fx,
    .paper,
    .nape,
    .e-happy,
    .e-sad,
    .m-happy,
    .m-sad,
    .blush,
    .tear {
      display: none;
    }

    .happy .e-open,
    .sad .e-open,
    .happy .m-smile,
    .sad .m-smile {
      display: none;
    }

    .happy .e-happy,
    .sad .e-sad,
    .happy .m-happy,
    .sad .m-sad,
    .happy .blush,
    .sad .tear,
    .happy .fx,
    .sad .weather {
      display: block;
    }

    .search .face {
      display: none;
    }

    .search .nape,
    .search .paper {
      display: block;
    }

    .search .inner {
      opacity: 0;
    }

    .search .cat {
      transform: scale(.74);
      transform-origin: 40px 72px;
    }

    .cat,
    .head,
    .ground {
      transform-origin: 40px 72px;
    }

    .tail {
      animation: wag 2s ease-in-out infinite alternate;
      transform-origin: 60px 60px;
    }

    .el {
      animation: twitch 6s ease-in-out infinite;
      transform-origin: 26px 24px;
    }

    .e-open {
      animation: blink 4.8s infinite;
      transform-origin: 40px 33px;
    }

    .idle .cat {
      animation: breathe 3.4s ease-in-out infinite;
    }

    .idle .head {
      animation: tilt 7s ease-in-out infinite;
      transform-origin: 40px 54px;
    }

    .search .head {
      animation: read 1.5s ease-in-out infinite;
      transform-origin: 40px 56px;
    }

    .search .scan {
      animation: scan 1.5s steps(4) infinite;
    }

    .search .lens {
      animation: sweep 1.5s ease-in-out infinite alternate;
    }

    .search .tail {
      animation-duration: .55s;
    }

    .happy .cat {
      animation: cheer .55s ease-in-out 3;
    }

    .happy .ground {
      animation: shadow .55s ease-in-out 3;
    }

    .happy .tail {
      animation-duration: .35s;
    }

    .happy .sp {
      animation: twinkle 1s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }

    .happy .s2 {
      animation-delay: .4s;
    }

    .happy .h1 {
      animation: float 1.3s ease-out infinite;
    }

    .happy .h2 {
      animation: float 1.3s ease-out .6s infinite;
    }

    .sad .cat {
      transform: translateY(5px) scale(.94,.92);
    }

    .sad .head {
      transform: translateY(2px) rotate(-3deg);
      transform-origin: 40px 54px;
    }

    .sad .el {
      animation: none;
      transform: rotate(-18deg);
    }

    .sad .er {
      transform: rotate(18deg);
      transform-origin: 54px 24px;
    }

    .sad .tail {
      animation: none;
      transform: rotate(28deg);
    }

    .sad .tear {
      animation: drip 1.5s ease-in infinite;
    }

    .sad .rd {
      animation: rain .9s linear infinite;
    }

    .sad .r2 {
      animation-delay: .3s;
    }

    .sad .r3 {
      animation-delay: .6s;
    }

    .pick .head {
      animation: none;
      transform: translate(var(--hx,0px),var(--hy,0px)) rotate(var(--tilt,0deg));
      transform-origin: 40px 54px;
      transition: transform .16s ease-out;
    }

    .pick .e-open {
      animation: none;
      transform: translate(var(--ex,0px),var(--ey,0px));
      transition: transform .12s ease-out;
    }

    .pick .el {
      transform: rotate(-7deg);
      transform-origin: 26px 24px;
    }

    .pick .er {
      transform: rotate(7deg);
      transform-origin: 54px 24px;
    }

    .pick .tail {
      animation-duration: .8s;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @keyframes wag {
      from {
        transform: rotate(-9deg);
      }
      to {
        transform: rotate(13deg);
      }
    }

    @keyframes twitch {
      0%,
      90%,
      100% {
        transform: rotate(0);
      }
      94% {
        transform: rotate(-9deg);
      }
      97% {
        transform: rotate(2deg);
      }
    }

    @keyframes blink {
      0%,
      94%,
      100% {
        transform: scaleY(1);
      }
      97% {
        transform: scaleY(.08);
      }
    }

    @keyframes breathe {
      0%,
      100% {
        transform: scale(1,1);
      }
      50% {
        transform: scale(1.02,1.03);
      }
    }

    @keyframes tilt {
      0%,
      45%,
      100% {
        transform: rotate(0);
      }
      60%,
      85% {
        transform: rotate(4deg);
      }
    }

    @keyframes read {
      0%,
      100% {
        transform: rotate(-10deg) translateY(0);
      }
      50% {
        transform: rotate(10deg) translateY(1px);
      }
    }

    @keyframes scan {
      from {
        transform: translateY(0);
      }
      to {
        transform: translateY(24px);
      }
    }

    @keyframes sweep {
      from {
        transform: translateX(0);
      }
      to {
        transform: translateX(46px);
      }
    }

    @keyframes cheer {
      0%,
      100% {
        transform: scale(1,1);
      }
      20% {
        transform: scale(1.07,.9);
      }
      50% {
        transform: translateY(-11px) scale(.96,1.07);
      }
      80% {
        transform: scale(1.05,.93);
      }
    }

    @keyframes shadow {
      50% {
        transform: scale(.8);
        opacity: .08;
      }
    }

    @keyframes twinkle {
      0%,
      100% {
        transform: scale(.5);
        opacity: .3;
      }
      50% {
        transform: scale(1.15);
        opacity: 1;
      }
    }

    @keyframes float {
      from {
        transform: translateY(8px);
        opacity: 0;
      }
      30% {
        opacity: 1;
      }
      to {
        transform: translateY(-9px);
        opacity: 0;
      }
    }

    @keyframes drip {
      from {
        transform: translateY(-2px);
        opacity: 1;
      }
      to {
        transform: translateY(13px);
        opacity: 0;
      }
    }

    @keyframes rain {
      from {
        transform: translateY(-3px);
        opacity: 0;
      }
      30% {
        opacity: 1;
      }
      to {
        transform: translateY(7px);
        opacity: 0;
      }
    }

    .cushion,
    .glass {
      display: none;
    }

    .away .cushion {
      display: block;
    }

    .away .cat,
    .away .weather,
    .away .fx {
      display: none;
    }


    @media (prefers-reduced-motion:reduce) {
      .roamer {
        display: none;
      }
      .away .cat {
        display: block;
      }
      .away .cushion {
        display: none;
      }
    }

    @media (prefers-reduced-motion:reduce) {
      * {
        animation: none!important;
        transition: none!important;
      }
    }
  `;
})();
