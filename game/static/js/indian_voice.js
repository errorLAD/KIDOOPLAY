/**
 * KiddoPlay – Global Indian Voice & Audio Learning Engine (window.KiddoVoice)
 * Designed for Indian children aged 2–12 years.
 *
 * Features:
 *  - Studio-quality pre-generated local Indian Neural MP3 clips:
 *      • English (en-IN): Neerja Expressive Neural (warm, soft, kindergarten teacher)
 *      • Hindi (hi-IN): Swara Neural (gentle, clear, affectionate)
 *    + zero-duplication reuse of Little Learners neural clips (A–Z, 1–20, A-for-X)
 *  - Graceful natural Web Speech API fallback for dynamic/unmapped text
 *  - Optional soft warm celesta chime ("Soft Warm Vibe") for cozy preschool feel
 *  - Parent-configurable language: Indian English (default), Hindi, or Bilingual (EN + HI)
 *  - Age-based speaking speed (2–5 & UKG slow/gentle, 6–9 clear/moderate, 9–12 natural)
 *  - Authentic Indian classroom maths pronunciation ("Two ones are two", "दो दूनी चार")
 *  - Clear alphabet & spelling narration ("C... A... T... Cat.") with letter highlight callbacks
 *  - Overlap prevention, audio ducking hooks, mobile first-gesture unlock, page-exit cleanup
 *  - Built-in parent Voice Settings modal
 *
 * 100% free, zero paid APIs, zero external runtime requests, Vercel static compatible.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "kiddoplay_voice_settings_v1";
  const MODAL_ID = "kpVoiceModal";

  const INDIAN_FEMALE_NEURAL = [
    "neerja", "ananya", "kavya", "aashi", "swara", "aditi", "raveena",
    "meera", "shruti", "nisha", "priya", "veena", "lekha", "heera",
  ];
  const GLOBAL_FEMALE_NEURAL = [
    "aria", "jenny", "emma", "ava", "ana", "sonia", "libby", "maisie",
    "samantha", "karen", "moira", "tessa", "serena", "fiona",
    "google uk english female", "google us english",
  ];
  const MALE_OR_HARSH_HINTS = [
    "david", "mark", "george", "richard", "james", "ravi", "prabhat",
    "hemant", "madhur", "rishi", "daniel", "alex", "fred", "albert",
  ];

  const AGE_RATES = {
    "2-5": 0.80,
    "6-9": 0.90,
    "9-12": 0.98,
  };
  const CLIP_AGE_RATES = {
    "2-5": 0.90,
    "6-9": 0.98,
    "9-12": 1.04,
  };

  function normClipKey(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[!.?,।…]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function resolveClipPath(base, relFile) {
    if (!relFile) return null;
    if (/^(?:https?:)?\//.test(relFile)) return relFile;
    const b = String(base || "/static/audio/voice/").replace(/\/?$/, "/");
    if (relFile.startsWith("../")) {
      const parent = b.replace(/[^/]+\/$/, "");
      return parent + relFile.slice(3);
    }
    return b + relFile;
  }

  const ENCOURAGE_OK_EN = [
    "Very good!",
    "Well done, little champion!",
    "Wow! That's correct!",
    "Wonderful! Keep going.",
    "You are doing really well!",
  ];
  const ENCOURAGE_OK_HI = [
    "बहुत बढ़िया!",
    "शाबाश!",
    "वाह! बिल्कुल सही!",
    "तुम बहुत अच्छा कर रहे हो!",
  ];
  const ENCOURAGE_TRY_EN = [
    "Great try! Let's try again.",
    "Nice effort! You can do it.",
    "Good try! Let's learn together.",
  ];
  const ENCOURAGE_TRY_HI = [
    "कोई बात नहीं, फिर से कोशिश करो।",
    "अच्छी कोशिश! अगला सवाल करते हैं।",
  ];

  // English number words (0–100) for clear, natural classroom reading
  const EN_ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
  ];
  const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const EN_MULT_WORDS = {
    1: "ones", 2: "twos", 3: "threes", 4: "fours", 5: "fives",
    6: "sixes", 7: "sevens", 8: "eights", 9: "nines", 10: "tens",
    11: "elevens", 12: "twelves",
  };

  // Authentic Hindi table multiplier chant words
  const HI_NUM_WORDS = {
    0: "शून्य", 1: "एक", 2: "दो", 3: "तीन", 4: "चार", 5: "पाँच",
    6: "छह", 7: "सात", 8: "आठ", 9: "नौ", 10: "दस",
    11: "ग्यारह", 12: "बारह", 13: "तेरह", 14: "चौदह", 15: "पंद्रह",
    16: "सोलह", 17: "सत्रह", 18: "अठारह", 19: "उन्नीस", 20: "बीस",
  };
  const HI_MULT_CHANTS = {
    1: "एकम", 2: "दूनी", 3: "तिया", 4: "चौके", 5: "पंजे",
    6: "छक्के", 7: "सत्ते", 8: "अट्टे", 9: "नम्मे", 10: "दहाम",
  };

  function numToEn(n) {
    const x = parseInt(n, 10);
    if (Number.isNaN(x)) return String(n);
    if (x < 0) return "minus " + numToEn(-x);
    if (x < 20) return EN_ONES[x];
    if (x < 100) {
      const t = EN_TENS[Math.floor(x / 10)];
      const r = x % 10;
      return r ? `${t} ${EN_ONES[r]}` : t;
    }
    return String(x);
  }

  function numToHi(n) {
    const x = parseInt(n, 10);
    if (Number.isNaN(x)) return String(n);
    return HI_NUM_WORDS[x] || String(x);
  }

  function cap(str) {
    const s = String(str || "");
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function pickRand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function isNeuralVoice(v) {
    const n = String((v && v.name) || "").toLowerCase();
    return (
      n.includes("online (natural)") ||
      n.includes("natural") ||
      n.includes("neural") ||
      n.includes("wavenet") ||
      n.includes("enhanced") ||
      n.includes("premium") ||
      n.includes("google ")
    );
  }

  function scoreEnglishVoice(v) {
    const lang = String((v && v.lang) || "").toLowerCase();
    const name = String((v && v.name) || "").toLowerCase();
    if (!lang.startsWith("en")) return -1000;
    let s = 10;
    if (lang.startsWith("en-in")) s += 90;
    else if (lang === "en-gb") s += 16;
    else if (lang === "en-us") s += 12;
    if (isNeuralVoice(v)) s += 55;
    if (name.includes("online (natural)") || name.includes("neural")) s += 25;
    if (INDIAN_FEMALE_NEURAL.some((k) => name.includes(k))) s += 45;
    else if (GLOBAL_FEMALE_NEURAL.some((k) => name.includes(k))) s += 24;
    if (name.includes("female")) s += 16;
    if (name.includes("google") && lang.startsWith("en-in")) s += 30;
    if (MALE_OR_HARSH_HINTS.some((k) => name.includes(k))) s -= 28;
    if (name.includes("compact")) s -= 20;
    if (v && v.localService === false && isNeuralVoice(v)) s += 8;
    return s;
  }

  function scoreHindiVoice(v) {
    const lang = String((v && v.lang) || "").toLowerCase();
    const name = String((v && v.name) || "").toLowerCase();
    if (!lang.startsWith("hi")) return -1000;
    let s = 20;
    if (lang.startsWith("hi-in")) s += 80;
    if (isNeuralVoice(v)) s += 55;
    if (INDIAN_FEMALE_NEURAL.some((k) => name.includes(k))) s += 45;
    if (name.includes("google हिन्दी") || name.includes("google hindi")) s += 35;
    if (name.includes("female")) s += 16;
    if (MALE_OR_HARSH_HINTS.some((k) => name.includes(k))) s -= 28;
    return s;
  }

  function loadSettings() {
    const defaults = {
      lang: "en",        // "en" | "hi" | "bilingual"
      ageBand: "6-9",    // "2-5" | "6-9" | "9-12"
      speedScale: 1.0,   // 0.75 – 1.2
      volume: 0.92,      // 0.2 – 1.0
      muted: false,
      studioClips: true, // prefer natural pre-generated neural MP3 clips
      softVibe: true,    // gentle warm celesta chime before encouragement/victory
      voiceNameEn: "",
      voiceNameHi: "",
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const p = JSON.parse(raw);
      return {
        lang: ["en", "hi", "bilingual"].includes(p.lang) ? p.lang : defaults.lang,
        ageBand: ["2-5", "6-9", "9-12"].includes(p.ageBand) ? p.ageBand : defaults.ageBand,
        speedScale: typeof p.speedScale === "number" ? Math.max(0.7, Math.min(1.25, p.speedScale)) : defaults.speedScale,
        volume: typeof p.volume === "number" ? Math.max(0.15, Math.min(1.0, p.volume)) : defaults.volume,
        muted: Boolean(p.muted),
        studioClips: typeof p.studioClips === "boolean" ? p.studioClips : defaults.studioClips,
        softVibe: typeof p.softVibe === "boolean" ? p.softVibe : defaults.softVibe,
        voiceNameEn: typeof p.voiceNameEn === "string" ? p.voiceNameEn : "",
        voiceNameHi: typeof p.voiceNameHi === "string" ? p.voiceNameHi : "",
      };
    } catch (_) {
      return defaults;
    }
  }

  const engine = {
    voices: [],
    settings: loadSettings(),
    isSpeaking: false,
    unlocked: false,
    seqToken: 0,
    lastSpoken: null,
    currentAudio: null,
    clipCache: new Map(),
    _fallbackCtx: null,
    _listeners: [],
    _duckListeners: [],

    saveSettings() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      } catch (_) {}
      // Keep Table World mute state nicely aligned when muting globally
      if (window.twAudio && typeof window.twAudio.setMuted === "function" && this.settings.muted) {
        window.twAudio.setMuted(true);
      }
      this._syncSoundButtons();
    },

    _syncSoundButtons() {
      document.querySelectorAll("[data-kp-voice-toggle]").forEach((btn) => {
        btn.setAttribute("aria-pressed", this.settings.muted ? "false" : "true");
        btn.textContent = this.settings.muted ? "🔇 Voice Off" : "🎙️ Voice On";
      });
    },

    _setSpeaking(flag) {
      if (this.isSpeaking === flag) return;
      this.isSpeaking = flag;
      // Gently duck global sound effects while narration plays
      if (window.soundEngine && typeof window.soundEngine.setDucked === "function") {
        window.soundEngine.setDucked(flag);
      }
      if (window.twAudio && typeof window.twAudio.setDucked === "function") {
        window.twAudio.setDucked(flag);
      }
      this._duckListeners.forEach((fn) => {
        try { fn(flag); } catch (_) {}
      });
    },

    onSpeakingChange(cb) {
      if (typeof cb === "function") this._duckListeners.push(cb);
    },

    unlockAudio() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if ("speechSynthesis" in window && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (_) {}
      if (window.soundEngine && typeof window.soundEngine.init === "function") {
        try { window.soundEngine.init(); } catch (_) {}
      }
    },

    refreshVoices() {
      if (!("speechSynthesis" in window)) return [];
      try {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length) this.voices = list;
      } catch (_) {}
      return this.voices;
    },

    hasHindiVoice() {
      const list = this.voices.length ? this.voices : this.refreshVoices();
      return list.some((v) => /^hi\b/i.test(v.lang || ""));
    },

    getPreferredLang() {
      return this.settings.lang === "hi" ? "hi" : "en";
    },

    getComputedRate(overrideRate, voice) {
      if (typeof overrideRate === "number") {
        return Math.max(0.6, Math.min(1.25, overrideRate));
      }
      const base = AGE_RATES[this.settings.ageBand] || 0.90;
      const neuralBonus = voice && isNeuralVoice(voice) ? 0.04 : 0;
      return Math.max(0.62, Math.min(1.2, (base + neuralBonus) * this.settings.speedScale));
    },

    pickVoice(lang = "en") {
      const list = this.voices.length ? this.voices : this.refreshVoices();
      if (!list.length) return null;

      // Respect explicit parent selection first
      const preferredName = lang === "hi" ? this.settings.voiceNameHi : this.settings.voiceNameEn;
      if (preferredName) {
        const found = list.find((v) => v.name === preferredName);
        if (found) return found;
      }

      if (lang === "hi") {
        const hiSorted = list.slice().sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
        if (scoreHindiVoice(hiSorted[0]) > 0) return hiSorted[0];
      }

      const enSorted = list.slice().sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
      return scoreEnglishVoice(enSorted[0]) > 0 ? enSorted[0] : null;
    },

    onReady(cb) {
      if (typeof cb !== "function") return;
      this._listeners.push(cb);
      if (this.voices.length) {
        try { cb(this.voices); } catch (_) {}
      }
    },

    hasStudioClips() {
      return Boolean(window.KP_VOICE_MAP && Object.keys(window.KP_VOICE_MAP).length > 0);
    },

    _getClipUrl(text) {
      if (!this.settings.studioClips) return null;
      const key = normClipKey(text);
      if (!key) return null;
      if (window.KP_VOICE_MAP && window.KP_VOICE_MAP[key]) {
        return resolveClipPath(window.KP_VOICE_BASE || "/static/audio/voice/", window.KP_VOICE_MAP[key]);
      }
      if (window.LL_AUDIO_MAP) {
        const llRaw = String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
        const llFile = window.LL_AUDIO_MAP[llRaw] || window.LL_AUDIO_MAP[key] || window.LL_AUDIO_MAP[key + "!"];
        if (llFile) {
          return resolveClipPath("/static/audio/little_learners/", llFile);
        }
      }
      return null;
    },

    getClipPlaybackRate(overrideRate) {
      if (typeof overrideRate === "number") {
        return Math.max(0.75, Math.min(1.22, overrideRate));
      }
      const base = CLIP_AGE_RATES[this.settings.ageBand] || 0.98;
      return Math.max(0.78, Math.min(1.22, base * this.settings.speedScale));
    },

    _playWarmChime(mood = "warm") {
      if (!this.settings.softVibe || this.settings.muted) return;
      if (window.soundEngine && typeof window.soundEngine.playSoftSparkle === "function") {
        try { window.soundEngine.playSoftSparkle(mood); } catch (_) {}
        return;
      }
      // Minimal built-in soft sine chime when sound_engine.js isn't loaded on this page
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!this._fallbackCtx) this._fallbackCtx = new AC();
        const ctx = this._fallbackCtx;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const freqs = mood === "happy" ? [523.25, 659.25] : mood === "gentle" ? [392.0, 440.0] : [587.33, 783.99];
        const peak = 0.05 * this.settings.volume;
        freqs.forEach((f, idx) => {
          const now = ctx.currentTime + idx * 0.06;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(Math.max(0.0002, peak), now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        });
      } catch (_) {}
    },

    _playClip(url, opts, token) {
      return new Promise((resolve) => {
        if (token !== this.seqToken || this.settings.muted || !url) {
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
        } catch (_) {}

        audio.playbackRate = this.getClipPlaybackRate(opts.clipRate);
        if ("preservesPitch" in audio) audio.preservesPitch = true;
        if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
        audio.volume = typeof opts.volume === "number" ? Math.max(0.1, Math.min(1, opts.volume)) : this.settings.volume;
        this.currentAudio = audio;

        let settled = false;
        let guardTimer = null;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          if (guardTimer) clearTimeout(guardTimer);
          audio.onended = null;
          audio.onerror = null;
          if (this.currentAudio === audio) this.currentAudio = null;
          resolve(ok);
        };
        audio.onended = () => done(true);
        audio.onerror = () => done(false);
        guardTimer = setTimeout(() => done(false), 12000);

        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => done(false));
        }
      });
    },

    stop() {
      this.seqToken += 1;
      if (this.currentAudio) {
        try {
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        } catch (_) {}
        this.currentAudio = null;
      }
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      this._setSpeaking(false);
    },

    replay() {
      if (this.lastSpoken) {
        this.speak(this.lastSpoken.text, this.lastSpoken.opts);
      }
    },

    async _speakOnce(text, opts, token) {
      if (token !== this.seqToken || this.settings.muted || !text) return false;

      // 1. Try studio-quality pre-generated Indian Neural MP3 clip first!
      const clipUrl = this._getClipUrl(text);
      if (clipUrl) {
        const played = await this._playClip(clipUrl, opts, token);
        if (played || token !== this.seqToken) return played;
      }

      // 2. Graceful fallback to best available browser neural voice
      return new Promise((resolve) => {
        if (token !== this.seqToken || this.settings.muted || !("speechSynthesis" in window)) {
          resolve(false);
          return;
        }
        const lang = opts.lang === "hi" ? "hi" : "en";
        const voice = this.pickVoice(lang);
        const neural = voice ? isNeuralVoice(voice) : false;

        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          const u = new SpeechSynthesisUtterance(String(text));
          if (voice) {
            u.voice = voice;
            u.lang = voice.lang || (lang === "hi" ? "hi-IN" : "en-IN");
          } else {
            u.lang = lang === "hi" ? "hi-IN" : "en-IN";
          }
          u.rate = this.getComputedRate(opts.rate, voice);
          // Warm, gentle, teacher-like pitch (never cartoonish or harsh)
          u.pitch = typeof opts.pitch === "number" ? opts.pitch : (neural ? 1.02 : 1.0);
          u.volume = typeof opts.volume === "number" ? Math.min(1, opts.volume) : this.settings.volume;

          let finished = false;
          let guardTimer = null;
          const done = (ok) => {
            if (finished) return;
            finished = true;
            if (guardTimer) clearTimeout(guardTimer);
            resolve(ok);
          };
          u.onend = () => done(true);
          u.onerror = () => done(false);

          const approxMs = Math.max(2000, String(text).length * 105 + 1400);
          guardTimer = setTimeout(() => done(false), Math.max(approxMs, (opts.fallbackMs || 2200) + 1000));

          window.speechSynthesis.speak(u);
        } catch (_) {
          resolve(false);
        }
      });
    },

    speak(text, opts = {}) {
      const onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;
      const canPlay = Boolean(this._getClipUrl(text)) || ("speechSynthesis" in window);
      if (!text || this.settings.muted || !canPlay) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 600);
        return false;
      }

      // Check global classroom mute button if present
      if (window.soundEngine && window.soundEngine.enabled === false && !opts.ignoreGlobalMute) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 600);
        return false;
      }

      this.stop();
      const token = this.seqToken;
      this.lastSpoken = { text, opts: { ...opts, onEnd: null } };
      this._setSpeaking(true);
      if (opts.chime) this._playWarmChime(opts.chime);

      this._speakOnce(text, opts, token).then((ok) => {
        if (token === this.seqToken) {
          this._setSpeaking(false);
          if (onEnd) onEnd(ok);
        }
      });
      return true;
    },

    async speakSequence(items, opts = {}) {
      const canPlay = this.hasStudioClips() || ("speechSynthesis" in window);
      if (!Array.isArray(items) || !items.length || this.settings.muted || !canPlay) {
        if (typeof opts.onEnd === "function") setTimeout(opts.onEnd, 400);
        return false;
      }
      if (window.soundEngine && window.soundEngine.enabled === false && !opts.ignoreGlobalMute) {
        if (typeof opts.onEnd === "function") setTimeout(opts.onEnd, 400);
        return false;
      }

      this.stop();
      const token = this.seqToken;
      this._setSpeaking(true);
      if (opts.chime) this._playWarmChime(opts.chime);

      for (let i = 0; i < items.length; i++) {
        if (token !== this.seqToken || this.settings.muted) break;
        const item = typeof items[i] === "string" ? { text: items[i], lang: opts.lang || "en" } : items[i];
        if (!item || !item.text) continue;
        if (typeof opts.onStep === "function") {
          try { opts.onStep(i, item); } catch (_) {}
        }
        await this._speakOnce(item.text, { ...opts, ...item, onEnd: null }, token);
        const pauseMs = typeof item.pauseMs === "number" ? item.pauseMs : (opts.pauseMs || 180);
        if (i < items.length - 1 && pauseMs > 0 && token === this.seqToken) {
          await new Promise((r) => setTimeout(r, pauseMs));
        }
      }

      if (token === this.seqToken) {
        this._setSpeaking(false);
        if (typeof opts.onEnd === "function") opts.onEnd();
      }
      return true;
    },

    // ── Indian Classroom Maths Pronunciation ──────────────────────────
    formatTableRow(n, m, ans, lang = "en") {
      if (lang === "hi") {
        const wN = numToHi(n);
        const wAns = numToHi(ans);
        const chant = HI_MULT_CHANTS[m] || `${numToHi(m)} बराबर`;
        return `${wN} ${chant} ${wAns}।`;
      }
      const mWord = EN_MULT_WORDS[m] || numToEn(m);
      return `${cap(numToEn(n))} ${mWord} are ${numToEn(ans)}.`;
    },

    speakTableRow(n, m, ans, opts = {}) {
      const mode = opts.lang || this.settings.lang;
      if (mode === "bilingual") {
        return this.speakSequence([
          { text: this.formatTableRow(n, m, ans, "en"), lang: "en", pauseMs: 260 },
          { text: this.formatTableRow(n, m, ans, "hi"), lang: "hi" },
        ], opts);
      }
      return this.speak(this.formatTableRow(n, m, ans, mode), { ...opts, lang: mode });
    },

    formatMathPrompt(prompt, lang = "en") {
      const raw = String(prompt || "").replace(/=\s*\?|\?/g, "").trim();
      // Match simple binary math prompt: e.g. "2 + 3", "12 − 5", "4 × 3", "12 ÷ 3"
      const m = raw.match(/^\s*(-?\d+)\s*([+\-−×x*÷/])\s*(-?\d+)\s*$/);
      if (!m) return raw;
      const a = parseInt(m[1], 10);
      const op = m[2];
      const b = parseInt(m[3], 10);

      if (lang === "hi") {
        const wa = numToHi(a);
        const wb = numToHi(b);
        if (op === "+") return `${wa} और ${wb} कितने होते हैं?`;
        if (op === "-" || op === "−") return `${wa} में से ${wb} घटाओ।`;
        if (op === "×" || op === "x" || op === "*") return `${wa} गुणा ${wb} कितना होता है?`;
        if (op === "÷" || op === "/") return `${wa} को ${wb} से भाग दो।`;
      }
      const ea = cap(numToEn(a));
      const eb = numToEn(b);
      if (op === "+") return `${ea} plus ${eb}.`;
      if (op === "-" || op === "−") return `${ea} minus ${eb}.`;
      if (op === "×" || op === "x" || op === "*") return `${ea} times ${eb}.`;
      if (op === "÷" || op === "/") return `${ea} divided by ${eb}.`;
      return raw;
    },

    speakMath(prompt, opts = {}) {
      const mode = opts.lang || this.settings.lang;
      const prefix = opts.prefix ? `${opts.prefix}. ` : "";
      if (mode === "bilingual") {
        return this.speakSequence([
          { text: prefix + this.formatMathPrompt(prompt, "en"), lang: "en", pauseMs: 240 },
          { text: this.formatMathPrompt(prompt, "hi"), lang: "hi" },
        ], opts);
      }
      return this.speak(prefix + this.formatMathPrompt(prompt, mode), { ...opts, lang: mode });
    },

    // ── Alphabet & Spelling Narration ("C... A... T... Cat.") ─────────
    speakLetterFor(letter, word, opts = {}) {
      const text = `${String(letter).toUpperCase()} for ${word}.`;
      return this.speak(text, { ...opts, lang: "en", rate: opts.rate || Math.min(0.88, this.getComputedRate()) });
    },

    speakSpelling(word, opts = {}) {
      const clean = String(word || "").trim().toUpperCase();
      if (!clean) return false;
      const parts = clean.split("").map((ch, idx) => ({
        text: ch,
        lang: "en",
        rate: 0.76,
        pauseMs: idx === clean.length - 1 ? 360 : 240,
      }));
      parts.push({
        text: clean.charAt(0) + clean.slice(1).toLowerCase() + ".",
        lang: "en",
        rate: this.getComputedRate(),
        pauseMs: 0,
      });
      return this.speakSequence(parts, {
        ...opts,
        onStep: typeof opts.onLetter === "function" ? (i) => opts.onLetter(i, i < clean.length) : undefined,
      });
    },

    // ── Friendly Varied Encouragement ─────────────────────────────────
    encourage(kind = "correct", opts = {}) {
      const mode = opts.lang || this.settings.lang;
      const isOk = kind === "correct";
      const enText = pickRand(isOk ? ENCOURAGE_OK_EN : ENCOURAGE_TRY_EN);
      const hiText = pickRand(isOk ? ENCOURAGE_OK_HI : ENCOURAGE_TRY_HI);
      const chime = isOk ? "happy" : "gentle";

      if (mode === "bilingual") {
        return this.speakSequence([
          { text: enText, lang: "en", pauseMs: 220 },
          { text: hiText, lang: "hi" },
        ], { chime, ...opts });
      }
      return this.speak(mode === "hi" ? hiText : enText, { chime, ...opts, lang: mode });
    },

    getSelectedVoiceInfo(lang = "en") {
      const v = this.pickVoice(lang);
      return v ? { name: v.name, lang: v.lang, neural: isNeuralVoice(v) } : null;
    },

    // ── Parent Voice Settings Modal ───────────────────────────────────
    openSettings() {
      this.unlockAudio();
      let modal = document.getElementById(MODAL_ID);
      if (!modal) {
        modal = this._buildSettingsModal();
        document.body.appendChild(modal);
      }
      this._populateSettingsModal(modal);
      modal.hidden = false;
      modal.classList.add("is-open");
    },

    closeSettings() {
      const modal = document.getElementById(MODAL_ID);
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.hidden = true;
    },

    _buildSettingsModal() {
      const modal = document.createElement("div");
      modal.id = MODAL_ID;
      modal.className = "kp-voice-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "kpVoiceTitle");
      modal.hidden = true;
      modal.innerHTML = `
        <div class="kp-voice-card">
          <div class="kp-voice-head">
            <h2 id="kpVoiceTitle">🎙️ Teacher Voice Settings</h2>
            <button type="button" class="kp-voice-close" id="kpVoiceCloseBtn" aria-label="Close voice settings">✕</button>
          </div>
          <p class="kp-voice-sub">Choose a sweet, natural Indian teacher voice, speed, and soft chime vibe for your child.</p>
          <div class="kp-voice-badge" id="kpVoiceBadge">✨ Natural Studio Voice (Neerja &amp; Swara)</div>

          <label class="kp-voice-field">
            <span>Language Mode</span>
            <select id="kpVoiceLang">
              <option value="en">Indian English (Default)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="bilingual">Bilingual (English + Hindi)</option>
            </select>
          </label>

          <label class="kp-voice-field">
            <span>Age-Based Speaking Speed</span>
            <select id="kpVoiceAge">
              <option value="2-5">Ages 2–5 &amp; UKG (Slow &amp; Gentle)</option>
              <option value="6-9">Ages 6–9 (Clear &amp; Moderate)</option>
              <option value="9-12">Ages 9–12 (Natural Speed)</option>
            </select>
          </label>

          <label class="kp-voice-toggle-row">
            <span>🎙️ Soft Natural Studio Voice (Recommended)</span>
            <input type="checkbox" id="kpVoiceStudio" checked>
          </label>

          <label class="kp-voice-toggle-row">
            <span>✨ Soft Warm Chime &amp; Vibe</span>
            <input type="checkbox" id="kpVoiceVibe" checked>
          </label>

          <label class="kp-voice-field">
            <span>Fallback English Voice</span>
            <select id="kpVoiceSelectEn"></select>
          </label>

          <label class="kp-voice-field">
            <span>Fallback Hindi Voice</span>
            <select id="kpVoiceSelectHi"></select>
          </label>

          <label class="kp-voice-field">
            <span>Fine-Tune Speed: <strong id="kpVoiceSpeedVal">1.0×</strong></span>
            <input type="range" id="kpVoiceSpeed" min="0.75" max="1.20" step="0.05" value="1.0">
          </label>

          <label class="kp-voice-field">
            <span>Voice Volume: <strong id="kpVoiceVolVal">92%</strong></span>
            <input type="range" id="kpVoiceVol" min="20" max="100" step="5" value="92">
          </label>

          <div class="kp-voice-actions">
            <button type="button" class="kp-voice-btn primary" id="kpVoicePreviewBtn">🔊 Preview Voice</button>
            <button type="button" class="kp-voice-btn secondary" id="kpVoiceMuteBtn">Mute Voice</button>
          </div>
          <p class="kp-voice-note" id="kpVoiceInfo"></p>
        </div>
      `;

      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.closeSettings();
      });
      modal.querySelector("#kpVoiceCloseBtn").addEventListener("click", () => this.closeSettings());

      const langSel = modal.querySelector("#kpVoiceLang");
      const ageSel = modal.querySelector("#kpVoiceAge");
      const studioEl = modal.querySelector("#kpVoiceStudio");
      const vibeEl = modal.querySelector("#kpVoiceVibe");
      const enSel = modal.querySelector("#kpVoiceSelectEn");
      const hiSel = modal.querySelector("#kpVoiceSelectHi");
      const speedEl = modal.querySelector("#kpVoiceSpeed");
      const volEl = modal.querySelector("#kpVoiceVol");
      const speedVal = modal.querySelector("#kpVoiceSpeedVal");
      const volVal = modal.querySelector("#kpVoiceVolVal");
      const previewBtn = modal.querySelector("#kpVoicePreviewBtn");
      const muteBtn = modal.querySelector("#kpVoiceMuteBtn");

      const apply = () => {
        this.settings.lang = langSel.value;
        this.settings.ageBand = ageSel.value;
        this.settings.studioClips = studioEl ? studioEl.checked : true;
        this.settings.softVibe = vibeEl ? vibeEl.checked : true;
        this.settings.voiceNameEn = enSel.value;
        this.settings.voiceNameHi = hiSel.value;
        this.settings.speedScale = parseFloat(speedEl.value) || 1.0;
        this.settings.volume = (parseInt(volEl.value, 10) || 92) / 100;
        speedVal.textContent = `${this.settings.speedScale.toFixed(2)}×`;
        volVal.textContent = `${Math.round(this.settings.volume * 100)}%`;
        this.saveSettings();
        this._updateInfoLine(modal);
      };

      [langSel, ageSel, studioEl, vibeEl, enSel, hiSel].forEach((el) => el && el.addEventListener("change", apply));
      [speedEl, volEl].forEach((el) => el.addEventListener("input", apply));

      previewBtn.addEventListener("click", () => {
        this.settings.muted = false;
        apply();
        muteBtn.textContent = "Mute Voice";
        if (this.settings.lang === "hi") {
          this.speak("नमस्ते! दो दूनी चार। बहुत बढ़िया, शाबाश!", { lang: "hi", chime: "warm", ignoreGlobalMute: true });
        } else if (this.settings.lang === "bilingual") {
          this.speakSequence([
            { text: "Hello little champion! Two twos are four. Very good!", lang: "en", pauseMs: 260 },
            { text: "दो दूनी चार। बहुत बढ़िया!", lang: "hi" },
          ], { chime: "warm", ignoreGlobalMute: true });
        } else {
          this.speak("Hello little champion! Two twos are four. Very good!", { lang: "en", chime: "warm", ignoreGlobalMute: true });
        }
      });

      muteBtn.addEventListener("click", () => {
        this.settings.muted = !this.settings.muted;
        if (this.settings.muted) this.stop();
        muteBtn.textContent = this.settings.muted ? "Unmute Voice" : "Mute Voice";
        this.saveSettings();
      });

      return modal;
    },

    _populateSettingsModal(modal) {
      this.refreshVoices();
      const langSel = modal.querySelector("#kpVoiceLang");
      const ageSel = modal.querySelector("#kpVoiceAge");
      const studioEl = modal.querySelector("#kpVoiceStudio");
      const vibeEl = modal.querySelector("#kpVoiceVibe");
      const enSel = modal.querySelector("#kpVoiceSelectEn");
      const hiSel = modal.querySelector("#kpVoiceSelectHi");
      const speedEl = modal.querySelector("#kpVoiceSpeed");
      const volEl = modal.querySelector("#kpVoiceVol");
      const speedVal = modal.querySelector("#kpVoiceSpeedVal");
      const volVal = modal.querySelector("#kpVoiceVolVal");
      const muteBtn = modal.querySelector("#kpVoiceMuteBtn");

      langSel.value = this.settings.lang;
      ageSel.value = this.settings.ageBand;
      if (studioEl) studioEl.checked = this.settings.studioClips;
      if (vibeEl) vibeEl.checked = this.settings.softVibe;
      speedEl.value = String(this.settings.speedScale);
      volEl.value = String(Math.round(this.settings.volume * 100));
      speedVal.textContent = `${this.settings.speedScale.toFixed(2)}×`;
      volVal.textContent = `${Math.round(this.settings.volume * 100)}%`;
      muteBtn.textContent = this.settings.muted ? "Unmute Voice" : "Mute Voice";

      const enVoices = this.voices
        .filter((v) => /^en\b/i.test(v.lang || ""))
        .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
      const hiVoices = this.voices
        .filter((v) => /^hi\b/i.test(v.lang || ""))
        .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));

      enSel.innerHTML = `<option value="">Auto (Best Indian Female Voice)</option>` +
        enVoices.map((v) => `<option value="${v.name.replace(/"/g, "&quot;")}">${v.name} (${v.lang})</option>`).join("");
      enSel.value = this.settings.voiceNameEn;

      hiSel.innerHTML = `<option value="">Auto (Best Hindi Voice)</option>` +
        hiVoices.map((v) => `<option value="${v.name.replace(/"/g, "&quot;")}">${v.name} (${v.lang})</option>`).join("");
      hiSel.value = this.settings.voiceNameHi;

      this._updateInfoLine(modal);
    },

    _updateInfoLine(modal) {
      const info = modal.querySelector("#kpVoiceInfo");
      const badge = modal.querySelector("#kpVoiceBadge");
      const studioActive = this.settings.studioClips && this.hasStudioClips();
      if (badge) {
        badge.textContent = studioActive
          ? "✨ Natural Studio Voice Active (Neerja & Swara)"
          : "Using Browser Device Voice Fallback";
        badge.style.background = studioActive ? "#dcfce7" : "#fef9c3";
        badge.style.borderColor = studioActive ? "#16a34a" : "#ca8a04";
        badge.style.color = studioActive ? "#166534" : "#854d0e";
      }
      if (!info) return;
      const en = this.getSelectedVoiceInfo("en");
      const hi = this.getSelectedVoiceInfo("hi");
      info.textContent = studioActive
        ? `Primary: Studio Neural MP3 (EN/HI) • Fallback EN: ${en ? en.name : "Default"}`
        : `Fallback EN: ${en ? en.name : "Default"} • Fallback HI: ${hi ? hi.name : "EN fallback"}`;
    },
  };

  // Init listeners, first-gesture unlock, and clean page-exit stop
  if ("speechSynthesis" in window) {
    const sync = () => {
      engine.refreshVoices();
      engine._listeners.forEach((fn) => {
        try { fn(engine.voices); } catch (_) {}
      });
    };
    sync();
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", sync);
    } else if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = sync;
    }
  }

  ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, () => engine.unlockAudio(), { once: true, passive: true });
  });

  window.addEventListener("pagehide", () => engine.stop());
  window.addEventListener("beforeunload", () => engine.stop());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) engine.stop();
  });

  // Declarative button support: [data-kp-voice-settings], [data-kp-voice-toggle], [data-kp-voice-replay]
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest("[data-kp-voice-settings]")) {
      engine.openSettings();
    } else if (t.closest("[data-kp-voice-toggle]")) {
      engine.settings.muted = !engine.settings.muted;
      if (engine.settings.muted) engine.stop();
      engine.saveSettings();
    } else if (t.closest("[data-kp-voice-replay]")) {
      engine.replay();
    }
  });

  window.KiddoVoice = engine;
})();
