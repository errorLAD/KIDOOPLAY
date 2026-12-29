/**
 * KiddoPlay – Shared Sweet & Clear Indian Voice Engine (English en-IN & Hindi hi-IN)
 * Picks the most natural, warm, child-friendly Indian female/neural voice available
 * on the user's device (Edge Neural, Google, Apple Veena/Lekha, Android, Windows),
 * with graceful fallback to the clearest natural female voice if en-IN isn't installed.
 * Zero external requests, zero paid APIs.
 */
(function () {
  "use strict";

  // High-quality warm/sweet Indian & neural female voice name hints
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

    // Strongly prefer Indian English (en-IN)
    if (lang === "en-in" || lang.startsWith("en-in")) s += 90;
    else if (lang === "en-gb") s += 16;
    else if (lang === "en-us") s += 12;

    // Strongly prefer neural / natural / enhanced voices over robotic SAPI5
    if (isNeuralVoice(v)) s += 55;
    if (name.includes("online (natural)") || name.includes("neural")) s += 25;

    // Sweet, warm Indian female voices
    if (INDIAN_FEMALE_NEURAL.some((k) => name.includes(k))) s += 45;
    else if (GLOBAL_FEMALE_NEURAL.some((k) => name.includes(k))) s += 24;

    if (name.includes("female")) s += 16;
    if (name.includes("google") && lang.startsWith("en-in")) s += 30;

    // Avoid robotic/deeper male defaults when sweeter voices exist
    if (MALE_OR_HARSH_HINTS.some((k) => name.includes(k))) s -= 28;
    if (name.includes("compact")) s -= 20;

    // Slight preference for online/local reliability
    if (v && v.localService === false && isNeuralVoice(v)) s += 8;

    return s;
  }

  function scoreHindiVoice(v) {
    const lang = String((v && v.lang) || "").toLowerCase();
    const name = String((v && v.name) || "").toLowerCase();
    if (!lang.startsWith("hi")) return -1000;

    let s = 20;
    if (lang === "hi-in" || lang.startsWith("hi-in")) s += 80;
    if (isNeuralVoice(v)) s += 55;
    if (INDIAN_FEMALE_NEURAL.some((k) => name.includes(k))) s += 45;
    if (name.includes("google हिन्दी") || name.includes("google hindi")) s += 35;
    if (name.includes("female")) s += 16;
    if (MALE_OR_HARSH_HINTS.some((k) => name.includes(k))) s -= 28;
    return s;
  }

  const engine = {
    voices: [],
    _listeners: [],

    refreshVoices() {
      if (!("speechSynthesis" in window)) return [];
      try {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length) {
          this.voices = list;
        }
      } catch (_) {}
      return this.voices;
    },

    hasHindiVoice() {
      const list = this.voices.length ? this.voices : this.refreshVoices();
      return list.some((v) => /^hi\b/i.test(v.lang || ""));
    },

    pickVoice(lang = "en") {
      const list = this.voices.length ? this.voices : this.refreshVoices();
      if (!list.length) return null;

      if (lang === "hi") {
        const hiSorted = list.slice().sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
        if (scoreHindiVoice(hiSorted[0]) > 0) return hiSorted[0];
        // Fall back to sweet Indian English voice if no Hindi voice is installed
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

    stop() {
      if (!("speechSynthesis" in window)) return;
      try { window.speechSynthesis.cancel(); } catch (_) {}
    },

    speak(text, opts = {}) {
      const onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;
      if (!text || !("speechSynthesis" in window)) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 700);
        return false;
      }

      const lang = opts.lang === "hi" ? "hi" : "en";
      const voice = this.pickVoice(lang);
      const neural = voice ? isNeuralVoice(voice) : false;

      // Gentle, clear, sweet pacing & natural pitch (avoid squeaky/metallic distortion)
      const defaultRate = neural ? 0.94 : 0.88;
      const defaultPitch = neural ? 1.02 : 1.0;

      try {
        window.speechSynthesis.cancel();
        // Resume in case Chrome silently paused speech synthesis
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const u = new SpeechSynthesisUtterance(String(text));
        if (voice) {
          u.voice = voice;
          u.lang = voice.lang || (lang === "hi" ? "hi-IN" : "en-IN");
        } else {
          u.lang = lang === "hi" ? "hi-IN" : "en-IN";
        }

        u.rate = typeof opts.rate === "number" ? opts.rate : defaultRate;
        u.pitch = typeof opts.pitch === "number" ? opts.pitch : defaultPitch;
        u.volume = typeof opts.volume === "number" ? opts.volume : 0.98;

        let finished = false;
        let guardTimer = null;
        const done = () => {
          if (finished) return;
          finished = true;
          if (guardTimer) clearTimeout(guardTimer);
          if (onEnd) onEnd();
        };

        u.onend = done;
        u.onerror = done;

        const approxMs = Math.max(2200, String(text).length * 95 + 1400);
        guardTimer = setTimeout(done, Math.max(approxMs, (opts.fallbackMs || 2400) + 1200));

        window.speechSynthesis.speak(u);
        return true;
      } catch (_) {
        if (onEnd) setTimeout(onEnd, opts.fallbackMs || 700);
        return false;
      }
    },

    getSelectedVoiceInfo(lang = "en") {
      const v = this.pickVoice(lang);
      return v ? { name: v.name, lang: v.lang, neural: isNeuralVoice(v) } : null;
    },
  };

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

  window.KiddoVoice = engine;
})();
