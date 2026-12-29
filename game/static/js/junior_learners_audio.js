/**
 * Junior Learners (Ages 6–9) – Web Audio SFX Engine (Zero external dependencies)
 */
(function () {
  "use strict";

  const KEY = "junior_learners_settings_v1";

  class JuniorAudio {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.hintsEnabled = true;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (typeof p.sfxEnabled === "boolean") this.sfxEnabled = p.sfxEnabled;
          if (typeof p.hintsEnabled === "boolean") this.hintsEnabled = p.hintsEnabled;
        }
      } catch (e) {}
    }

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          sfxEnabled: this.sfxEnabled,
          hintsEnabled: this.hintsEnabled,
        }));
      } catch (e) {}
    }

    ensure() {
      if (!this.sfxEnabled) return null;
      if (!this.ctx) {
        try {
          const C = window.AudioContext || window.webkitAudioContext;
          if (C) this.ctx = new C();
        } catch (e) { return null; }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        try { this.ctx.resume(); } catch (e) {}
      }
      return this.ctx;
    }

    tone(f1, f2, type, dur, delay = 0, vol = 0.14) {
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now);
        if (f2 && f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (e) {}
    }

    pop() { this.tone(420, 740, "sine", 0.08, 0, 0.12); }
    correct() {
      [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, f, "triangle", 0.18, i * 0.06, 0.15));
    }
    wrong() { this.tone(240, 175, "sine", 0.18, 0, 0.11); }
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, f, "triangle", 0.28, i * 0.09, 0.17));
    }
    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      this.save();
      if (this.sfxEnabled) this.pop();
      return this.sfxEnabled;
    }
  }

  window.jlAudio = new JuniorAudio();
})();
