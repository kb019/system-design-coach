(() => {
  if (globalThis.CheckpointCat) return;
  // The mascot drawing. `@@` is replaced with the root class so one drawing serves the panel and the roaming cat.
  globalThis.CheckpointCat = {
    svg: `
      <svg class="@@" viewBox="0 0 80 72" aria-hidden="true">
        <defs>
          <radialGradient id="fur" cx="40%" cy="30%" r="80%">
            <stop offset="0" stop-color="#ffc783"/>
            <stop offset="1" stop-color="#f2a24f"/>
          </radialGradient>
          <radialGradient id="cream" cx="50%" cy="40%" r="70%">
            <stop offset="0" stop-color="#fff6e6"/>
            <stop offset="1" stop-color="#fbdcb4"/>
          </radialGradient>
          <radialGradient id="iris" cx="40%" cy="30%" r="80%">
            <stop offset="0" stop-color="#ffe58a"/>
            <stop offset="1" stop-color="#e8a02c"/>
          </radialGradient>
        </defs>
        <g class="weather">
          <path d="M20 2 q-8 0 -8 6 q0 6 8 6 h40 q8 0 8 -6 q0 -6 -8 -6 q-3 -5 -9 -3 q-5 -4 -11 -1 q-6 -2 -9 4Z" fill="#cfd8e1"/>
          <path class="rd r1" d="M18 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/>
          <path class="rd r2" d="M40 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/>
          <path class="rd r3" d="M62 17 v5" stroke="#8fd0f5" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g class="paper">
          <rect x="8" y="1" width="64" height="35" rx="6" fill="#fff" stroke="#eadcc8"/>
          <rect x="15" y="8" width="50" height="3" rx="1.5" fill="#e6d9c6"/>
          <rect x="15" y="15" width="40" height="3" rx="1.5" fill="#e6d9c6"/>
          <rect x="15" y="22" width="46" height="3" rx="1.5" fill="#e6d9c6"/>
          <rect x="15" y="29" width="30" height="3" rx="1.5" fill="#e6d9c6"/>
          <rect class="scan" x="11" y="5.5" width="58" height="8" rx="4" style="fill:var(--accent)" opacity=".28"/>
          <g class="lens">
            <circle cx="14" cy="17" r="6" fill="rgba(255,255,255,.55)" style="stroke:var(--accent-dark)" stroke-width="2"/>
            <path d="M18.5 21.5 L24 27" style="stroke:var(--accent-dark)" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </g>
        <ellipse class="ground" cx="40" cy="70.5" rx="22" ry="2.6" fill="#7a4a1a" opacity=".13"/>
        <g class="cushion">
          <ellipse cx="40" cy="67" rx="27" ry="6" fill="#f1dfc6"/>
          <ellipse cx="40" cy="65" rx="22" ry="4.6" fill="#fbefdc"/>
        </g>
        <g class="cat">
          <path class="tail" d="M60 60 C77 63 79 45 70 40" fill="none" stroke="url(#fur)" stroke-width="8" stroke-linecap="round"/>
          <path class="tail" d="M60 60 C77 63 79 45 70 40" fill="none" stroke="#c9772c" stroke-width="8" stroke-dasharray="3 9" opacity=".45"/>
          <ellipse cx="40" cy="58" rx="24" ry="14" fill="url(#fur)"/>
          <ellipse cx="40" cy="63" rx="14" ry="8" fill="url(#cream)" opacity=".9"/>
          <path d="M24 52 q-1 4 1 7 M56 52 q1 4 -1 7" stroke="#c9772c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/>
          <ellipse class="paw pl" cx="29" cy="69" rx="7.5" ry="3.8" fill="url(#cream)"/>
          <ellipse class="paw pr" cx="51" cy="69" rx="7.5" ry="3.8" fill="url(#cream)"/>
          <path d="M27 68 v2.4 M31 68 v2.4 M49 68 v2.4 M53 68 v2.4" stroke="#e5bf94" stroke-width="1" stroke-linecap="round"/>
          <g class="head">
            <g class="ear el">
              <path d="M16 28 Q10 11 14 3.5 Q25 6 35 14 Z" fill="url(#fur)"/>
              <path class="inner" d="M18.5 22 Q15.5 12 16.5 8.5 Q23 10.5 29 15.5 Z" fill="#f6aab0"/>
            </g>
            <g class="ear er">
              <path d="M64 28 Q70 11 66 3.5 Q55 6 45 14 Z" fill="url(#fur)"/>
              <path class="inner" d="M61.5 22 Q64.5 12 63.5 8.5 Q57 10.5 51 15.5 Z" fill="#f6aab0"/>
            </g>
            <ellipse cx="40" cy="34" rx="26" ry="22" fill="url(#fur)"/>
            <path d="M16 38 L9 42.5 L17.5 44.5Z M64 38 L71 42.5 L62.5 44.5Z" fill="#f2a24f"/>
            <path d="M34 13 v6 M40 12 v8 M46 13 v6" stroke="#c9772c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".85"/>
            <path d="M15 31 h5 M16 36 h4 M65 31 h-5 M64 36 h-4" stroke="#c9772c" stroke-width="2" stroke-linecap="round" opacity=".6"/>
            <g class="nape">
              <path d="M31 16 v12 M40 14 v15 M49 16 v12 M20 34 q20 13 40 0" stroke="#c9772c" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
            </g>
            <g class="face">
              <ellipse class="blush" cx="22.5" cy="41" rx="5.5" ry="3.2" fill="#f58f9b" opacity=".55"/>
              <ellipse class="blush" cx="57.5" cy="41" rx="5.5" ry="3.2" fill="#f58f9b" opacity=".55"/>
              <g class="e-open">
                <ellipse cx="30" cy="33" rx="4.4" ry="5.4" fill="url(#iris)"/>
                <ellipse cx="50" cy="33" rx="4.4" ry="5.4" fill="url(#iris)"/>
                <ellipse cx="30" cy="33" rx="1.8" ry="4.4" fill="#2a1d12"/>
                <ellipse cx="50" cy="33" rx="1.8" ry="4.4" fill="#2a1d12"/>
                <circle cx="28.6" cy="30.6" r="1.6" fill="#fff"/>
                <circle cx="48.6" cy="30.6" r="1.6" fill="#fff"/>
                <circle cx="31.6" cy="35.8" r=".7" fill="#fff"/>
                <circle cx="51.6" cy="35.8" r=".7" fill="#fff"/>
              </g>
              <g class="e-happy">
                <path d="M25 35.5 q5 -8.5 10 0 M45 35.5 q5 -8.5 10 0" stroke="#2a1d12" stroke-width="2.8" stroke-linecap="round" fill="none"/>
              </g>
              <g class="e-sad">
                <ellipse cx="30" cy="34" rx="4.8" ry="5.8" fill="url(#iris)"/>
                <ellipse cx="50" cy="34" rx="4.8" ry="5.8" fill="url(#iris)"/>
                <circle cx="30" cy="34.5" r="3" fill="#2a1d12"/>
                <circle cx="50" cy="34.5" r="3" fill="#2a1d12"/>
                <circle cx="28.4" cy="32" r="2" fill="#fff"/>
                <circle cx="48.4" cy="32" r="2" fill="#fff"/>
                <circle cx="31.8" cy="36.6" r="1" fill="#fff"/>
                <circle cx="51.8" cy="36.6" r="1" fill="#fff"/>
                <path d="M24 27.5 L35 24.5 M56 27.5 L45 24.5" stroke="#c9772c" stroke-width="2.2" stroke-linecap="round"/>
              </g>
              <path d="M37.4 40 h5.2 q0 2.8 -2.6 3.8 q-2.6 -1 -2.6 -3.8Z" fill="#ee8795"/>
              <path class="m-smile" d="M40 43.8 v1.8 M40 45.6 q-3.4 3.4 -6.2 .6 M40 45.6 q3.4 3.4 6.2 .6" stroke="#2a1d12" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <g class="m-happy">
                <path d="M33 44.5 q7 12 14 0 Z" fill="#7a2f2f"/>
                <ellipse cx="40" cy="51" rx="3.6" ry="2.4" fill="#ee7f8e"/>
              </g>
              <path class="m-sad" d="M34 50 q6 -6 12 0" stroke="#2a1d12" stroke-width="1.7" fill="none" stroke-linecap="round"/>
              <path d="M21 40.5 Q11 37 4 38.5 M21 43.5 Q11 44.5 5 48 M59 40.5 Q69 37 76 38.5 M59 43.5 Q69 44.5 75 48" stroke="#c9a27a" stroke-width="1" fill="none" stroke-linecap="round"/>
              <path class="tear" d="M23.5 38 q-3.4 5.4 0 7.6 q3.4 -2.2 0 -7.6Z" fill="#8fd0f5"/>
            </g>
          </g>
        </g>
        <g class="glass">
          <path class="armline" d="M27 55 Q18 47 23 38" fill="none" stroke="url(#fur)" stroke-width="8.5" stroke-linecap="round"/>
          <path d="M27 55 Q18 47 23 38" fill="none" stroke="#c9772c" stroke-width="8.5" stroke-linecap="round" stroke-dasharray="2.5 6" opacity=".35"/>
          <circle cx="9" cy="22" r="8.5" fill="rgba(255,255,255,.55)" style="stroke:var(--accent-dark)" stroke-width="2.4"/>
          <path d="M5 18 q2 -3 5 -3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
          <path d="M15.5 28.5 L23 37" style="stroke:var(--accent-dark)" stroke-width="3" stroke-linecap="round"/>
          <circle cx="23" cy="37" r="4.6" fill="url(#cream)"/>
          <path d="M21 35.5 v2 M23.4 35 v2.4 M25.6 35.6 v2" stroke="#e5bf94" stroke-width="1" stroke-linecap="round"/>
        </g>
        <g class="flag">
          <path d="M68 62 V18" style="stroke:var(--accent-dark)" stroke-width="2.4" stroke-linecap="round"/>
          <path class="pennant" d="M68.5 18 L81 24.5 L68.5 31 Z" style="fill:var(--accent)"/>
          <circle cx="68" cy="56" r="4.4" fill="url(#cream)"/>
        </g>
        <g class="fx">
          <path class="sp s1" d="M10 20 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6Z" fill="#ffd36b"/>
          <path class="sp s2" d="M70 14 l1.3 3 3 1.3 -3 1.3 -1.3 3 -1.3 -3 -3 -1.3 3 -1.3Z" fill="#ffd36b"/>
          <text class="h h1" x="60" y="20" font-size="11" fill="#ee6c7e">♥</text>
          <text class="h h2" x="6" y="30" font-size="8" fill="#ee6c7e">♥</text>
        </g>
      </svg>
    `
  };
})();
