/**
 * Table World – Audio, Rhythmic Beat Synthesizer & Speech Engine
 * 100% Free Browser APIs: Web Audio API + Web Speech API (English & Hindi).
 * Zero paid APIs, zero external audio downloads.
 */
(function () {
  "use strict";

  const MUTE_KEY = "kiddoplay_tw_muted_v1";

  class TableWorldAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lang = "en";
      this.rateMode = "normal"; // "slow" | "normal"
      this.beatTimer = null;
      this.beatStep = 0;
      this.beatStyle = "sunny"; // "sunny" | "jungle" | "train"
      this.onBeatCallback = null;
      this.duckFactor = 1.0;
      this.voices = [];
      this.hasHindiVoice = false;

      try {
        this.muted = localStorage.getItem(MUTE_KEY) === "true";
      } catch (e) {}

      this.initVoices();
    }

    initVoices() {
      if (window.KiddoVoice) {
        window.KiddoVoice.onReady((list) => {
          this.voices = list || [];
          this.hasHindiVoice = window.KiddoVoice.hasHindiVoice();
        });
        this.voices = window.KiddoVoice.refreshVoices();
        this.hasHindiVoice = window.KiddoVoice.hasHindiVoice();
        return;
      }
      if (!("speechSynthesis" in window)) return;
      const load = () => {
        try {
          this.voices = window.speechSynthesis.getVoices() || [];
          this.hasHindiVoice = this.voices.some((v) => /^hi\b/i.test(v.lang));
        } catch (e) {}
      };
      load();
      try {
        window.speechSynthesis.onvoiceschanged = load;
      } catch (e) {}
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          this.ctx = new AC();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      try { localStorage.setItem(MUTE_KEY, String(this.muted)); } catch (e) {}
      if (this.muted) {
        this.stopSpeech();
        this.stopBeat();
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    setLang(lang) {
      this.lang = lang === "hi" ? "hi" : "en";
    }

    setRateMode(mode) {
      this.rateMode = mode === "slow" ? "slow" : "normal";
    }

    setBeatStyle(style) {
      if (["sunny", "jungle", "train"].includes(style)) {
        this.beatStyle = style;
      }
    }

    setDucked(isDucked) {
      this.duckFactor = isDucked ? 0.35 : 1.0;
    }

    getSpeechRate() {
      if (window.KiddoVoice && typeof window.KiddoVoice.getComputedRate === "function") {
        const base = window.KiddoVoice.getComputedRate();
        return this.rateMode === "slow" ? Math.max(0.68, base - 0.12) : base;
      }
      return this.rateMode === "slow" ? 0.78 : 0.94;
    }

    // ── Gentle Sound Effects ──────────────────────────────────────
    tone(freq, dur, type = "sine", vol = 0.12, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playTap() {
      this.tone(540, 0.08, "triangle", 0.08);
    }

    playPop(index = 0) {
      const scale = [392, 440, 494, 523, 587, 659, 740, 784, 880, 988];
      const f = scale[index % scale.length];
      this.tone(f, 0.14, "sine", 0.11);
    }

    playCorrect() {
      this.tone(523.25, 0.11, "triangle", 0.12, 0);
      this.tone(659.25, 0.12, "triangle", 0.12, 0.09);
      this.tone(783.99, 0.22, "sine", 0.13, 0.18);
    }

    playWrong() {
      this.tone(280, 0.13, "sine", 0.09, 0);
      this.tone(235, 0.18, "sine", 0.08, 0.11);
    }

    playStep(stepNum = 1) {
      const base = 330 + (stepNum - 1) * 42;
      this.tone(base, 0.16, "triangle", 0.11);
    }

    playTrainWhistle() {
      this.tone(520, 0.26, "triangle", 0.09, 0);
      this.tone(660, 0.26, "triangle", 0.08, 0);
      this.tone(520, 0.34, "triangle", 0.08, 0.29);
      this.tone(660, 0.34, "triangle", 0.07, 0.29);
    }

    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.28, "triangle", 0.13, i * 0.11);
      });
    }

    // ── Original Synthesized Rhythmic Beat (Sing Along) ───────────
    playKick(vol = 0.16) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playClap(vol = 0.07) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.06);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playShaker(vol = 0.035) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.03);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 5000;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playWoodblock(freq = 760, vol = 0.07) {
      this.tone(freq, 0.045, "sine", vol);
    }

    triggerBeatStep(step) {
      const s = step % 4;
      if (this.beatStyle === "sunny") {
        if (s === 0) { this.playKick(0.14 * this.duckFactor); this.tone(261.63, 0.14, "sine", 0.04 * this.duckFactor); }
        if (s === 1) { this.playShaker(0.032 * this.duckFactor); }
        if (s === 2) { this.playClap(0.075 * this.duckFactor); this.tone(329.63, 0.12, "sine", 0.038 * this.duckFactor); }
        if (s === 3) { this.playShaker(0.032 * this.duckFactor); }
      } else if (this.beatStyle === "jungle") {
        if (s === 0) { this.playKick(0.17 * this.duckFactor); this.tone(196, 0.12, "triangle", 0.06 * this.duckFactor); }
        if (s === 1) { this.playWoodblock(660, 0.07 * this.duckFactor); }
        if (s === 2) { this.playKick(0.11 * this.duckFactor); this.playWoodblock(880, 0.06 * this.duckFactor); }
        if (s === 3) { this.playClap(0.06 * this.duckFactor); }
      } else {
        // train groove
        if (s === 0) { this.playKick(0.12 * this.duckFactor); this.playShaker(0.04 * this.duckFactor); }
        if (s === 1) { this.playShaker(0.028 * this.duckFactor); }
        if (s === 2) { this.playWoodblock(520, 0.06 * this.duckFactor); this.playShaker(0.04 * this.duckFactor); }
        if (s === 3) { this.playShaker(0.032 * this.duckFactor); }
      }
      if (typeof this.onBeatCallback === "function") {
        this.onBeatCallback(s);
      }
    }

    startBeat(onBeat) {
      this.stopBeat();
      if (this.muted) return;
      this.ensureContext();
      this.onBeatCallback = onBeat || null;
      this.beatStep = 0;
      const ms = this.rateMode === "slow" ? 440 : 330;
      this.triggerBeatStep(0);
      this.beatStep = 1;
      this.beatTimer = setInterval(() => {
        if (this.muted) {
          this.stopBeat();
          return;
        }
        this.triggerBeatStep(this.beatStep++);
      }, ms);
    }

    stopBeat() {
      if (this.beatTimer) {
        clearInterval(this.beatTimer);
        this.beatTimer = null;
      }
      this.onBeatCallback = null;
    }

    // ── Browser Text-to-Speech (English & Hindi) ──────────────────
    stopSpeech() {
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    }

    pickVoice(lang) {
      if (window.KiddoVoice) {
        return window.KiddoVoice.pickVoice(lang);
      }
      if (!this.voices || !this.voices.length) return null;
      if (lang === "hi") {
        return this.voices.find((v) => /^hi-IN/i.test(v.lang)) ||
               this.voices.find((v) => /^hi\b/i.test(v.lang)) ||
               null;
      }
      return this.voices.find((v) => /^en-IN/i.test(v.lang)) ||
             this.voices.find((v) => /^en-GB/i.test(v.lang)) ||
             this.voices.find((v) => /^en-US/i.test(v.lang)) ||
             this.voices.find((v) => /^en\b/i.test(v.lang)) ||
             null;
    }

    speak(text, opts = {}) {
      const lang = opts.lang || this.lang;
      const onEnd = opts.onEnd || null;
      if (this.muted) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 900);
        return false;
      }
      if (window.KiddoVoice) {
        return window.KiddoVoice.speak(text, {
          lang,
          rate: typeof opts.rate === "number" ? opts.rate : this.getSpeechRate(),
          pitch: typeof opts.pitch === "number" ? opts.pitch : undefined,
          volume: 0.98,
          onEnd,
          fallbackMs: opts.fallbackMs || 2400,
        });
      }
      if (!("speechSynthesis" in window)) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 900);
        return false;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang === "hi" ? "hi-IN" : "en-IN";
        const voice = this.pickVoice(lang);
        if (voice) u.voice = voice;
        u.rate = opts.rate || this.getSpeechRate();
        u.pitch = opts.pitch || 1.02;
        u.volume = 0.98;

        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (onEnd) onEnd();
        };
        u.onend = done;
        u.onerror = done;
        // Safety fallback if a browser drops onend
        const guardMs = Math.max(2200, (opts.fallbackMs || 2400) + 1200);
        setTimeout(done, guardMs);

        window.speechSynthesis.speak(u);
        return true;
      } catch (e) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 900);
        return false;
      }
    }
  }

  window.twAudio = new TableWorldAudio();
})();
