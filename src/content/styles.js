(() => {
  if (globalThis.CheckpointStyles) return;
  // Panel styles live inside a shadow root so the host page's CSS cannot touch them.
  globalThis.CheckpointStyles = `
    :host {
      color-scheme: light;
    }

    * {
      box-sizing: border-box;
    }

    .panel {
      width: min(320px,calc(100vw - 32px));
      max-height: calc(100vh - 110px);
      display: flex;
      flex-direction: column;
      background: #fffbf5;
      color: #2b2118;
      border: 1px solid #f1e5d3;
      border-radius: 24px;
      box-shadow: 0 12px 34px rgba(120,70,20,.18),0 1px 4px rgba(0,0,0,.06);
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
      gap: 10px;
      padding: 14px 12px 8px 14px;
      cursor: grab;
      -webkit-user-select: none;
      user-select: none;
    }

    h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -.3px;
    }

    .caption {
      margin: 1px 0 0;
      font-size: 12px;
      color: #9a8b7a;
      min-height: 18px;
    }

    .close {
      margin-left: auto;
      align-self: flex-start;
    }

    button {
      font: inherit;
      cursor: pointer;
      border: 0;
    }

    button:focus-visible {
      outline: 2px solid #e8893a;
      outline-offset: 2px;
    }

    .icon {
      background: transparent;
      color: #b3a291;
      padding: 5px;
      border-radius: 50%;
      font-size: 15px;
      line-height: 1;
      transition: background .12s,color .12s;
    }

    .icon:hover {
      background: #fdeedb;
      color: #8a5320;
    }

    .actions {
      padding: 6px 14px 12px;
      display: flex;
      gap: 8px;
    }

    .primary {
      flex: 1;
      background: #e8893a;
      color: #fff;
      border-radius: 999px;
      padding: 10px 14px;
      font-weight: 700;
      font-size: 12px;
      transition: background .12s,transform .12s;
    }

    .primary:hover {
      background: #d97a2c;
    }

    .primary:active {
      transform: scale(.97);
    }



    .metabar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-right: 12px;
    }

    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      text-align: left;
      color: #b3a291;
      padding: 4px 18px 2px;
      font-size: 10px;
      letter-spacing: .7px;
      color: #b3a291;
      text-transform: uppercase;
      font-weight: 600;
    }

    .meta:hover {
      color: #8a5320;
    }

    .clear {
      padding: 3px 9px;
      border-radius: 999px;
      background: none;
      color: #b3a291;
      font-size: 10px;
      letter-spacing: .7px;
      text-transform: uppercase;
      font-weight: 600;
      transition: background .12s,color .12s;
    }

    .clear[hidden] {
      display: none;
    }

    .clear:hover {
      background: #fdeedb;
      color: #8a5320;
    }

    .clear.confirm {
      background: #fdecea;
      color: #a2452f;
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
      scrollbar-color: #ecd5b5 transparent;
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
      background: #fff3e4;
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
      background: #fdeedb;
      color: #b86a24;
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
      color: #b3a291;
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
      color: #9a8b7a;
      font-size: 12px;
    }

    .empty strong {
      display: block;
      font-size: 13px;
      font-weight: 700;
      color: #5a3d22;
      margin-bottom: 4px;
    }

    .status {
      display: none;
      align-items: center;
      gap: 8px;
      margin: 0 14px 10px;
      padding: 8px 12px;
      border-radius: 14px;
      background: #fff3e4;
      font-size: 11px;
      color: #8a5320;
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
      border: 2px solid #f3d9b8;
      border-top-color: #e8893a;
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }

    .stop {
      display: none;
      background: #fff;
      color: #a2452f;
      border: 1px solid #efc9bd;
      border-radius: 999px;
      padding: 3px 11px;
      font-size: 11px;
      font-weight: 700;
    }

    .stop:hover {
      background: #fdf0ec;
    }

    .busy .spin,
    .busy .stop {
      display: block;
    }

    .outline {
      position: fixed;
      pointer-events: none;
      border: 2px solid #e8893a;
      background: rgba(232,137,58,.1);
      border-radius: 6px;
      display: none;
    }

    .rename {
      width: 100%;
      padding: 6px 10px;
      border: 1px solid #efd3b3;
      border-radius: 999px;
      font: 12px system-ui;
      color: #2b2118;
      outline: none;
      background: #fff;
    }

    .rename:focus {
      border-color: #e8893a;
      box-shadow: 0 0 0 3px rgba(232,137,58,.18);
    }

    .mascot {
      width: 84px;
      height: 76px;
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
      background: radial-gradient(circle,rgba(255,176,90,.3),rgba(255,176,90,0) 68%);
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
      background: linear-gradient(90deg,rgba(232,137,58,0),rgba(232,137,58,.5) 18%,rgba(232,137,58,.5) 82%,rgba(232,137,58,0));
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
