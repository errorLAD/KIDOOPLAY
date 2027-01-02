/**
 * KiddoPlay Sound Engine
 * Uses the Web Audio API for zero-latency, dependency-free classroom sound effects.
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.initialized = false;
        this.duckFactor = 1.0;
        
        // Load preference safely (reads legacy key once so existing users keep mute state)
        try {
            const saved = localStorage.getItem("kiddoplay_sound_enabled")
                ?? localStorage.getItem("mathtug_sound_enabled");
            if (saved !== null) {
                this.enabled = saved === "true";
            }
        } catch (e) {}
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.initialized = true;
        } catch (e) {
            console.warn("Web Audio not supported", e);
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        try {
            localStorage.setItem("kiddoplay_sound_enabled", this.enabled);
        } catch (e) {}
        return this.enabled;
    }

    setDucked(isDucked) {
        this.duckFactor = isDucked ? 0.28 : 1.0;
    }

    playTone(freq, type, duration, startTime = 0, gainVal = 0.2) {
        if (!this.enabled || !this.ctx) return;
        try {
            const now = this.ctx.currentTime + startTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const peak = Math.max(0.0002, gainVal * this.duckFactor);

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            // Soft 12ms attack ramp removes harsh digital clicks
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(peak, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.04, duration));

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + duration + 0.02);
        } catch (e) {}
    }

    playSoftSparkle(mood = "warm") {
        this.init();
        if (!this.enabled || !this.ctx) return;
        try {
            if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        } catch (e) {}
        // Cozy pentatonic celesta shimmer (ultra-soft, warm nursery vibe)
        const patterns = {
            happy: [
                { f: 523.25, t: 0, d: 0.22, g: 0.065 },   // C5
                { f: 659.25, t: 0.055, d: 0.28, g: 0.06 }, // E5
            ],
            gentle: [
                { f: 392.00, t: 0, d: 0.24, g: 0.055 },   // G4
                { f: 440.00, t: 0.07, d: 0.26, g: 0.045 }, // A4
            ],
            warm: [
                { f: 587.33, t: 0, d: 0.24, g: 0.055 },   // D5
                { f: 783.99, t: 0.06, d: 0.30, g: 0.05 }, // G5
            ],
        };
        const notes = patterns[mood] || patterns.warm;
        notes.forEach((n) => this.playTone(n.f, "sine", n.d, n.t, n.g));
    }

    playKeyTap() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        // Cute bubble pop sound for tactile key taps
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(750, now + 0.05);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.07);
        } catch (e) {}
    }

    playCorrect() {
        this.init();
        if (!this.enabled) return;
        // Soft, sparkling major arpeggio (gentle sine tones for young ears)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            this.playTone(freq, "sine", 0.32, idx * 0.065, 0.14);
        });
    }

    playWrong() {
        this.init();
        if (!this.enabled) return;
        // Soft, friendly wooden double-boop (never harsh or scary for kids)
        this.playTone(310, "triangle", 0.16, 0, 0.12);
        this.playTone(235, "sine", 0.24, 0.09, 0.11);
    }

    playPull() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        // Strained rope whoosh sound
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
            osc.frequency.exponentialRampToValueAtTime(90, now + 0.25);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.28);
        } catch (e) {}
    }

    playTick() {
        this.init();
        if (!this.enabled) return;
        // Soft wooden marimba tick instead of harsh square beep
        this.playTone(620, "sine", 0.055, 0, 0.065);
    }

    playStartWhistle() {
        this.init();
        if (!this.enabled) return;
        this.playTone(784, "sine", 0.28, 0, 0.13);
        this.playTone(1046.5, "sine", 0.42, 0.12, 0.15);
    }

    playVictory() {
        this.init();
        if (!this.enabled) return;
        // Warm, joyful celesta fanfare
        const chords = [
            { f: 523.25, t: 0, d: 0.22 },
            { f: 659.25, t: 0.12, d: 0.22 },
            { f: 783.99, t: 0.24, d: 0.28 },
            { f: 1046.50, t: 0.40, d: 0.65 },
        ];
        chords.forEach(n => this.playTone(n.f, "sine", n.d, n.t, 0.16));
        this.playCheer();
    }

    playCheer() {
        if (!this.enabled || !this.ctx) return;
        try {
            // White noise burst for applause
            const bufferSize = this.ctx.sampleRate * 1.5;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.value = 1000;
            filter.Q.value = 1.0;

            const gain = this.ctx.createGain();
            const now = this.ctx.currentTime;
            gain.gain.setValueAtTime(0.01, now);
            gain.gain.linearRampToValueAtTime(0.12, now + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start(now);
            noise.stop(now + 1.5);
        } catch (e) {}
    }
}

// Global singleton instance
window.soundEngine = new SoundEngine();
