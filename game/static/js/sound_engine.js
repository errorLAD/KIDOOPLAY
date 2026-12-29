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
        
        // Load preference safely
        try {
            const saved = localStorage.getItem("mathtug_sound_enabled");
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
            localStorage.setItem("mathtug_sound_enabled", this.enabled);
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

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(gainVal * this.duckFactor, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {}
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
        // Uplifting major arpeggio: C5 (523Hz), E5 (659Hz), G5 (784Hz), C6 (1046Hz)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            this.playTone(freq, "sine", 0.28, idx * 0.07, 0.22);
        });
    }

    playWrong() {
        this.init();
        if (!this.enabled) return;
        // Boing / buzz sound
        this.playTone(180, "sawtooth", 0.25, 0, 0.18);
        this.playTone(130, "sawtooth", 0.35, 0.12, 0.18);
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
        this.playTone(800, "square", 0.04, 0, 0.08);
    }

    playStartWhistle() {
        this.init();
        if (!this.enabled) return;
        this.playTone(900, "sine", 0.4, 0, 0.2);
        this.playTone(1200, "sine", 0.6, 0.15, 0.25);
    }

    playVictory() {
        this.init();
        if (!this.enabled) return;
        // Fanfare
        const chords = [
            { f: 523.25, t: 0, d: 0.15 },
            { f: 659.25, t: 0.15, d: 0.15 },
            { f: 783.99, t: 0.30, d: 0.2 },
            { f: 1046.50, t: 0.50, d: 0.6 },
        ];
        chords.forEach(n => this.playTone(n.f, "triangle", n.d, n.t, 0.25));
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
