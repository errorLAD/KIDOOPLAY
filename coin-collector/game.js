/* ═══════════════════════════════════════════════════════════════════
   COIN COLLECTOR – Complete Vanilla JS Game Engine
   Zero backend • 50 Guaranteed-Solvable Levels • Daily Challenge
   3 Modes (Easy, Challenge, Time Attack) • 6 Skins • 6 Themes
   ═══════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const STORAGE_KEY = 'coin_collector_save_v1';

  /* ── Coin Denominations (integer cents — zero float bugs!) ───── */
  const COIN_INFO = {
    1:   { value: 1,   label: '1¢',  name: 'Penny',       pitch: 660 },
    5:   { value: 5,   label: '5¢',  name: 'Nickel',      pitch: 587 },
    10:  { value: 10,  label: '10¢', name: 'Dime',        pitch: 740 },
    25:  { value: 25,  label: '25¢', name: 'Quarter',     pitch: 523 },
    50:  { value: 50,  label: '50¢', name: 'Half Dollar', pitch: 466 },
    100: { value: 100, label: '$1',  name: 'Dollar',      pitch: 392 },
    200: { value: 200, label: '$2',  name: 'Two Dollars', pitch: 349 },
  };

  /* ── 5 Progressive Worlds (50 Levels Total) ──────────────────── */
  const WORLDS = [
    { id: 0, name: 'Sunny Meadow',    emoji: '🌻', range: [1, 10],  desc: 'Levels 1–10 • Pennies, nickels & dimes' },
    { id: 1, name: 'Candy Village',   emoji: '🍬', range: [11, 20], desc: 'Levels 11–20 • Quarters join the fun!' },
    { id: 2, name: 'Beach Cove',      emoji: '🏖️', range: [21, 30], desc: 'Levels 21–30 • Half dollars & $1 coins' },
    { id: 3, name: 'Cloud Castle',    emoji: '☁️', range: [31, 40], desc: 'Levels 31–40 • $2 coins & bigger goals' },
    { id: 4, name: 'Starlight Vault', emoji: '✨', range: [41, 50], desc: 'Levels 41–50 • Master money puzzles!' },
  ];

  /* ── Unlockable Coin Designs & Background Themes ─────────────── */
  const COIN_SKINS = [
    { id: 'classic', name: 'Classic Gold',  stars: 0,   preview: 'linear-gradient(135deg,#fef08a,#eab308)', label: '$1' },
    { id: 'candy',   name: 'Candy Pop',     stars: 10,  preview: 'linear-gradient(135deg,#f472b6,#a78bfa)', label: '25¢' },
    { id: 'ocean',   name: 'Ocean Shell',   stars: 25,  preview: 'linear-gradient(135deg,#67e8f9,#0284c7)', label: '10¢' },
    { id: 'emerald', name: 'Mint Emerald',  stars: 45,  preview: 'linear-gradient(135deg,#a7f3d0,#059669)', label: '50¢' },
    { id: 'cosmic',  name: 'Cosmic Galaxy', stars: 75,  preview: 'linear-gradient(135deg,#f472b6,#7c3aed)', label: '$2' },
    { id: 'royal',   name: 'Royal Crown',   stars: 110, preview: 'linear-gradient(135deg,#fef08a,#b45309)', label: '👑' },
  ];

  const BG_THEMES = [
    { id: 'sky',    name: 'Sunny Sky',     stars: 0,   preview: 'linear-gradient(150deg,#bae6fd,#fef9c3)' },
    { id: 'candy',  name: 'Cotton Candy',  stars: 8,   preview: 'linear-gradient(150deg,#fbcfe8,#ddd6fe)' },
    { id: 'reef',   name: 'Coral Reef',    stars: 20,  preview: 'linear-gradient(150deg,#67e8f9,#0ea5e9)' },
    { id: 'forest', name: 'Forest Picnic', stars: 40,  preview: 'linear-gradient(150deg,#bbf7d0,#fef08a)' },
    { id: 'sunset', name: 'Sunset Arcade', stars: 65,  preview: 'linear-gradient(150deg,#fde68a,#fda4af)' },
    { id: 'galaxy', name: 'Starry Galaxy', stars: 100, preview: 'linear-gradient(150deg,#1e1b4b,#581c87)' },
  ];

  /* ── Formatting & PRNG Helpers ───────────────────────────────── */
  function formatMoney(cents) {
    const abs = Math.abs(Math.round(cents));
    const sign = cents < 0 ? '-' : '';
    if (abs < 100) return `${sign}${abs}¢`;
    const dollars = Math.floor(abs / 100);
    const rem = abs % 100;
    return `${sign}$${dollars}.${String(rem).padStart(2, '0')}`;
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /* ── Greedy Optimal Coin Count (for 3-star efficiency) ───────── */
  function optimalCount(target, denoms) {
    // Exact DP minimum coin count for arbitrary coin sets
    const INF = 1e9;
    const dp = new Int32Array(target + 1).fill(INF);
    dp[0] = 0;
    for (let a = 1; a <= target; a++) {
      for (let i = 0; i < denoms.length; i++) {
        const c = denoms[i];
        if (c <= a && dp[a - c] + 1 < dp[a]) {
          dp[a] = dp[a - c] + 1;
        }
      }
    }
    return dp[target] < INF ? dp[target] : 1;
  }

  /* ── Subset-Sum Solver for Finite Challenge Trays ────────────── */
  function findSubsetSum(pool, target) {
    if (target === 0) return [];
    if (target < 0) return null;
    // Map sum -> array of indices
    const reached = new Map();
    reached.set(0, []);
    for (let i = 0; i < pool.length; i++) {
      const val = pool[i];
      if (val > target) continue;
      const entries = Array.from(reached.entries());
      for (const [sum, idxs] of entries) {
        const next = sum + val;
        if (next > target || reached.has(next)) continue;
        const nextIdxs = idxs.concat(i);
        if (next === target) return nextIdxs;
        reached.set(next, nextIdxs);
      }
    }
    return null;
  }

  /* ── Build 50 Guaranteed-Solvable Levels ─────────────────────── */
  function generateLevelDef(levelNum, mode) {
    const seed = hashString(`coin-collector-${mode}-lvl-${levelNum}`);
    const rng = mulberry32(seed);
    const isChallenge = mode === 'challenge';

    let denoms, minCoins, maxCoins, minTarget, maxTarget, decoyCount;
    if (levelNum <= 10) {
      denoms = levelNum <= 3 ? [1, 5] : [1, 5, 10];
      minCoins = isChallenge ? 3 : 2;
      maxCoins = isChallenge ? 5 : 4;
      minTarget = isChallenge ? 12 + levelNum * 2 : 3 + levelNum * 2;
      maxTarget = isChallenge ? 30 + levelNum * 5 : 15 + levelNum * 3;
      decoyCount = Math.min(4, 2 + Math.floor(levelNum / 4));
    } else if (levelNum <= 20) {
      const t = levelNum - 10;
      denoms = [1, 5, 10, 25];
      minCoins = isChallenge ? 3 : 2;
      maxCoins = isChallenge ? 6 : 5;
      minTarget = isChallenge ? 40 + t * 5 : 22 + t * 4;
      maxTarget = isChallenge ? 85 + t * 10 : 60 + t * 6;
      decoyCount = 3 + Math.floor(t / 4);
    } else if (levelNum <= 30) {
      const t = levelNum - 20;
      denoms = [1, 5, 10, 25, 50, 100];
      minCoins = isChallenge ? 4 : 3;
      maxCoins = isChallenge ? 6 : 5;
      minTarget = isChallenge ? 95 + t * 12 : 55 + t * 8;
      maxTarget = isChallenge ? 190 + t * 18 : 135 + t * 10;
      decoyCount = 4 + Math.floor(t / 5);
    } else if (levelNum <= 40) {
      const t = levelNum - 30;
      denoms = [1, 5, 10, 25, 50, 100, 200];
      minCoins = isChallenge ? 4 : 3;
      maxCoins = isChallenge ? 7 : 6;
      minTarget = isChallenge ? 185 + t * 18 : 110 + t * 12;
      maxTarget = isChallenge ? 340 + t * 24 : 230 + t * 16;
      decoyCount = 4 + Math.floor(t / 5);
    } else {
      const t = levelNum - 40;
      denoms = [1, 5, 10, 25, 50, 100, 200];
      minCoins = isChallenge ? 5 : 4;
      maxCoins = isChallenge ? 7 : 6;
      minTarget = isChallenge ? 260 + t * 22 : 150 + t * 16;
      maxTarget = isChallenge ? 480 + t * 22 : 340 + t * 18;
      decoyCount = 5;
    }

    // Generate target forward from a guaranteed solution multiset
    let solution = [];
    let target = 0;
    for (let attempt = 0; attempt < 40; attempt++) {
      const count = minCoins + Math.floor(rng() * (maxCoins - minCoins + 1));
      const candidate = [];
      let sum = 0;
      for (let i = 0; i < count; i++) {
        const coin = pick(denoms, rng);
        candidate.push(coin);
        sum += coin;
      }
      if (sum >= minTarget && sum <= maxTarget) {
        solution = candidate;
        target = sum;
        break;
      }
      // Keep last valid fallback
      solution = candidate;
      target = sum;
    }

    // Ensure non-zero and reasonable uniqueness across adjacent levels
    if (target <= 0) {
      solution = [5, 10];
      target = 15;
    }

    // Build coin tray for Challenge (finite coins) vs Easy (unlimited denominations)
    let trayCoins = null;
    if (isChallenge) {
      const decoys = [];
      for (let i = 0; i < decoyCount; i++) {
        decoys.push(pick(denoms, rng));
      }
      trayCoins = shuffle(solution.concat(decoys), rng);
    }

    const opt = isChallenge
      ? solution.length
      : optimalCount(target, denoms);

    return {
      levelNum,
      mode,
      target,
      denoms: denoms.slice().sort((a, b) => a - b),
      solution: solution.slice().sort((a, b) => b - a),
      trayCoins, // null = unlimited bank
      optimalCoins: opt,
    };
  }

  const EASY_LEVELS = Array.from({ length: 50 }, (_, i) => generateLevelDef(i + 1, 'easy'));
  const CHALLENGE_LEVELS = Array.from({ length: 50 }, (_, i) => generateLevelDef(i + 1, 'challenge'));

  /* ── Daily Challenge (3 deterministic puzzles from date seed) ── */
  function generateDailyPuzzles(dateStr) {
    const rng = mulberry32(hashString(`coin-daily-${dateStr}`));
    const specs = [
      { denoms: [1, 5, 10, 25],           count: 4, decoys: 3, limited: false },
      { denoms: [1, 5, 10, 25, 50],       count: 4, decoys: 4, limited: true  },
      { denoms: [1, 5, 10, 25, 50, 100],  count: 5, decoys: 4, limited: true  },
    ];
    return specs.map((spec, idx) => {
      const solution = [];
      let target = 0;
      for (let i = 0; i < spec.count; i++) {
        const c = pick(spec.denoms, rng);
        solution.push(c);
        target += c;
      }
      const trayCoins = spec.limited
        ? shuffle(solution.concat(Array.from({ length: spec.decoys }, () => pick(spec.denoms, rng))), rng)
        : null;
      return {
        levelNum: idx + 1,
        mode: 'daily',
        target,
        denoms: spec.denoms.slice(),
        solution: solution.slice().sort((a, b) => b - a),
        trayCoins,
        optimalCoins: spec.limited ? solution.length : optimalCount(target, spec.denoms),
      };
    });
  }

  /* ── Time Attack Round Generator ─────────────────────────────── */
  function generateTimeAttackRound(roundIdx) {
    const rng = mulberry32((Date.now() ^ (roundIdx * 2654435761)) >>> 0);
    let denoms, count;
    if (roundIdx < 3) {
      denoms = [1, 5, 10];
      count = 2 + Math.floor(rng() * 2);
    } else if (roundIdx < 7) {
      denoms = [1, 5, 10, 25];
      count = 2 + Math.floor(rng() * 3);
    } else if (roundIdx < 12) {
      denoms = [1, 5, 10, 25, 50];
      count = 3 + Math.floor(rng() * 2);
    } else {
      denoms = [5, 10, 25, 50, 100];
      count = 3 + Math.floor(rng() * 3);
    }
    const solution = [];
    let target = 0;
    for (let i = 0; i < count; i++) {
      const c = pick(denoms, rng);
      solution.push(c);
      target += c;
    }
    return {
      levelNum: roundIdx + 1,
      mode: 'time',
      target,
      denoms,
      solution: solution.sort((a, b) => b - a),
      trayCoins: null,
      optimalCoins: optimalCount(target, denoms),
    };
  }

  /* ── Persistent Save State (localStorage) ────────────────────── */
  function defaultSave() {
    return {
      easyStars: {},      // { "1": 3, ... }
      challengeStars: {}, // { "1": 2, ... }
      dailyBonusStars: 0,
      dailyCompletedDate: null,
      dailyStreak: 0,
      timeBestSolved: 0,
      timeBestScore: 0,
      timeBestStreak: 0,
      skin: 'classic',
      theme: 'sky',
      sound: true,
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return { ...defaultSave(), ...parsed };
    } catch {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save));
    } catch {
      // Ignore quota / privacy errors gracefully
    }
  }

  function calcTotalStars() {
    let sum = state.save.dailyBonusStars || 0;
    for (const v of Object.values(state.save.easyStars)) sum += v;
    for (const v of Object.values(state.save.challengeStars)) sum += v;
    return sum;
  }

  function unlockedLevelCap(mode) {
    const map = mode === 'challenge' ? state.save.challengeStars : state.save.easyStars;
    let highest = 0;
    for (const [k, v] of Object.entries(map)) {
      if (v > 0) highest = Math.max(highest, Number(k));
    }
    return Math.min(50, highest + 1);
  }

  /* ── Web Audio Sound Engine ──────────────────────────────────── */
  const sfx = {
    ctx: null,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    tone(freq, type, dur, delay = 0, vol = 0.16, slideTo = null) {
      if (!state.save.sound) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    coinIn(value) {
      const base = (COIN_INFO[value] && COIN_INFO[value].pitch) || 600;
      this.tone(base, 'sine', 0.11, 0, 0.16, base * 1.25);
      this.tone(base * 2, 'triangle', 0.12, 0.02, 0.07);
    },
    coinOut() {
      this.tone(420, 'sine', 0.09, 0, 0.12, 260);
    },
    tap() {
      this.tone(520, 'triangle', 0.06, 0, 0.09, 640);
    },
    hint() {
      this.tone(660, 'sine', 0.12, 0, 0.12);
      this.tone(880, 'sine', 0.18, 0.09, 0.12);
    },
    wrong() {
      this.tone(240, 'sawtooth', 0.14, 0, 0.1, 180);
      this.tone(185, 'sawtooth', 0.2, 0.12, 0.09, 145);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, 'triangle', 0.26, i * 0.085, 0.18));
    },
    unlock() {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((n, i) => this.tone(n, 'sine', 0.24, i * 0.07, 0.15));
    },
    tick() {
      this.tone(880, 'square', 0.04, 0, 0.05);
    },
    timeUp() {
      this.tone(440, 'triangle', 0.2, 0, 0.16, 330);
      this.tone(330, 'triangle', 0.35, 0.18, 0.16, 220);
    },
  };

  /* ── Confetti & Sparkle Particle Canvas ──────────────────────── */
  const fx = {
    canvas: null,
    ctx: null,
    particles: [],
    rafId: null,
    init() {
      this.canvas = document.getElementById('fxCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
    },
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    burst(x, y, count = 14, coinMode = false) {
      const colors = coinMode
        ? ['#facc15', '#fde047', '#f59e0b', '#ffffff']
        : ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#a78bfa', '#fb923c'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = coinMode ? 2 + Math.random() * 4.5 : 4 + Math.random() * 9;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (coinMode ? 2.2 : 5),
          size: coinMode ? 5 + Math.random() * 4 : 6 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1,
          decay: coinMode ? 0.032 : 0.013 + Math.random() * 0.008,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          round: coinMode || Math.random() > 0.5,
        });
      }
      if (!this.rafId) this.loop();
    },
    celebrate() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.burst(w * 0.25, h * 0.45, 36, false);
      this.burst(w * 0.75, h * 0.45, 36, false);
      setTimeout(() => this.burst(w * 0.5, h * 0.3, 44, true), 180);
    },
    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vRot;
        p.life -= p.decay;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
        ctx.restore();
      }
      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(() => this.loop());
      } else {
        this.rafId = null;
      }
    },
  };

  /* ── Central Game State ──────────────────────────────────────── */
  const state = {
    save: loadSave(),
    screen: 'home',
    browseMode: 'easy',
    browseWorld: 0,
    shopTab: 'skins',

    // Active round
    mode: 'easy',         // 'easy' | 'challenge' | 'time' | 'daily'
    levelDef: null,
    selected: [],         // [{ value, trayIndex }]
    usedTrayIdxs: new Set(),
    wrongSubmits: 0,
    usedHint: false,
    roundLocked: false,

    // Time attack
    timeLeft: 60,
    timeTimerId: null,
    timeSolved: 0,
    timeScore: 0,
    timeStreak: 0,
    timeBestRunStreak: 0,

    // Daily challenge
    dailyPuzzles: [],
    dailyIndex: 0,
    dailyMistakes: 0,
    dailyHints: 0,

    toastTimer: null,
  };

  /* ── DOM Shortcuts ───────────────────────────────────────────── */
  const $ = (id) => document.getElementById(id);

  function showScreen(name) {
    state.screen = name;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const map = { home: 'screenHome', levels: 'screenLevels', game: 'screenGame' };
    $(map[name]).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openModal(id) {
    $(id).hidden = false;
  }

  function closeModal(id) {
    $(id).hidden = true;
  }

  function showToast(msg, duration = 2200) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove('visible'), duration);
  }

  function applyThemeAndSkin() {
    document.body.className = `theme-${state.save.theme} skin-${state.save.skin}`;
  }

  function updateHeaderAndHome() {
    const total = calcTotalStars();
    $('totalStarsLabel').textContent = total;
    $('soundIcon').textContent = state.save.sound ? '🔊' : '🔇';
    $('soundBtn').setAttribute('aria-pressed', state.save.sound ? 'true' : 'false');

    const easyDone = Object.values(state.save.easyStars).filter((s) => s > 0).length;
    const chalDone = Object.values(state.save.challengeStars).filter((s) => s > 0).length;
    $('easyMeta').textContent = `${easyDone} / 50 levels`;
    $('challengeMeta').textContent = `${chalDone} / 50 levels`;
    $('timeMeta').textContent = `Best: ${state.save.timeBestSolved} solved`;

    const today = todayKey();
    const doneToday = state.save.dailyCompletedDate === today;
    const badge = $('dailyBadge');
    badge.textContent = doneToday ? 'COMPLETED ✓' : 'NEW TODAY';
    badge.classList.toggle('done', doneToday);
    $('dailySub').textContent = doneToday
      ? 'Great job today! Tap to replay for fun.'
      : '3 special puzzles • Earn bonus stars!';
    $('dailyStreakLabel').textContent = state.save.dailyStreak || 0;
  }

  /* ── Level Select Screen ─────────────────────────────────────── */
  function openLevelSelect(mode) {
    sfx.tap();
    state.browseMode = mode;
    const cap = unlockedLevelCap(mode);
    state.browseWorld = Math.min(4, Math.floor((cap - 1) / 10));
    $('levelsModeTitle').textContent = mode === 'challenge' ? 'Challenge Mode' : 'Easy Mode';
    $('levelsModeSub').textContent = mode === 'challenge'
      ? 'Limited coin trays — think smart & reach the exact target!'
      : 'Unlimited coins & relaxed pace — perfect for building skills!';
    renderWorldTabs();
    renderLevelsGrid();
    showScreen('levels');
  }

  function renderWorldTabs() {
    const wrap = $('worldTabs');
    wrap.innerHTML = '';
    WORLDS.forEach((w) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `world-tab ${state.browseWorld === w.id ? 'active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', state.browseWorld === w.id ? 'true' : 'false');
      btn.textContent = `${w.emoji} ${w.name}`;
      btn.addEventListener('click', () => {
        sfx.tap();
        state.browseWorld = w.id;
        renderWorldTabs();
        renderLevelsGrid();
      });
      wrap.appendChild(btn);
    });
  }

  function renderLevelsGrid() {
    const world = WORLDS[state.browseWorld];
    const [start, end] = world.range;
    const mode = state.browseMode;
    const starsMap = mode === 'challenge' ? state.save.challengeStars : state.save.easyStars;
    const defs = mode === 'challenge' ? CHALLENGE_LEVELS : EASY_LEVELS;
    const cap = unlockedLevelCap(mode);

    $('worldEmoji').textContent = world.emoji;
    $('worldName').textContent = world.name;
    $('worldDesc').textContent = world.desc;

    let worldStars = 0;
    const grid = $('levelsGrid');
    grid.innerHTML = '';

    for (let lvl = start; lvl <= end; lvl++) {
      const earned = starsMap[lvl] || 0;
      worldStars += earned;
      const unlocked = lvl <= cap;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'level-tile';
      if (!unlocked) tile.classList.add('locked');
      else if (earned > 0) tile.classList.add('done');
      else if (lvl === cap) tile.classList.add('current');

      tile.disabled = !unlocked;
      tile.setAttribute('aria-label', unlocked ? `Level ${lvl}, target ${formatMoney(defs[lvl - 1].target)}, ${earned} stars` : `Level ${lvl} locked`);

      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="${n <= earned ? 'lit' : ''}">★</span>`)
        .join('');

      tile.innerHTML = unlocked
        ? `<span class="lvl-num">${lvl}</span><span class="lvl-target">${formatMoney(defs[lvl - 1].target)}</span><span class="lvl-stars">${starsHtml}</span>`
        : `<span class="lvl-num">🔒</span><span class="lvl-target">Lvl ${lvl}</span><span class="lvl-stars">···</span>`;

      if (unlocked) {
        tile.addEventListener('click', () => startLevel(mode, lvl));
      }
      grid.appendChild(tile);
    }

    $('worldProgress').textContent = `${worldStars} / 30 ★`;
  }

  /* ── Timer Cleanup ───────────────────────────────────────────── */
  function stopTimeAttackTimer() {
    if (state.timeTimerId) {
      clearInterval(state.timeTimerId);
      state.timeTimerId = null;
    }
  }

  /* ── Start Modes ─────────────────────────────────────────────── */
  function startLevel(mode, levelNum) {
    stopTimeAttackTimer();
    sfx.tap();
    state.mode = mode;
    const defs = mode === 'challenge' ? CHALLENGE_LEVELS : EASY_LEVELS;
    state.levelDef = defs[levelNum - 1];
    setupRoundUI();
    showScreen('game');
  }

  function startDailyChallenge() {
    stopTimeAttackTimer();
    sfx.tap();
    state.mode = 'daily';
    state.dailyPuzzles = generateDailyPuzzles(todayKey());
    state.dailyIndex = 0;
    state.dailyMistakes = 0;
    state.dailyHints = 0;
    state.levelDef = state.dailyPuzzles[0];
    setupRoundUI();
    showScreen('game');
  }

  function startTimeAttack() {
    stopTimeAttackTimer();
    sfx.tap();
    state.mode = 'time';
    state.timeLeft = 60;
    state.timeSolved = 0;
    state.timeScore = 0;
    state.timeStreak = 0;
    state.timeBestRunStreak = 0;
    state.levelDef = generateTimeAttackRound(0);
    setupRoundUI();
    showScreen('game');

    updateTimerDisplay();
    state.timeTimerId = setInterval(() => {
      state.timeLeft -= 1;
      updateTimerDisplay();
      if (state.timeLeft <= 10 && state.timeLeft > 0) sfx.tick();
      if (state.timeLeft <= 0) {
        stopTimeAttackTimer();
        finishTimeAttack();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const el = $('hudTimer');
    $('hudTimerVal').textContent = `${Math.max(0, state.timeLeft)}s`;
    el.classList.toggle('urgent', state.timeLeft <= 10);
  }

  /* ── Setup Round UI ──────────────────────────────────────────── */
  function coinGoalForLevel(def) {
    return def.optimalCoins + (def.trayCoins ? 0 : 1);
  }

  function setupRoundUI() {
    const def = state.levelDef;
    state.selected = [];
    state.usedTrayIdxs = new Set();
    state.wrongSubmits = 0;
    state.usedHint = false;
    state.roundLocked = false;

    // HUD Badges
    const isTime = state.mode === 'time';
    const isDaily = state.mode === 'daily';
    if (isTime) {
      $('hudModeBadge').textContent = 'TIME ATTACK';
    } else if (isDaily) {
      $('hudModeBadge').textContent = `DAILY • ${state.dailyIndex + 1}/3`;
    } else {
      $('hudModeBadge').textContent = `${state.mode === 'challenge' ? 'CHALLENGE' : 'EASY'} • LVL ${def.levelNum}`;
    }

    $('hudTimer').hidden = !isTime;
    $('hudStreak').hidden = !isTime;
    $('hudSolved').hidden = !isTime;
    if (isTime) {
      $('hudStreakVal').textContent = state.timeStreak;
      $('hudSolvedVal').textContent = state.timeSolved;
    }

    // Target & rules
    $('targetAmount').textContent = formatMoney(def.target);
    $('targetCard').classList.remove('exact', 'over', 'shake');
    if (def.trayCoins) {
      $('targetRule').textContent = `Limited tray • ${def.trayCoins.length} coins`;
      $('bankTitle').textContent = 'Pick from these coins';
      $('bankSub').textContent = 'Each coin can be used once';
    } else {
      $('targetRule').textContent = isTime
        ? 'Fast! Exact match = points'
        : `3★ tip: ${coinGoalForLevel(def)} coins or fewer`;
      $('bankTitle').textContent = 'Tap coins to collect';
      $('bankSub').textContent = 'Unlimited coin bank';
    }

    renderCoinBank();
    renderSelectedTray();

    // Snap progress bar to 0% immediately when changing rounds
    const fill = $('progressFill');
    fill.style.transition = 'none';
    fill.style.width = '0%';
    void fill.offsetWidth;
    fill.style.transition = '';

    updateTotalMeter(false);
  }

  /* ── Render Coin Bank ────────────────────────────────────────── */
  function createCoinElement(value, options = {}) {
    const info = COIN_INFO[value];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `coin-btn coin-v${value}`;
    if (options.isTray) btn.classList.add('tray-coin');
    btn.dataset.value = String(value);
    btn.setAttribute('aria-label', options.ariaLabel || `${info.name} ${info.label}`);
    btn.innerHTML = `<span class="coin-val">${info.label}</span><span class="coin-sub">${info.name.split(' ')[0]}</span>`;
    return btn;
  }

  function renderCoinBank() {
    const bank = $('coinBank');
    bank.innerHTML = '';
    const def = state.levelDef;

    if (def.trayCoins) {
      def.trayCoins.forEach((val, idx) => {
        const btn = createCoinElement(val, {
          ariaLabel: `Collect ${COIN_INFO[val].name} ${COIN_INFO[val].label}`,
        });
        btn.style.animationDelay = `${idx * 28}ms`;
        btn.dataset.trayIdx = String(idx);
        if (state.usedTrayIdxs.has(idx)) {
          btn.classList.add('used-coin');
          btn.disabled = true;
        }
        btn.addEventListener('click', () => collectCoin(val, idx, btn));
        bank.appendChild(btn);
      });
    } else {
      def.denoms.forEach((val, idx) => {
        const btn = createCoinElement(val, {
          ariaLabel: `Add ${COIN_INFO[val].name} ${COIN_INFO[val].label}`,
        });
        btn.style.animationDelay = `${idx * 35}ms`;
        btn.addEventListener('click', () => collectCoin(val, null, btn));
        bank.appendChild(btn);
      });
    }
  }

  function renderSelectedTray() {
    const tray = $('selectedTray');
    tray.innerHTML = '';
    $('selectedCountBadge').textContent = state.selected.length;

    if (state.selected.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'tray-empty';
      empty.id = 'trayEmpty';
      empty.textContent = 'Your purse is empty — tap coins below!';
      tray.appendChild(empty);
      return;
    }

    state.selected.forEach((item, selIdx) => {
      const btn = createCoinElement(item.value, {
        isTray: true,
        ariaLabel: `Remove ${COIN_INFO[item.value].label}`,
      });
      btn.style.animation = 'none';
      btn.addEventListener('click', () => removeSelectedCoin(selIdx, btn));
      tray.appendChild(btn);
    });
  }

  function currentSum() {
    return state.selected.reduce((acc, item) => acc + item.value, 0);
  }

  function updateTotalMeter(shouldBump = true) {
    const total = currentSum();
    const target = state.levelDef.target;
    const pct = Math.min(100, (total / target) * 100);

    const totalEl = $('currentTotal');
    totalEl.textContent = formatMoney(total);
    totalEl.classList.remove('exact', 'over', 'bump');

    const fill = $('progressFill');
    fill.style.width = `${pct}%`;
    fill.classList.remove('exact', 'over');

    const status = $('statusText');
    status.classList.remove('exact', 'over');

    const card = $('targetCard');
    card.classList.remove('exact', 'over');

    const submitBtn = $('submitBtn');
    submitBtn.classList.remove('ready-pulse');

    if (total === 0) {
      status.textContent = 'Tap a coin below to start!';
    } else if (total < target) {
      status.textContent = `Keep going! Need ${formatMoney(target - total)} more.`;
    } else if (total === target) {
      totalEl.classList.add('exact');
      fill.classList.add('exact');
      status.classList.add('exact');
      card.classList.add('exact');
      status.textContent = 'Exact match! Tap Submit!';
      submitBtn.classList.add('ready-pulse');
    } else {
      totalEl.classList.add('over');
      fill.classList.add('over');
      status.classList.add('over');
      card.classList.add('over');
      status.textContent = `Oops! ${formatMoney(total - target)} too much — tap a coin to remove.`;
    }

    if (shouldBump) {
      void totalEl.offsetWidth;
      totalEl.classList.add('bump');
    }

    $('undoBtn').disabled = state.selected.length === 0;
    $('clearBtn').disabled = state.selected.length === 0;
  }

  /* ── Flying Coin Animation ───────────────────────────────────── */
  function animateCoinFlight(value, fromRect, toRect) {
    if (!fromRect || !toRect) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ghost = document.createElement('div');
    ghost.className = `flying-coin coin-v${value}`;
    ghost.textContent = COIN_INFO[value].label;
    ghost.style.width = '54px';
    ghost.style.height = '54px';
    ghost.style.left = `${fromRect.left + fromRect.width / 2 - 27}px`;
    ghost.style.top = `${fromRect.top + fromRect.height / 2 - 27}px`;
    ghost.style.background = '#facc15';
    ghost.style.fontSize = '0.95rem';
    document.body.appendChild(ghost);

    const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);

    requestAnimationFrame(() => {
      ghost.style.transform = `translate(${dx}px, ${dy}px) scale(0.75)`;
      ghost.style.opacity = '0.2';
    });
    setTimeout(() => ghost.remove(), 310);
  }

  /* ── Coin Interactions ───────────────────────────────────────── */
  function clearHints() {
    document.querySelectorAll('.coin-btn.hint-glow').forEach((c) => c.classList.remove('hint-glow'));
  }

  function collectCoin(value, trayIdx, sourceBtn) {
    if (state.roundLocked) return;
    if (trayIdx !== null && state.usedTrayIdxs.has(trayIdx)) return;

    clearHints();
    sfx.coinIn(value);

    const fromRect = sourceBtn ? sourceBtn.getBoundingClientRect() : null;
    const trayRect = $('selectedTray').getBoundingClientRect();

    state.selected.push({ value, trayIdx });
    if (trayIdx !== null) {
      state.usedTrayIdxs.add(trayIdx);
      if (sourceBtn) {
        sourceBtn.classList.add('used-coin');
        sourceBtn.disabled = true;
      }
    }

    if (fromRect) {
      animateCoinFlight(value, fromRect, trayRect);
      fx.burst(fromRect.left + fromRect.width / 2, fromRect.top + fromRect.height / 2, 8, true);
    }

    renderSelectedTray();
    updateTotalMeter(true);
  }

  function removeSelectedCoin(selIdx, sourceBtn) {
    if (state.roundLocked) return;
    const item = state.selected[selIdx];
    if (!item) return;

    clearHints();
    sfx.coinOut();

    const fromRect = sourceBtn ? sourceBtn.getBoundingClientRect() : null;
    const bankRect = $('coinBank').getBoundingClientRect();
    if (fromRect) animateCoinFlight(item.value, fromRect, bankRect);

    state.selected.splice(selIdx, 1);
    if (item.trayIdx !== null) {
      state.usedTrayIdxs.delete(item.trayIdx);
      const bankBtn = $('coinBank').querySelector(`[data-tray-idx="${item.trayIdx}"]`);
      if (bankBtn) {
        bankBtn.classList.remove('used-coin');
        bankBtn.disabled = false;
      }
    }

    renderSelectedTray();
    updateTotalMeter(true);
  }

  function undoLastCoin() {
    if (state.selected.length === 0 || state.roundLocked) return;
    removeSelectedCoin(state.selected.length - 1, null);
  }

  function clearAllCoins() {
    if (state.selected.length === 0 || state.roundLocked) return;
    clearHints();
    sfx.coinOut();
    state.selected = [];
    state.usedTrayIdxs.clear();
    renderCoinBank();
    renderSelectedTray();
    updateTotalMeter(true);
  }

  /* ── Smart Hint System (handles finite trays via subset-sum!) ── */
  function giveHint() {
    if (state.roundLocked) return;
    clearHints();
    sfx.hint();
    state.usedHint = true;
    if (state.mode === 'daily') state.dailyHints += 1;

    const def = state.levelDef;
    const total = currentSum();
    const diff = def.target - total;

    if (diff === 0) {
      showToast('You got it! Tap Submit! ✔');
      return;
    }

    if (diff < 0) {
      // Suggest removing the largest selected coin that helps get closer
      const sorted = state.selected
        .map((s, idx) => ({ value: s.value, idx }))
        .sort((a, b) => Math.abs(diff + a.value) - Math.abs(diff + b.value));
      const removeIdx = sorted[0].idx;
      const trayBtn = $('selectedTray').children[removeIdx];
      if (trayBtn) trayBtn.classList.add('hint-glow');
      showToast(`Too high! Try removing a ${formatMoney(sorted[0].value)} coin.`);
      return;
    }

    // Finite tray check
    if (def.trayCoins) {
      const remaining = [];
      const remMap = [];
      def.trayCoins.forEach((v, idx) => {
        if (!state.usedTrayIdxs.has(idx)) {
          remaining.push(v);
          remMap.push(idx);
        }
      });
      const sub = findSubsetSum(remaining, diff);
      if (sub && sub.length > 0) {
        const trayIdx = remMap[sub[0]];
        const val = def.trayCoins[trayIdx];
        const btn = $('coinBank').querySelector(`[data-tray-idx="${trayIdx}"]`);
        if (btn) btn.classList.add('hint-glow');
        showToast(`Hint: Tap a ${formatMoney(val)} coin!`);
      } else {
        // Current selection can't reach target with remaining coins
        showToast('Try taking out a coin so the remaining coins can make the exact amount!');
      }
      return;
    }

    // Unlimited bank: pick largest denomination <= diff
    const candidates = def.denoms.filter((d) => d <= diff).sort((a, b) => b - a);
    const best = candidates[0] || def.denoms[0];
    const btn = $('coinBank').querySelector(`[data-value="${best}"]`);
    if (btn) btn.classList.add('hint-glow');
    showToast(`Hint: Try adding a ${formatMoney(best)} coin!`);
  }

  /* ── Submit Answer ───────────────────────────────────────────── */
  function submitAnswer() {
    if (state.roundLocked) return;
    const total = currentSum();
    const def = state.levelDef;
    const diff = def.target - total;

    if (diff !== 0) {
      sfx.wrong();
      state.wrongSubmits += 1;
      if (state.mode === 'daily') state.dailyMistakes += 1;
      if (state.mode === 'time') {
        state.timeStreak = 0;
        $('hudStreakVal').textContent = '0';
      }
      const card = $('targetCard');
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');

      if (total === 0) {
        showToast('Tap some coins first!');
      } else if (diff > 0) {
        showToast(`So close! You need ${formatMoney(diff)} more.`);
      } else {
        showToast(`Almost! That's ${formatMoney(-diff)} too much.`);
      }
      return;
    }

    // Exact match!
    state.roundLocked = true;
    clearHints();
    sfx.win();

    if (state.mode === 'time') {
      handleTimeAttackSolve();
      return;
    }
    if (state.mode === 'daily') {
      handleDailyRoundSolve();
      return;
    }
    handleLevelWin();
  }

  /* ── Star Calculation & Unlocks ──────────────────────────────── */
  function computeStars() {
    const def = state.levelDef;
    const coinsUsed = state.selected.length;
    const goal = coinGoalForLevel(def);
    const clean = state.wrongSubmits === 0;
    const noHint = !state.usedHint;
    const efficient = coinsUsed <= goal;

    let stars = 1;
    if (clean || noHint) stars = 2;
    if (clean && noHint && efficient) stars = 3;

    return { stars, clean, noHint, efficient, coinsUsed, goal };
  }

  function detectNewUnlocks(oldStars, newStars) {
    const unlocked = [];
    COIN_SKINS.forEach((s) => {
      if (s.stars > oldStars && s.stars <= newStars) unlocked.push(`🪙 Coin Design: ${s.name}`);
    });
    BG_THEMES.forEach((t) => {
      if (t.stars > oldStars && t.stars <= newStars) unlocked.push(`🎨 Background: ${t.name}`);
    });
    return unlocked;
  }

  function handleLevelWin() {
    fx.celebrate();
    const def = state.levelDef;
    const res = computeStars();
    const oldTotal = calcTotalStars();

    const map = state.mode === 'challenge' ? state.save.challengeStars : state.save.easyStars;
    const prev = map[def.levelNum] || 0;
    if (res.stars > prev) map[def.levelNum] = res.stars;
    persistSave();

    const newTotal = calcTotalStars();
    const unlocks = detectNewUnlocks(oldTotal, newTotal);
    if (unlocks.length) sfx.unlock();
    updateHeaderAndHome();

    $('winEmoji').textContent = res.stars === 3 ? '🏆' : res.stars === 2 ? '🎉' : '⭐';
    $('winTitle').textContent = res.stars === 3 ? 'Super Star Match!' : 'Exact Match!';
    $('winSub').textContent = `Level ${def.levelNum} complete — ${formatMoney(def.target)} collected!`;

    document.querySelectorAll('#winStars .w-star').forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.classList.remove('lit');
      setTimeout(() => {
        if (idx <= res.stars) el.classList.add('lit');
      }, idx * 140);
    });

    $('winBreakdown').innerHTML = [
      `<span>✅ Exact target reached (${formatMoney(def.target)})</span>`,
      `<span>${res.clean ? '✅' : '○'} No wrong guesses</span>`,
      `<span>${res.noHint ? '✅' : '○'} No hint used</span>`,
      `<span>${res.efficient ? '✅' : '○'} Smart coins (${res.coinsUsed} used • goal ≤ ${res.goal})</span>`,
    ].join('');

    const toast = $('unlockToast');
    if (unlocks.length) {
      toast.hidden = false;
      toast.textContent = `Unlocked: ${unlocks.join(' & ')}!`;
    } else {
      toast.hidden = true;
    }

    $('winNextBtn').textContent = def.levelNum < 50 ? 'Next Level ▶' : 'Back to Levels';
    $('winMenuBtn').textContent = 'Back to Levels';
    openModal('modalWin');
  }

  function handleDailyRoundSolve() {
    fx.burst(window.innerWidth / 2, window.innerHeight * 0.4, 30, true);
    if (state.dailyIndex < state.dailyPuzzles.length - 1) {
      showToast(`Puzzle ${state.dailyIndex + 1}/3 solved! Next up...`);
      setTimeout(() => {
        state.dailyIndex += 1;
        state.levelDef = state.dailyPuzzles[state.dailyIndex];
        setupRoundUI();
      }, 650);
      return;
    }

    // Completed all 3 daily puzzles!
    fx.celebrate();
    const oldTotal = calcTotalStars();
    const today = todayKey();
    const alreadyDone = state.save.dailyCompletedDate === today;
    let bonusStars = 0;

    if (!alreadyDone) {
      if (state.save.dailyCompletedDate === yesterdayKey()) {
        state.save.dailyStreak = (state.save.dailyStreak || 0) + 1;
      } else {
        state.save.dailyStreak = 1;
      }
      state.save.dailyCompletedDate = today;
      bonusStars = state.dailyMistakes === 0 && state.dailyHints === 0 ? 3 : 2;
      state.save.dailyBonusStars = (state.save.dailyBonusStars || 0) + bonusStars;
      persistSave();
    }

    const newTotal = calcTotalStars();
    const unlocks = detectNewUnlocks(oldTotal, newTotal);
    if (unlocks.length) sfx.unlock();
    updateHeaderAndHome();

    $('winEmoji').textContent = '🔥';
    $('winTitle').textContent = 'Daily Challenge Complete!';
    $('winSub').textContent = alreadyDone
      ? `Replayed all 3 puzzles! Streak: ${state.save.dailyStreak} day(s)`
      : `Earned +${bonusStars} bonus stars! Streak: ${state.save.dailyStreak} day(s)`;

    document.querySelectorAll('#winStars .w-star').forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.classList.toggle('lit', idx <= (alreadyDone ? 3 : bonusStars));
    });

    $('winBreakdown').innerHTML = [
      `<span>✅ All 3 Daily Puzzles Solved</span>`,
      `<span>🔥 Current Streak: ${state.save.dailyStreak} day(s)</span>`,
      `<span>${state.dailyMistakes === 0 ? '✅' : '○'} Mistakes: ${state.dailyMistakes}</span>`,
    ].join('');

    const toast = $('unlockToast');
    if (unlocks.length) {
      toast.hidden = false;
      toast.textContent = `Unlocked: ${unlocks.join(' & ')}!`;
    } else {
      toast.hidden = true;
    }

    $('winNextBtn').textContent = 'Home';
    $('winMenuBtn').textContent = 'Replay Daily';
    openModal('modalWin');
  }

  function handleTimeAttackSolve() {
    state.timeSolved += 1;
    state.timeStreak += 1;
    if (state.timeStreak > state.timeBestRunStreak) {
      state.timeBestRunStreak = state.timeStreak;
    }
    const pts = 100 + Math.min(state.timeStreak - 1, 5) * 25;
    state.timeScore += pts;

    let bonusMsg = `+${pts} pts!`;
    if (state.timeStreak > 0 && state.timeStreak % 3 === 0) {
      state.timeLeft += 3;
      bonusMsg += ' +3s BONUS!';
      updateTimerDisplay();
    }

    $('hudSolvedVal').textContent = state.timeSolved;
    $('hudStreakVal').textContent = state.timeStreak;
    fx.burst(window.innerWidth / 2, window.innerHeight * 0.36, 22, true);
    showToast(bonusMsg, 1100);

    setTimeout(() => {
      if (state.timeLeft <= 0) return;
      state.levelDef = generateTimeAttackRound(state.timeSolved);
      setupRoundUI();
    }, 320);
  }

  function finishTimeAttack() {
    state.roundLocked = true;
    sfx.timeUp();
    if (state.timeSolved > state.save.timeBestSolved) state.save.timeBestSolved = state.timeSolved;
    if (state.timeScore > state.save.timeBestScore) state.save.timeBestScore = state.timeScore;
    if (state.timeBestRunStreak > state.save.timeBestStreak) state.save.timeBestStreak = state.timeBestRunStreak;
    persistSave();
    updateHeaderAndHome();

    $('sumSolved').textContent = state.timeSolved;
    $('sumScore').textContent = state.timeScore;
    $('sumStreak').textContent = state.timeBestRunStreak;
    $('sumBest').textContent = state.save.timeBestScore;
    openModal('modalTimeEnd');
  }

  /* ── Shop Modal (Skins & Backgrounds) ────────────────────────── */
  function openShop() {
    sfx.tap();
    $('resetConfirmBox').hidden = true;
    $('resetStartBtn').hidden = false;
    renderShop();
    openModal('modalShop');
  }

  function renderShop() {
    const total = calcTotalStars();
    $('shopStarsVal').textContent = total;
    document.querySelectorAll('.shop-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.shopTab === state.shopTab);
    });

    const grid = $('shopGrid');
    grid.innerHTML = '';
    const isSkins = state.shopTab === 'skins';
    const items = isSkins ? COIN_SKINS : BG_THEMES;
    const equippedId = isSkins ? state.save.skin : state.save.theme;

    items.forEach((item) => {
      const unlocked = total >= item.stars;
      const equipped = item.id === equippedId;
      const card = document.createElement('div');
      card.className = `shop-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;

      const prev = document.createElement('div');
      prev.className = `shop-preview ${isSkins ? '' : 'theme-prev'}`;
      prev.style.background = item.preview;
      if (isSkins) prev.textContent = item.label;

      const name = document.createElement('div');
      name.className = 'shop-item-name';
      name.textContent = item.name;

      const req = document.createElement('div');
      req.className = 'shop-item-req';
      req.textContent = item.stars === 0 ? 'Starter item' : `${item.stars} ★ to unlock`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn pill-sm ${equipped ? '' : unlocked ? 'pill-gold' : ''}`;
      btn.disabled = !unlocked || equipped;
      btn.textContent = equipped ? 'Active ✓' : unlocked ? 'Use' : '🔒 Locked';

      if (unlocked && !equipped) {
        btn.addEventListener('click', () => {
          sfx.coinIn(25);
          if (isSkins) state.save.skin = item.id;
          else state.save.theme = item.id;
          persistSave();
          applyThemeAndSkin();
          renderShop();
          showToast(`${item.name} equipped!`);
        });
      }

      card.append(prev, name, req, btn);
      grid.appendChild(card);
    });
  }

  /* ── Event Bindings ──────────────────────────────────────────── */
  function bindEvents() {
    $('brandHomeBtn').addEventListener('click', () => {
      stopTimeAttackTimer();
      sfx.tap();
      updateHeaderAndHome();
      showScreen('home');
    });

    $('soundBtn').addEventListener('click', () => {
      state.save.sound = !state.save.sound;
      persistSave();
      updateHeaderAndHome();
      if (state.save.sound) sfx.tap();
    });

    $('openShopBtn').addEventListener('click', openShop);
    $('homeShopBtn').addEventListener('click', openShop);
    $('howToPlayBtn').addEventListener('click', () => {
      sfx.tap();
      openModal('modalHelp');
    });

    $('dailyChallengeBtn').addEventListener('click', startDailyChallenge);

    document.querySelectorAll('.mode-card').forEach((card) => {
      card.addEventListener('click', () => {
        const mode = card.dataset.mode;
        if (mode === 'time') startTimeAttack();
        else openLevelSelect(mode);
      });
    });

    $('levelsBackBtn').addEventListener('click', () => {
      sfx.tap();
      updateHeaderAndHome();
      showScreen('home');
    });

    $('levelsQuickPlayBtn').addEventListener('click', () => {
      startLevel(state.browseMode, unlockedLevelCap(state.browseMode));
    });

    $('gameBackBtn').addEventListener('click', () => {
      stopTimeAttackTimer();
      sfx.tap();
      if (state.mode === 'easy' || state.mode === 'challenge') {
        openLevelSelect(state.mode);
      } else {
        updateHeaderAndHome();
        showScreen('home');
      }
    });

    $('hintBtn').addEventListener('click', giveHint);
    $('undoBtn').addEventListener('click', undoLastCoin);
    $('clearBtn').addEventListener('click', clearAllCoins);
    $('submitBtn').addEventListener('click', submitAnswer);

    // Win modal actions
    $('winReplayBtn').addEventListener('click', () => {
      closeModal('modalWin');
      if (state.mode === 'daily') startDailyChallenge();
      else startLevel(state.mode, state.levelDef.levelNum);
    });

    $('winNextBtn').addEventListener('click', () => {
      closeModal('modalWin');
      if (state.mode === 'daily') {
        updateHeaderAndHome();
        showScreen('home');
      } else if (state.levelDef.levelNum < 50) {
        startLevel(state.mode, state.levelDef.levelNum + 1);
      } else {
        openLevelSelect(state.mode);
      }
    });

    $('winMenuBtn').addEventListener('click', () => {
      closeModal('modalWin');
      if (state.mode === 'daily') startDailyChallenge();
      else openLevelSelect(state.mode);
    });

    // Time attack modal actions
    $('timeHomeBtn').addEventListener('click', () => {
      closeModal('modalTimeEnd');
      updateHeaderAndHome();
      showScreen('home');
    });
    $('timeAgainBtn').addEventListener('click', () => {
      closeModal('modalTimeEnd');
      startTimeAttack();
    });

    // Shop tabs & close buttons
    document.querySelectorAll('.shop-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        sfx.tap();
        state.shopTab = tab.dataset.shopTab;
        renderShop();
      });
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.tap();
        closeModal(btn.dataset.close);
      });
    });

    // Click backdrop to close Shop / Help
    ['modalShop', 'modalHelp'].forEach((id) => {
      $(id).addEventListener('click', (e) => {
        if (e.target.id === id) closeModal(id);
      });
    });

    // Safe inline progress reset
    $('resetStartBtn').addEventListener('click', () => {
      $('resetStartBtn').hidden = true;
      $('resetConfirmBox').hidden = false;
    });
    $('resetCancelBtn').addEventListener('click', () => {
      $('resetConfirmBox').hidden = true;
      $('resetStartBtn').hidden = false;
    });
    $('resetYesBtn').addEventListener('click', () => {
      state.save = defaultSave();
      persistSave();
      applyThemeAndSkin();
      updateHeaderAndHome();
      renderShop();
      $('resetConfirmBox').hidden = true;
      $('resetStartBtn').hidden = false;
      showToast('Progress reset!');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('modalShop');
        closeModal('modalHelp');
        return;
      }
      if (state.screen !== 'game' || !$('modalWin').hidden || !$('modalTimeEnd').hidden) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      } else if (e.key === 'Backspace' || (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        undoLastCoin();
      } else if (e.key.toLowerCase() === 'h') {
        giveHint();
      } else if (e.key.toLowerCase() === 'c') {
        clearAllCoins();
      }
    });
  }

  /* ── Boot ────────────────────────────────────────────────────── */
  function init() {
    fx.init();
    applyThemeAndSkin();
    updateHeaderAndHome();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
