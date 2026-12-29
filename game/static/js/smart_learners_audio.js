/**
 * Smart Learners (Ages 9–12) – Web Audio SFX Engine (zero external dependencies)
 */
(function () {
  "use strict";

  const KEY = "smart_learners_settings_v1";

  class SmartAudio {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.adaptive = true;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (typeof p.sfxEnabled === "boolean") this.sfxEnabled = p.sfxEnabled;
          if (typeof p.adaptive === "boolean") this.adaptive = p.adaptive;
        }
      } catch (e) {}
    }

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          sfxEnabled: this.sfxEnabled,
          adaptive: this.adaptive,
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

    tone(f1, f2, type, dur, delay = 0, vol = 0.13) {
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
        g.gain.linearRampToValueAtTime(vol, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (e) {}
    }

    tap() { this.tone(440, 680, "sine", 0.07, 0, 0.1); }
    ping(idx) {
      const scale = [330, 392, 440, 494, 523, 587, 659, 740, 784];
      this.tone(scale[idx % scale.length], scale[idx % scale.length], "triangle", 0.16, 0, 0.14);
    }
    correct() { [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, f, "triangle", 0.16, i * 0.055, 0.14)); }
    wrong() { this.tone(240, 180, "sine", 0.16, 0, 0.1); }
    win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, f, "triangle", 0.25, i * 0.08, 0.16)); }
    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      this.save();
      if (this.sfxEnabled) this.tap();
      return this.sfxEnabled;
    }
  }

  window.slAudio = new SmartAudio();
})();
