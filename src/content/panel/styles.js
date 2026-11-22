(() => {
  if (globalThis.CheckpointStyles) return;
  // Panel styles live inside a shadow root so the host page's CSS cannot touch them.
  globalThis.CheckpointStyles = `
    :host {
          }

    * {
      box-sizing: border-box;
    }

    .panel {
      position: relative;
      width: min(320px,calc(100vw - 32px));
      max-height: calc(100vh - 110px);
      display: flex;
      flex-direction: column;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 24px;
      box-shadow: 0 12px 34px rgba(var(--shadow-rgb),.18),0 1px 4px rgba(0,0,0,.06);
      font: 13px/1.5 system-ui,sans-serif;
      overflow: hidden;
      transform-origin: top right;
      transition: opacity .22s ease,transform .32s cubic-bezier(.34,1.4,.64,1);
    }

    /* Opening starts from this state and springs out of it; closing eases back into it. */
    .panel.closed {
      opacity: 0;
      transform: translateY(-10px) scale(.92);
      transition: opacity .16s ease,transform .18s ease;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 10px 0 18px;
      cursor: grab;
      -webkit-user-select: none;
      user-select: none;
    }

    h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -.3px;
    }


    .actions {
      display: flex;
      align-items: center;
      flex: none;
    }

    .themes {
      display: none;
      position: absolute;
      top: 46px;
      right: 12px;
      z-index: 2;
      gap: 8px;
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: var(--surface);
      box-shadow: 0 6px 18px rgba(var(--shadow-rgb),.18);
    }

    .themes.open {
      display: flex;
    }

    .swatch {
      width: 22px;
      height: 22px;
      padding: 0;
      border: 2px solid var(--surface);
      border-radius: 50%;
      box-shadow: 0 0 0 1px var(--border);
      transition: transform .12s,box-shadow .12s;
    }

    .swatch:hover {
      transform: scale(1.12);
    }

    .swatch[aria-pressed="true"] {
      box-shadow: 0 0 0 2px var(--accent);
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

    .icon {
      background: transparent;
      color: var(--muted);
      padding: 5px;
      border-radius: 50%;
      font-size: 15px;
      line-height: 1;
      transition: background .12s,color .12s;
    }

    .icon:hover {
      background: var(--tint);
      color: var(--accent-dark);
    }







    .metabar {
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }

    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      text-align: left;
      color: var(--muted);
      padding: 4px 18px 2px;
      font-size: 10px;
      letter-spacing: .7px;
      color: var(--muted);
      text-transform: uppercase;
      font-weight: 600;
    }

    .meta:hover {
      color: var(--accent-dark);
    }





    .chev {
      flex: none;
      transition: transform .18s;
    }

    .folded .chev {
      transform: rotate(-90deg);
    }

    .fold {
      display: grid;
      grid-template-rows: 1fr;
      min-height: 0;
      transition: grid-template-rows .28s cubic-bezier(.4,0,.2,1);
    }

    .folded .fold {
      grid-template-rows: 0fr;
    }

    .list {
      padding: 2px 8px 8px;
      overflow: auto;
      min-height: 0;
      scrollbar-width: thin;
      scrollbar-color: var(--scroll) transparent;
      transition: opacity .2s ease,padding .28s ease;
    }

    .folded .list {
      opacity: 0;
      padding-top: 0;
      padding-bottom: 0;
      overflow: hidden;
    }

    .mark {
      display: flex;
      gap: 2px;
      border-radius: 16px;
      margin: 2px 0;
    }

    .mark:hover {
      background: var(--tint2);
    }

    .jump {
      background: transparent;
      color: inherit;
      flex: 1;
      min-width: 0;
      padding: 9px 8px;
      text-align: left;
      display: flex;
      gap: 10px;
    }

    .number {
      flex: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--tint);
      color: var(--accent-text);
      font-size: 10px;
      font-weight: 700;
      display: grid;
      place-items: center;
      font-variant-numeric: tabular-nums;
    }

    .copy {
      min-width: 0;
      flex: 1;
    }

    .label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      overflow-wrap: anywhere;
      line-height: 1.4;
    }

    .date {
      display: block;
      font-size: 10px;
      color: var(--muted);
      margin-top: 2px;
    }

    .tools {
      display: flex;
      align-items: center;
      padding: 6px 4px;
    }

    .tools button {
      font-size: 13px;
    }

    .empty {
      padding: 14px 16px 22px;
      text-align: center;
      color: var(--muted2);
      font-size: 12px;
    }

    .empty strong {
      display: block;
      font-size: 13px;
      font-weight: 700;
      color: var(--strong);
      margin-bottom: 4px;
    }

    .status {
      display: none;
      align-items: center;
      gap: 8px;
      margin: 0 14px 10px;
      padding: 8px 12px;
      border-radius: 14px;
      background: var(--tint2);
      font-size: 11px;
      color: var(--accent-dark);
      overflow-wrap: anywhere;
    }

    .status.on {
      display: flex;
    }

    .msg {
      flex: 1;
      min-width: 0;
    }

    .spin {
      display: none;
      width: 12px;
      height: 12px;
      flex: none;
      border: 2px solid var(--spin);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }

    .stop {
      display: none;
      background: var(--surface);
      color: var(--danger);
      border: 1px solid var(--danger-border);
      border-radius: 999px;
      padding: 3px 11px;
      font-size: 11px;
      font-weight: 700;
    }

    .stop:hover {
      background: var(--danger-hover);
    }

    .busy .spin,
    .busy .stop {
      display: block;
    }

    .outline {
      position: fixed;
      pointer-events: none;
      border: 2px solid var(--accent);
      background: rgba(var(--accent-rgb),.1);
      border-radius: 6px;
      display: none;
    }

    .rename {
      width: 100%;
      padding: 6px 10px;
      border: 1px solid var(--field-border);
      border-radius: 999px;
      font: 12px system-ui;
      color: var(--text);
      outline: none;
      background: var(--surface);
    }

    .rename:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(var(--accent-rgb),.18);
    }

    /* The cat sits in the middle with a speech bubble; the buttons are round and sit beside it. */
    .stage {
      display: grid;
      grid-template-columns: 78px 1fr 78px;
      align-items: end;
      padding: 2px 12px 14px;
    }

    .hero {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .bubble {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      max-width: 168px;
      margin: 0 0 12px;
      padding: 7px 12px;
      border: 1px solid var(--border);
      border-radius: 16px;
      background: var(--surface);
      box-shadow: 0 3px 10px rgba(var(--shadow-rgb),.1);
      color: var(--soft);
      font-size: 12px;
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

    .orb {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      border-radius: 50%;
      font-weight: 700;
      transition: transform .16s,background .16s,box-shadow .16s,color .16s;
    }

    .orb svg {
      flex: none;
    }

    .orb-label {
      font-size: 9.5px;
      letter-spacing: .5px;
      text-transform: uppercase;
    }

    .orb-main {
      width: 70px;
      height: 70px;
      justify-self: end;
      background: var(--accent);
      color: var(--on-accent);
      box-shadow: 0 6px 14px rgba(var(--accent-rgb),.45);
    }

    .orb-main:hover {
      background: var(--accent-hover);
      transform: translateY(-2px) rotate(-5deg);
    }

    .orb-main:active {
      transform: scale(.93);
    }

    .orb-main.on {
      background: var(--surface);
      color: var(--accent);
      box-shadow: inset 0 0 0 3px var(--accent),0 6px 14px rgba(var(--accent-rgb),.22);
    }

    .orb-side {
      width: 52px;
      height: 52px;
      justify-self: start;
      background: var(--tint);
      color: var(--accent-dark);
    }

    .orb-side:hover {
      background: var(--tint3);
      transform: translateY(-2px) rotate(5deg);
    }

    .orb-side:disabled {
      visibility: hidden;
    }

    .orb-side.confirm {
      background: var(--danger-bg);
      color: var(--danger);
    }

    /* While picking, the cat holds up a checkpoint flag. */
    .flag {
      display: none;
    }

    .pick .flag {
      display: block;
    }

    .pick .pennant {
      transform-origin: 68px 24px;
      animation: wave .5s ease-in-out infinite alternate;
    }

    /* The flag that lands on the box you picked. */
    .flagdrop {
      position: fixed;
      left: 0;
      top: 0;
      width: 36px;
      height: 44px;
      pointer-events: none;
      opacity: 0;
    }

    .flagdrop svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    .flagdrop.go {
      animation: plant 1.6s ease-out forwards;
    }

    .flagdrop.go .pennant {
      transform-origin: 9px 6px;
      animation: wave .45s ease-in-out infinite alternate;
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

    @keyframes wave {
      from {
        transform: skewY(-8deg) scaleX(.92);
      }
      to {
        transform: skewY(8deg) scaleX(1.04);
      }
    }

    @keyframes plant {
      0% {
        opacity: 0;
        transform: translate(var(--fx),calc(var(--fy) - 70px)) rotate(-25deg);
      }
      22% {
        opacity: 1;
        transform: translate(var(--fx),var(--fy)) rotate(5deg);
      }
      32% {
        transform: translate(var(--fx),calc(var(--fy) - 9px)) rotate(-3deg);
      }
      42% {
        transform: translate(var(--fx),var(--fy)) rotate(0);
      }
      82% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(var(--fx),var(--fy));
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

    .roamer {
      position: fixed;
      left: 0;
      top: 0;
      width: 132px;
      height: 120px;
      pointer-events: none;
      opacity: 0;
      transition: transform .7s cubic-bezier(.22,1,.36,1),opacity .3s ease;
    }

    .roamer::before {
      content: "";
      position: absolute;
      left: -30px;
      right: -30px;
      top: -24px;
      bottom: -24px;
      border-radius: 50%;
      background: radial-gradient(circle,rgba(var(--accent-rgb),.3),rgba(var(--accent-rgb),0) 68%);
      opacity: 0;
      transition: opacity .4s ease;
    }

    .roamer.searching::before {
      opacity: 1;
    }

    .rwrap {
      width: 100%;
      height: 100%;
      transform: scale(var(--s,1));
      transform-origin: 50% 100%;
      transition: transform .6s cubic-bezier(.34,1.56,.64,1);
    }

    .roamer.snap .rwrap {
      transition: none;
    }

    .scanline {
      position: fixed;
      left: 0;
      right: 0;
      top: 0;
      height: 2px;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(90deg,rgba(var(--accent-rgb),0),rgba(var(--accent-rgb),.5) 18%,rgba(var(--accent-rgb),.5) 82%,rgba(var(--accent-rgb),0));
      transition: transform .7s cubic-bezier(.22,1,.36,1),opacity .3s ease;
    }

    .scanline.on {
      opacity: 1;
    }

    .roamer.on {
      opacity: 1;
    }

    .roamer.snap {
      transition: none;
    }

    .roamer svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 4px 5px rgba(90,50,10,.22));
    }

    .rcat .paper {
      display: none;
    }

    .rcat.search .cat {
      transform: none;
      animation: hopwalk .5s ease-in-out infinite;
    }

    .rcat.search .glass {
      display: block;
      transform-origin: 27px 55px;
      animation: armswing 1.2s ease-in-out infinite alternate;
    }

    .rcat.search .head {
      animation-duration: 1.1s;
    }

    /* Walking home: seen from behind, bobbing along with its paws taking turns. */
    .walk .face {
      display: none;
    }

    .walk .nape {
      display: block;
    }

    .walk .inner {
      opacity: 0;
    }

    .rcat.walk .cat {
      animation: hopwalk .42s ease-in-out infinite;
    }

    .rcat.walk .head {
      animation: waddle .42s ease-in-out infinite alternate;
      transform-origin: 40px 56px;
    }

    .rcat.walk .tail {
      animation-duration: .5s;
    }

    .walk .pl {
      animation: pawstep .42s ease-in-out infinite;
    }

    .walk .pr {
      animation: pawstep .42s ease-in-out -.21s infinite;
    }

    @keyframes waddle {
      from {
        transform: rotate(-4deg);
      }
      to {
        transform: rotate(4deg);
      }
    }

    @keyframes pawstep {
      0%,
      100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-3px);
      }
    }

    @keyframes armswing {
      0% {
        transform: rotate(-26deg);
      }
      100% {
        transform: rotate(22deg);
      }
    }

    @keyframes hopwalk {
      0%,
      100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-4px);
      }
    }

    @keyframes scanloop {
      0%,
      100% {
        transform: translate(0,0) rotate(-6deg);
      }
      50% {
        transform: translate(-5px,-6px) rotate(8deg);
      }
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
