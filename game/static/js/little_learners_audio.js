/**
 * Little Learners (Ages 2–5) – Local Neural Voice + Web Audio SFX Engine
 * Plays studio-quality pre-generated local MP3 clips (zero external requests, zero API keys).
 * Falls back gracefully to an improved natural Web Speech API voice if a clip is missing.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "little_learners_settings_v1";

  function normPhrase(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  class LittleLearnersAudio {
    constructor() {
      this.ctx = null;
      this.voiceEnabled = true;
      this.sfxEnabled = true;
      this.rate = 0.92;
      this.preferredVoice = null;
      this.audioBase = (document.body && document.body.dataset.audioBase) || "/static/audio/little_learners/";
      this.audioMap = window.LL_AUDIO_MAP || {};
      this.clipCache = new Map();
      this.currentAudio = null;
      this.seqToken = 0;
      this._loadSettings();
      this._initVoices();
    }

    _refreshMap() {
      if (!this.audioMap || !Object.keys(this.audioMap).length) {
        this.audioMap = window.LL_AUDIO_MAP || {};
      }
      if (document.body && document.body.dataset.audioBase) {
        this.audioBase = document.body.dataset.audioBase;
      }
    }

    _loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.voiceEnabled === "boolean") this.voiceEnabled = parsed.voiceEnabled;
        if (typeof parsed.sfxEnabled === "boolean") this.sfxEnabled = parsed.sfxEnabled;
        if (typeof parsed.rate === "number" && parsed.rate >= 0.6 && parsed.rate <= 1.2) {
          this.rate = parsed.rate;
        }
      } catch (e) {}
    }

    saveSettings() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            voiceEnabled: this.voiceEnabled,
            sfxEnabled: this.sfxEnabled,
            rate: this.rate,
          })
        );
      } catch (e) {}
    }

    _initVoices() {
      if (window.KiddoVoice) {
        window.KiddoVoice.onReady(() => {
          this.preferredVoice = window.KiddoVoice.pickVoice("en");
        });
        this.preferredVoice = window.KiddoVoice.pickVoice("en");
        return;
      }
      if (!("speechSynthesis" in window)) return;
      const pick = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        if (!voices.length) return;
        // Prefer natural/neural human-sounding Indian English voices for fallback
        const score = (v) => {
          const lang = (v.lang || "").toLowerCase();
          const name = (v.name || "").toLowerCase();
          if (!lang.startsWith("en")) return -100;
          let s = 1;
          if (lang.startsWith("en-in")) s += 60;
          if (name.includes("online (natural)") || name.includes("neural")) s += 40;
          if (name.includes("neerja") || name.includes("ananya") || name.includes("kavya") || name.includes("veena") || name.includes("lekha") || name.includes("heera")) s += 35;
          if (name.includes("emma") || name.includes("ana") || name.includes("jenny") || name.includes("ava")) s += 20;
          if (name.includes("aria") || name.includes("sonia") || name.includes("libby") || name.includes("maisie")) s += 16;
          if (name.includes("google uk english female") || name.includes("google us english")) s += 14;
          if (name.includes("samantha") || name.includes("karen") || name.includes("moira")) s += 12;
          if (name.includes("david") || name.includes("mark") || name.includes("ravi")) s -= 15;
          return s;
        };
        const sorted = voices.slice().sort((a, b) => score(b) - score(a));
        if (score(sorted[0]) > 0) this.preferredVoice = sorted[0];
      };
      pick();
      if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
        window.speechSynthesis.onvoiceschanged = pick;
      }
    }

    ensureCtx() {
      if (!this.sfxEnabled) return null;
      if (!this.ctx) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        try {
          this.ctx.resume();
        } catch (e) {}
      }
      return this.ctx;
    }

    stopSpeech() {
      this.seqToken += 1;
      if (this.currentAudio) {
        try {
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        } catch (e) {}
        this.currentAudio = null;
      }
      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    }

    _getClipUrl(text) {
      this._refreshMap();
      const key = normPhrase(text);
      const fname = this.audioMap[key];
      if (!fname) return null;
      return this.audioBase + fname;
    }

    _getPlaybackRate() {
      // Gentle = 0.88x (warm & clear), Normal = 1.0x (original natural neural speed)
      return this.rate < 0.85 ? 0.88 : 1.0;
    }

    _playClip(url, token) {
      return new Promise((resolve) => {
        if (token !== this.seqToken || !this.voiceEnabled) {
          resolve(false);
          return;
        }
        let audio = this.clipCache.get(url);
        if (!audio) {
          audio = new Audio(url);
          audio.preload = "auto";
          this.clipCache.set(url, audio);
        }
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
        audio.playbackRate = this._getPlaybackRate();
        if ("preservesPitch" in audio) audio.preservesPitch = true;
        if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
        audio.volume = 1.0;
        this.currentAudio = audio;

        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          audio.onended = null;
          audio.onerror = null;
          if (this.currentAudio === audio) this.currentAudio = null;
          resolve(ok);
        };
        audio.onended = () => done(true);
        audio.onerror = () => done(false);

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => done(false));
        }
      });
    }

    _speakBrowserFallback(text, token) {
      return new Promise((resolve) => {
        if (token !== this.seqToken || !this.voiceEnabled) {
          resolve(false);
          return;
        }
        if (window.KiddoVoice) {
          window.KiddoVoice.speak(text, {
            lang: "en",
            rate: this.rate < 0.85 ? 0.84 : 0.92,
            onEnd: () => resolve(true),
          });
          return;
        }
        if (!("speechSynthesis" in window)) {
          resolve(false);
          return;
        }
        try {
          const u = new SpeechSynthesisUtterance(String(text));
          u.lang = (this.preferredVoice && this.preferredVoice.lang) || "en-IN";
          if (this.preferredVoice) u.voice = this.preferredVoice;
          // Natural pitch (1.0) avoids robotic/metallic SAPI5 distortion
          u.rate = this.rate < 0.85 ? 0.84 : 0.92;
          u.pitch = 1.0;
          u.volume = 1.0;
          u.onend = () => resolve(true);
          u.onerror = () => resolve(false);
          window.speechSynthesis.speak(u);
        } catch (e) {
          resolve(false);
        }
      });
    }

    speak(text) {
      if (!this.voiceEnabled || !text) return;
      this.speakSequence([text]);
    }

    async speakSequence(parts) {
      if (!this.voiceEnabled || !Array.isArray(parts) || !parts.length) return;
      this.stopSpeech();
      const token = this.seqToken;

      for (let i = 0; i < parts.length; i++) {
        if (token !== this.seqToken || !this.voiceEnabled) return;
        const phrase = String(parts[i] || "").trim();
        if (!phrase) continue;

        const url = this._getClipUrl(phrase);
        let ok = false;
        if (url) {
          ok = await this._playClip(url, token);
        }
        if (!ok && token === this.seqToken) {
          await this._speakBrowserFallback(phrase, token);
        }
        if (i < parts.length - 1 && token === this.seqToken) {
          await new Promise((r) => setTimeout(r, 90));
        }
      }
    }

    tone(freqStart, freqEnd, type, duration, delay = 0, gainVal = 0.16) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.025, duration * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {}
    }

    noiseBurst(duration, filterFreq, delay = 0, gainVal = 0.1, filterType = "bandpass") {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(filterFreq, now);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + duration + 0.02);
      } catch (e) {}
    }

    playPop() {
      this.tone(360, 720, "sine", 0.09, 0, 0.13);
    }

    playGentleRetry() {
      this.tone(300, 230, "sine", 0.16, 0, 0.11);
    }

    playSuccess() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.tone(f, f * 1.01, "triangle", 0.24, i * 0.075, 0.17);
      });
    }

    playCelebrate() {
      const seq = [
        [523.25, 0, 0.16],
        [659.25, 0.12, 0.16],
        [783.99, 0.24, 0.18],
        [1046.5, 0.38, 0.32],
        [783.99, 0.54, 0.16],
        [1046.5, 0.68, 0.45],
      ];
      seq.forEach(([f, d, dur]) => this.tone(f, f, "triangle", dur, d, 0.18));
    }

    playAnimalSound(animalId) {
      if (!this.sfxEnabled) return;
      switch (animalId) {
        case "cow":
          this.tone(175, 145, "sawtooth", 0.55, 0, 0.11);
          this.tone(145, 125, "triangle", 0.55, 0, 0.12);
          break;
        case "dog":
          this.tone(420, 240, "sawtooth", 0.12, 0, 0.1);
          this.tone(460, 220, "sawtooth", 0.14, 0.18, 0.1);
          break;
        case "cat":
          this.tone(580, 760, "sine", 0.22, 0, 0.14);
          this.tone(760, 480, "sine", 0.26, 0.2, 0.14);
          break;
        case "duck":
          this.tone(490, 360, "sawtooth", 0.14, 0, 0.09);
          this.tone(470, 340, "sawtooth", 0.14, 0.2, 0.09);
          break;
        case "lion":
          this.noiseBurst(0.55, 240, 0, 0.18, "lowpass");
          this.tone(150, 95, "sawtooth", 0.5, 0, 0.1);
          break;
        case "sheep":
          for (let i = 0; i < 4; i++) {
            this.tone(360 + (i % 2) * 35, 340, "triangle", 0.1, i * 0.095, 0.14);
          }
          break;
        case "pig":
          this.tone(240, 175, "sawtooth", 0.14, 0, 0.09);
          this.tone(265, 185, "sawtooth", 0.15, 0.18, 0.09);
          break;
        case "frog":
          this.tone(180, 300, "triangle", 0.12, 0, 0.15);
          this.tone(190, 320, "triangle", 0.12, 0.16, 0.15);
          break;
        case "elephant":
          this.tone(420, 880, "sawtooth", 0.3, 0, 0.1);
          this.tone(880, 620, "sawtooth", 0.3, 0.28, 0.09);
          break;
        case "rooster":
          this.tone(540, 880, "triangle", 0.16, 0, 0.14);
          this.tone(720, 620, "triangle", 0.12, 0.18, 0.12);
          this.tone(680, 960, "triangle", 0.26, 0.32, 0.14);
          break;
        case "horse":
          this.tone(620, 420, "sawtooth", 0.14, 0, 0.08);
          this.tone(720, 460, "sawtooth", 0.14, 0.15, 0.08);
          this.tone(600, 340, "sawtooth", 0.22, 0.3, 0.08);
          break;
        case "monkey":
          this.tone(680, 980, "sine", 0.11, 0, 0.14);
          this.tone(620, 920, "sine", 0.11, 0.13, 0.14);
          this.tone(880, 520, "sine", 0.14, 0.26, 0.14);
          break;
        default:
          this.playPop();
      }
    }

    playVehicleSound(vehicleId) {
      if (!this.sfxEnabled) return;
      switch (vehicleId) {
        case "car":
          this.tone(440, 440, "triangle", 0.14, 0, 0.16);
          this.tone(440, 440, "triangle", 0.16, 0.2, 0.16);
          break;
        case "bus":
          this.tone(240, 235, "sawtooth", 0.28, 0, 0.1);
          this.tone(295, 290, "sawtooth", 0.28, 0, 0.08);
          break;
        case "train":
          this.tone(520, 515, "triangle", 0.24, 0, 0.14);
          this.tone(650, 645, "triangle", 0.24, 0, 0.1);
          this.noiseBurst(0.14, 1600, 0.32, 0.08);
          this.noiseBurst(0.14, 1600, 0.5, 0.08);
          break;
        case "plane":
          this.noiseBurst(0.65, 900, 0, 0.12, "bandpass");
          this.tone(220, 340, "sine", 0.55, 0, 0.07);
          break;
        case "bicycle":
          this.tone(1320, 1320, "sine", 0.18, 0, 0.12);
          this.tone(1760, 1760, "sine", 0.22, 0.08, 0.1);
          this.tone(1320, 1320, "sine", 0.18, 0.24, 0.12);
          break;
        case "firetruck":
        case "police":
          this.tone(620, 880, "sine", 0.26, 0, 0.13);
          this.tone(880, 620, "sine", 0.26, 0.26, 0.13);
          break;
        case "boat":
          this.tone(165, 160, "triangle", 0.34, 0, 0.18);
          this.tone(220, 215, "triangle", 0.34, 0, 0.12);
          break;
        case "helicopter":
          for (let i = 0; i < 6; i++) {
            this.noiseBurst(0.06, 480, i * 0.09, 0.12, "lowpass");
          }
          break;
        case "rocket":
          this.noiseBurst(0.65, 650, 0, 0.14, "lowpass");
          this.tone(240, 920, "sine", 0.62, 0, 0.09);
          break;
        default:
          this.playPop();
      }
    }

    isAnySoundOn() {
      return this.voiceEnabled || this.sfxEnabled;
    }

    toggleAll() {
      const next = !this.isAnySoundOn();
      this.voiceEnabled = next;
      this.sfxEnabled = next;
      if (!next) this.stopSpeech();
      this.saveSettings();
      return next;
    }
  }

  window.llAudio = new LittleLearnersAudio();
})();
