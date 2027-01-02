/**
 * Cartoon Winning Team Punch Animation Engine
 * Playful, child-friendly victory celebration with boxing glove, POW!/BOOM! starburst,
 * scoreboard shake, confetti + stars, victory fanfare, mute toggle & reduced-motion support.
 */
(function () {
  "use strict";

  const MUTE_KEY = "kiddoplay_sound_enabled";
  const LEGACY_MUTE_KEY = "mathtug_sound_enabled";

  function makeGloveSvg(mainHex, darkHex, cuffHex) {
    return `
      <svg viewBox="0 0 240 160" aria-hidden="true">
        <!-- Speed lines -->
        <line x1="4" y1="44" x2="54" y2="44" stroke="#0f1c38" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
        <line x1="16" y1="80" x2="62" y2="80" stroke="#0f1c38" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
        <line x1="6" y1="116" x2="56" y2="116" stroke="#0f1c38" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
        <!-- Wrist Cuff -->
        <rect x="64" y="48" width="44" height="64" rx="14" fill="${cuffHex}" stroke="#0f1c38" stroke-width="7"/>
        <line x1="80" y1="60" x2="80" y2="100" stroke="#0f1c38" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
        <!-- Puffy Cartoon Glove Body -->
        <path d="M98 40 C128 18, 198 18, 214 54 C228 84, 216 126, 174 134 C138 140, 108 130, 96 112 Z"
              fill="${mainHex}" stroke="#0f1c38" stroke-width="7" stroke-linejoin="round"/>
        <!-- Lower shading -->
        <path d="M110 108 C142 126, 188 122, 204 94 C208 118, 186 130, 160 132 C132 134, 114 126, 104 114 Z"
              fill="${darkHex}" opacity="0.45"/>
        <!-- Thumb -->
        <path d="M126 108 C114 128, 146 146, 168 128 C178 120, 172 104, 152 104 Z"
              fill="${mainHex}" stroke="#0f1c38" stroke-width="6.5" stroke-linejoin="round"/>
        <!-- Glossy highlight -->
        <ellipse cx="164" cy="54" rx="28" ry="13" transform="rotate(-12 164 54)" fill="#ffffff" opacity="0.45"/>
        <circle cx="192" cy="70" r="7" fill="#ffffff" opacity="0.38"/>
      </svg>`;
  }

  function makeStarburstSvg() {
    return `
      <svg class="vp-boom-svg" viewBox="0 0 220 180" aria-hidden="true">
        <path d="M110 8 L130 48 L174 26 L160 70 L212 72 L172 102 L198 144 L150 136 L136 174 L106 140 L70 172 L68 130 L18 136 L48 100 L14 66 L62 68 L56 26 L94 50 Z"
              fill="#fde047" stroke="#0f1c38" stroke-width="7" stroke-linejoin="round"/>
        <path d="M110 26 L124 56 L158 42 L146 74 L184 78 L154 100 L172 128 L138 124 L126 150 L106 124 L82 146 L80 116 L44 120 L66 96 L42 74 L76 74 L72 44 L100 60 Z"
              fill="#fb923c"/>
      </svg>`;
  }

  function isSoundOn() {
    if (window.soundEngine && typeof window.soundEngine.enabled === "boolean") {
      return window.soundEngine.enabled;
    }
    try {
      const saved = localStorage.getItem(MUTE_KEY) ?? localStorage.getItem(LEGACY_MUTE_KEY);
      if (saved !== null) return saved === "true";
    } catch (e) {}
    return true;
  }

  function toggleSound() {
    if (window.soundEngine && typeof window.soundEngine.toggle === "function") {
      const next = window.soundEngine.toggle();
      const btn = document.getElementById("soundToggleBtn");
      if (btn) btn.textContent = next ? "Sound on" : "Sound off";
      return next;
    }
    const next = !isSoundOn();
    try { localStorage.setItem(MUTE_KEY, String(next)); } catch (e) {}
    return next;
  }

  function playCartoonImpactSfx(isTie) {
    if (!isSoundOn()) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const tone = (f1, f2, type, dur, delay, vol) => {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.03);
      };

      if (!isTie) {
        // Silly cartoon whoosh -> comic boing/pop!
        tone(220, 540, "sine", 0.25, 0.05, 0.12);
        tone(190, 75, "triangle", 0.22, 0.40, 0.24);
        tone(340, 780, "sine", 0.18, 0.42, 0.16);
      }
      // Cheerful victory fanfare
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, f, "triangle", 0.28, 0.56 + i * 0.09, 0.16);
      });
    } catch (e) {}
  }

  function ensureOverlay() {
    let ov = document.getElementById("vpOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "vpOverlay";
    ov.className = "vp-overlay";
    ov.setAttribute("role", "status");
    ov.setAttribute("aria-live", "polite");
    ov.hidden = true;
    ov.innerHTML = `
      <canvas class="vp-confetti-canvas" id="vpCanvas" aria-hidden="true"></canvas>
      <div class="vp-flash" aria-hidden="true"></div>
      <div class="vp-glove vp-glove-blue" aria-hidden="true">${makeGloveSvg("#3b82f6", "#1d4ed8", "#fde047")}</div>
      <div class="vp-glove vp-glove-red" aria-hidden="true">${makeGloveSvg("#ef4444", "#b91c1c", "#fde047")}</div>
      <div class="vp-boom" aria-hidden="true">
        ${makeStarburstSvg()}
        <span class="vp-boom-word" id="vpBoomWord">POW!</span>
      </div>
      <div class="vp-banner" id="vpBanner">
        <span id="vpBannerText">BLUE TEAM WINS!</span>
        <button type="button" class="vp-mute-btn" id="vpMuteBtn" aria-label="Toggle sound">🔊</button>
      </div>
    `;
    document.body.appendChild(ov);

    const muteBtn = document.getElementById("vpMuteBtn");
    if (muteBtn) {
      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const on = toggleSound();
        muteBtn.textContent = on ? "🔊" : "🔇";
        muteBtn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    return ov;
  }

  function launchConfettiAndStars(canvas, durationMs) {
    if (!canvas) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#3b82f6", "#ef4444", "#facc15", "#22c55e", "#a855f7", "#f472b6", "#fb923c"];
    const pieces = [];
    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: canvas.width * (0.15 + Math.random() * 0.7),
        y: canvas.height * 0.25 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 14,
        vy: -(5 + Math.random() * 10),
        size: 8 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[i % colors.length],
        isStar: i % 3 === 0,
      });
    }
    const start = performance.now();
    const drawStar = (x, y, r, rot, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k * 4 * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    const tick = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const alpha = Math.max(0, 1 - Math.max(0, elapsed - durationMs * 0.65) / (durationMs * 0.35));
      ctx.globalAlpha = alpha;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vr;
        if (p.isStar) drawStar(p.x, p.y, p.size * 0.9, p.rot, p.color);
        else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (elapsed < durationMs) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(tick);
  }

  let activeTimer = null;

  function play(opts) {
    const o = opts || {};
    const winner = o.winner === "blue" ? "blue" : o.winner === "red" ? "red" : "tie";
    const isTie = winner === "tie";
    const blueName = o.blueTeamName || "Blue Team";
    const redName = o.redTeamName || "Red Team";
    const duration = typeof o.duration === "number" ? o.duration : 1650;

    const ov = ensureOverlay();
    if (activeTimer) clearTimeout(activeTimer);

    let targetSide = winner === "blue" ? "right" : winner === "red" ? "left" : "center";
    if (!isTie && o.losingPanelEl && typeof o.losingPanelEl.getBoundingClientRect === "function") {
      const rect = o.losingPanelEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      targetSide = centerX < window.innerWidth / 2 ? "left" : "right";
    }

    ov.className = `vp-overlay winner-${winner} target-${targetSide}`;
    ov.hidden = false;
    // Reflow to restart CSS keyframes cleanly
    void ov.offsetWidth;
    ov.classList.add("is-active");

    const boomWord = document.getElementById("vpBoomWord");
    if (boomWord) {
      boomWord.textContent = isTie ? "YAY!" : winner === "blue" ? "POW!" : "BOOM!";
    }

    const bannerText = document.getElementById("vpBannerText");
    if (bannerText) {
      bannerText.textContent = isTie
        ? `🤝 ${blueName} & ${redName} TIE! 🎉`
        : `🏆 ${(winner === "blue" ? blueName : redName).toUpperCase()} WINS!`;
    }

    const muteBtn = document.getElementById("vpMuteBtn");
    if (muteBtn) {
      const on = isSoundOn();
      muteBtn.textContent = on ? "🔊" : "🔇";
      muteBtn.setAttribute("aria-pressed", on ? "true" : "false");
    }

    // Brief silly shake on losing scoreboard
    if (!isTie && o.losingPanelEl) {
      setTimeout(() => {
        o.losingPanelEl.classList.remove("vp-shake");
        void o.losingPanelEl.offsetWidth;
        o.losingPanelEl.classList.add("vp-shake");
        setTimeout(() => o.losingPanelEl.classList.remove("vp-shake"), 720);
      }, 390);
    }

    playCartoonImpactSfx(isTie);
    launchConfettiAndStars(document.getElementById("vpCanvas"), duration + 350);

    activeTimer = setTimeout(() => {
      ov.classList.remove("is-active");
      ov.hidden = true;
      if (typeof o.onComplete === "function") o.onComplete();
    }, duration);
  }

  function playPunchHitSfx() {
    if (!isSoundOn()) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const tone = (f1, f2, type, dur, delay, vol) => {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.02);
      };
      // Quick cartoon whoosh + comic punch pop + boing!
      tone(240, 620, "sine", 0.18, 0.02, 0.12);
      tone(190, 68, "triangle", 0.18, 0.28, 0.26);
      tone(360, 820, "sine", 0.14, 0.30, 0.16);
    } catch (e) {}
  }

  let activeHitCleanup = null;

  /**
   * Direct per-answer cartoon punch traveling from attacker's side to opponent's side.
   * Always fires onComplete after duration (or right away on reduced motion).
   */
  function playPunchHit(opts) {
    const o = opts || {};
    const attacker = o.attacker === "blue" ? "blue" : "red";
    const duration = typeof o.duration === "number" ? o.duration : 1150;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const word = o.word || (attacker === "blue" ? "POW!" : "BOOM!");

    if (activeHitCleanup) {
      activeHitCleanup();
      activeHitCleanup = null;
    }

    const layer = document.createElement("div");
    layer.className = "vp-hit-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const startRect = o.attackerEl && typeof o.attackerEl.getBoundingClientRect === "function"
      ? o.attackerEl.getBoundingClientRect()
      : null;
    const endRect = o.targetEl && typeof o.targetEl.getBoundingClientRect === "function"
      ? o.targetEl.getBoundingClientRect()
      : null;

    const sx = startRect ? startRect.left + startRect.width / 2 : (attacker === "blue" ? vw * 0.85 : vw * 0.15);
    const sy = startRect ? startRect.top + startRect.height / 2 : vh * 0.45;
    const tx = endRect ? endRect.left + endRect.width / 2 : (attacker === "blue" ? vw * 0.15 : vw * 0.85);
    const ty = endRect ? endRect.top + endRect.height / 2 : vh * 0.45;
    const faceLeft = tx < sx;

    const boom = document.createElement("div");
    boom.className = "vp-hit-boom";
    boom.innerHTML = `${makeStarburstSvg()}<span class="vp-boom-word">${word}</span>`;
    boom.style.left = `${tx}px`;
    boom.style.top = `${ty}px`;
    layer.appendChild(boom);

    const timers = [];
    const finish = () => {
      timers.forEach((t) => clearTimeout(t));
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      activeHitCleanup = null;
    };
    activeHitCleanup = finish;

    playPunchHitSfx();

    if (!reduced) {
      const glove = document.createElement("div");
      glove.className = "vp-hit-glove";
      glove.innerHTML = attacker === "blue"
        ? makeGloveSvg("#3b82f6", "#1d4ed8", "#fde047")
        : makeGloveSvg("#ef4444", "#b91c1c", "#fde047");
      layer.appendChild(glove);

      const dirScale = faceLeft ? -1 : 1;
      if (typeof glove.animate === "function") {
        glove.animate([
          { transform: `translate3d(${sx}px, ${sy}px, 0) scaleX(${dirScale}) scale(0.75) rotate(-14deg)`, opacity: 1, offset: 0 },
          { transform: `translate3d(${tx}px, ${ty}px, 0) scaleX(${dirScale}) scale(1.28) rotate(8deg)`, opacity: 1, offset: 0.30 },
          { transform: `translate3d(${tx + (faceLeft ? 28 : -28)}px, ${ty - 6}px, 0) scaleX(${dirScale}) scale(1.08) rotate(-4deg)`, opacity: 1, offset: 0.50 },
          { transform: `translate3d(${tx + (faceLeft ? 48 : -48)}px, ${ty}px, 0) scaleX(${dirScale}) scale(0.85) rotate(0deg)`, opacity: 0, offset: 1 },
        ], { duration: duration, easing: "cubic-bezier(0.22, 1.35, 0.36, 1)", fill: "forwards" });
      } else {
        glove.style.transform = `translate3d(${tx}px, ${ty}px, 0) scaleX(${dirScale})`;
      }

      if (typeof boom.animate === "function") {
        boom.animate([
          { transform: "scale(0) rotate(-18deg)", opacity: 0, offset: 0 },
          { transform: "scale(1.25) rotate(6deg)", opacity: 1, offset: 0.25 },
          { transform: "scale(1.0) rotate(-4deg)", opacity: 1, offset: 0.65 },
          { transform: "scale(0.8) rotate(0deg)", opacity: 0, offset: 1 },
        ], { duration: Math.max(450, duration - 260), delay: 260, easing: "cubic-bezier(0.22, 1.5, 0.36, 1)", fill: "both" });
      }

      // Shake opponent panel right on impact!
      if (o.targetEl) {
        timers.push(setTimeout(() => {
          o.targetEl.classList.remove("vp-shake");
          void o.targetEl.offsetWidth;
          o.targetEl.classList.add("vp-shake");
          timers.push(setTimeout(() => o.targetEl.classList.remove("vp-shake"), 680));
        }, 280));
      }
    } else if (typeof boom.animate === "function") {
      boom.animate([
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.2 },
        { opacity: 1, offset: 0.8 },
        { opacity: 0, offset: 1 },
      ], { duration: 900, fill: "both" });
    }

    const totalWait = reduced ? 900 : duration;
    timers.push(setTimeout(() => {
      finish();
      if (typeof o.onComplete === "function") o.onComplete();
    }, totalWait));
  }

  window.victoryPunch = { play, playPunchHit, isSoundOn, toggleSound };
})();
