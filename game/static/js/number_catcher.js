/* ═══════════════════════════════════════════════════════════════════
   NUMBER CATCHER – 2D Arcade Falling-Bubble Maths Engine
   Zero backend • 50 Levels • 4 Modes • Coins, Stars, Combos & Unlocks
   ═══════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const STORAGE_KEY = 'number_catcher_save_v1';

  /* ── 5 Arcade Worlds (50 Levels) ─────────────────────────────── */
  const WORLDS = [
    { id: 0, name: 'Bubble Pond',   emoji: '🫧', range: [1, 10],  desc: 'Levels 1–10 • Gentle bubbles & small targets' },
    { id: 1, name: 'Cloud Lagoon',  emoji: '☁️', range: [11, 20], desc: 'Levels 11–20 • Bigger numbers & faster flow' },
    { id: 2, name: 'Coral Arcade',  emoji: '🐠', range: [21, 30], desc: 'Levels 21–30 • Fun multi-bubble combos' },
    { id: 3, name: 'Neon Reef',     emoji: '🌊', range: [31, 40], desc: 'Levels 31–40 • Speedy arcade rhythm' },
    { id: 4, name: 'Starlight Sky', emoji: '✨', range: [41, 50], desc: 'Levels 41–50 • Master bubble catcher!' },
  ];

  /* ── Unlockable Bubble Designs (Coins) & Backgrounds (Stars) ─── */
  const BUBBLE_SKINS = [
    { id: 'soap',    name: 'Soap Bubble',   cost: 0,   preview: 'radial-gradient(circle at 30% 28%,#bae6fd,#0ea5e9)', label: '7' },
    { id: 'candy',   name: 'Candy Gum',     cost: 60,  preview: 'radial-gradient(circle at 30% 28%,#fce7f3,#ec4899)', label: '5' },
    { id: 'slime',   name: 'Slime Drop',    cost: 140, preview: 'radial-gradient(circle at 30% 28%,#d9f99d,#10b981)', label: '9' },
    { id: 'solar',   name: 'Solar Orb',     cost: 240, preview: 'radial-gradient(circle at 30% 28%,#fef08a,#f97316)', label: '12' },
    { id: 'gem',     name: 'Starlight Gem', cost: 360, preview: 'linear-gradient(135deg,#38bdf8,#a855f7)', label: '💎' },
    { id: 'rainbow', name: 'Rainbow Pop',   cost: 500, preview: 'conic-gradient(#ef4444,#facc15,#22c55e,#38bdf8,#a855f7,#ef4444)', label: '🌈' },
  ];

  const BG_THEMES = [
    { id: 'ocean',  name: 'Sunny Ocean',   stars: 0,  preview: 'linear-gradient(150deg,#38bdf8,#bae6fd)' },
    { id: 'sky',    name: 'Pastel Sky',    stars: 10, preview: 'linear-gradient(150deg,#93c5fd,#fbcfe8)' },
    { id: 'berry',  name: 'Berry Soda',    stars: 24, preview: 'linear-gradient(150deg,#fb7185,#fde68a)' },
    { id: 'mint',   name: 'Mint Meadow',   stars: 42, preview: 'linear-gradient(150deg,#4ade80,#fef08a)' },
    { id: 'sunset', name: 'Sunset Arcade', stars: 64, preview: 'linear-gradient(150deg,#fb923c,#f472b6)' },
    { id: 'galaxy', name: 'Deep Galaxy',   stars: 90, preview: 'linear-gradient(150deg,#0f172a,#6d28d9)' },
  ];

  /* ── Seeded PRNG for Deterministic 50 Levels ─────────────────── */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeLevelDef(levelNum, mode) {
    const modeOffset = mode === 'subtraction' ? 1000 : mode === 'mixed' ? 2000 : 0;
    const rng = mulberry32((levelNum * 9973 + modeOffset * 131 + 42) >>> 0);
    const tier = Math.floor((levelNum - 1) / 10); // 0..4
    const baseMin = [5, 13, 22, 32, 44][tier];
    const baseMax = [15, 28, 45, 68, 99][tier];
    const target = baseMin + Math.floor(rng() * (baseMax - baseMin + 1));

    const speed = 50 + tier * 14 + ((levelNum - 1) % 10) * 1.4; // px/sec
    const maxBubbles = Math.min(8, 5 + Math.floor(tier * 0.8));
    const maxSingle = Math.max(4, Math.min(25, Math.ceil(target * (tier < 2 ? 0.65 : 0.45))));
    const spawnMs = Math.max(680, 1280 - tier * 115);

    let start = 0;
    if (mode === 'subtraction') {
      const extra = 6 + tier * 6 + Math.floor(rng() * (8 + tier * 5));
      start = target + extra;
    } else if (mode === 'mixed') {
      // Start near target or slightly below/above
      start = Math.max(2, Math.floor(target * (0.4 + rng() * 0.55)));
    }

    return {
      levelNum,
      mode,
      start,
      target,
      speed,
      maxBubbles,
      maxSingle,
      spawnMs,
    };
  }

  const LEVELS = {
    addition:    Array.from({ length: 50 }, (_, i) => makeLevelDef(i + 1, 'addition')),
    subtraction: Array.from({ length: 50 }, (_, i) => makeLevelDef(i + 1, 'subtraction')),
    mixed:       Array.from({ length: 50 }, (_, i) => makeLevelDef(i + 1, 'mixed')),
  };

  /* ── Save State (localStorage) ───────────────────────────────── */
  function defaultSave() {
    return {
      stars: { addition: {}, subtraction: {}, mixed: {} },
      coins: 0,
      unlockedBubbles: ['soap'],
      bubbleSkin: 'soap',
      bgTheme: 'ocean',
      timeBestScore: 0,
      timeBestCleared: 0,
      sound: true,
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return {
        ...defaultSave(),
        ...parsed,
        stars: { ...defaultSave().stars, ...(parsed.stars || {}) },
        unlockedBubbles: Array.isArray(parsed.unlockedBubbles) ? parsed.unlockedBubbles : ['soap'],
      };
    } catch {
      return defaultSave();
    }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch {}
  }

  function totalStars() {
    let sum = 0;
    for (const map of Object.values(state.save.stars)) {
      for (const v of Object.values(map)) sum += v;
    }
    return sum;
  }

  function unlockedCap(mode) {
    const map = state.save.stars[mode] || {};
    let maxDone = 0;
    for (const [k, v] of Object.entries(map)) {
      if (v > 0) maxDone = Math.max(maxDone, Number(k));
    }
    return Math.min(50, maxDone + 1);
  }

  /* ── Web Audio Sound Engine ──────────────────────────────────── */
  const sfx = {
    ctx: null,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },
    tone(freq, type, dur, delay = 0, vol = 0.14, slide = null) {
      if (!state.save.sound) return;
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    pop(combo = 1) {
      const boost = Math.min(combo, 7) * 32;
      this.tone(420 + boost, 'sine', 0.1, 0, 0.16, 760 + boost);
      this.tone(680 + boost, 'triangle', 0.08, 0.02, 0.07);
    },
    release() { this.tone(380, 'sine', 0.09, 0, 0.1, 240); },
    boing()   { this.tone(240, 'triangle', 0.16, 0, 0.14, 150); this.tone(175, 'sine', 0.14, 0.09, 0.1, 210); },
    tap()     { this.tone(540, 'triangle', 0.06, 0, 0.09, 640); },
    win()     { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 'triangle', 0.25, i * 0.08, 0.17)); },
    tick()    { this.tone(880, 'square', 0.04, 0, 0.05); },
    buy()     { [587, 740, 880, 1175].forEach((f, i) => this.tone(f, 'sine', 0.2, i * 0.06, 0.14)); },
    timeUp()  { this.tone(440, 'triangle', 0.22, 0, 0.15, 310); this.tone(310, 'triangle', 0.34, 0.18, 0.15, 220); },
  };

  /* ── Particle & Confetti FX Canvas ───────────────────────────── */
  const fx = {
    canvas: null, ctx: null, parts: [], raf: null,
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
    splash(x, y, color = '#38bdf8', count = 12) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const sp = 2.4 + Math.random() * 4.8;
        this.parts.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
          size: 5 + Math.random() * 6, color: i % 3 === 0 ? '#ffffff' : color,
          life: 1, decay: 0.032, round: true, rot: 0, vr: 0,
        });
      }
      if (!this.raf) this.loop();
    },
    confetti() {
      const colors = ['#facc15', '#38bdf8', '#fb7185', '#4ade80', '#a78bfa', '#fb923c'];
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.42;
      for (let i = 0; i < 65; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 10;
        this.parts.push({
          x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4,
          size: 6 + Math.random() * 7, color: colors[i % colors.length],
          life: 1, decay: 0.014 + Math.random() * 0.008,
          round: Math.random() > 0.5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25,
        });
      }
      if (!this.raf) this.loop();
    },
    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.rot += p.vr; p.life -= p.decay;
        if (p.life <= 0) { this.parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
        }
        ctx.restore();
      }
      this.raf = this.parts.length ? requestAnimationFrame(() => this.loop()) : null;
    },
  };

  /* ── App State ───────────────────────────────────────────────── */
  const state = {
    save: loadSave(),
    screen: 'home',
    browseMode: 'addition',
    browseWorld: 0,
    shopTab: 'bubbles',

    // Active gameplay
    mode: 'addition', // 'addition' | 'subtraction' | 'mixed' | 'time'
    levelDef: null,
    currentTotal: 0,
    caught: [],       // [signedInt, ...]
    combo: 0,
    bestCombo: 0,
    oopsCount: 0,
    paused: false,
    locked: false,

    // Falling bubbles simulation
    bubbles: [],
    nextBubbleId: 1,
    rafId: null,
    lastTs: 0,
    spawnAccum: 0,
    lastLane: -1,

    // Time Attack
    timeLeft: 60,
    timeTimerId: null,
    timeCleared: 0,
    timeScore: 0,
    timeCoins: 0,

    msgTimer: null,
    toastTimer: null,
  };

  const $ = (id) => document.getElementById(id);

  function showScreen(name) {
    state.screen = name;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $({ home: 'screenHome', levels: 'screenLevels', game: 'screenGame' }[name]).classList.add('active');
  }

  function applyLook() {
    document.body.className = `bg-${state.save.bgTheme} bubble-${state.save.bubbleSkin}`;
  }

  function updateHeader() {
    $('headerCoins').textContent = state.save.coins;
    $('headerStars').textContent = totalStars();
    $('soundIcon').textContent = state.save.sound ? '🔊' : '🔇';
    $('soundBtn').setAttribute('aria-pressed', state.save.sound ? 'true' : 'false');

    const countDone = (m) => Object.values(state.save.stars[m] || {}).filter((s) => s > 0).length;
    $('metaAdd').textContent = `${countDone('addition')} / 50 levels`;
    $('metaSub').textContent = `${countDone('subtraction')} / 50 levels`;
    $('metaMix').textContent = `${countDone('mixed')} / 50 levels`;
    $('metaTime').textContent = `Best: ${state.save.timeBestScore} pts`;
  }

  function showToast(msg, dur = 2000) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.classList.remove('visible'), dur);
  }

  function showArenaMsg(msg, dur = 1800) {
    const el = $('arenaMsg');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(state.msgTimer);
    state.msgTimer = setTimeout(() => el.classList.remove('show'), dur);
  }

  /* ── Stop Loop & Timers ──────────────────────────────────────── */
  function stopGameLoops() {
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
    if (state.timeTimerId) { clearInterval(state.timeTimerId); state.timeTimerId = null; }
  }

  function clearArenaBubbles() {
    state.bubbles.forEach((b) => b.el.remove());
    state.bubbles = [];
    $('arena').innerHTML = '';
  }

  /* ── Level Select ────────────────────────────────────────────── */
  function openLevels(mode) {
    stopGameLoops();
    sfx.tap();
    state.browseMode = mode;
    const cap = unlockedCap(mode);
    state.browseWorld = Math.min(4, Math.floor((cap - 1) / 10));
    const names = { addition: 'Addition Mode', subtraction: 'Subtraction Mode', mixed: 'Mixed Maths Mode' };
    $('levelsTitle').textContent = names[mode];
    $('levelsSub').textContent = mode === 'subtraction'
      ? 'Catch minus bubbles to count down to the target!'
      : mode === 'mixed'
        ? 'Balance + and − bubbles to land on the exact target!'
        : 'Add falling bubbles together to match the target!';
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
    const w = WORLDS[state.browseWorld];
    const [start, end] = w.range;
    const mode = state.browseMode;
    const map = state.save.stars[mode] || {};
    const defs = LEVELS[mode];
    const cap = unlockedCap(mode);

    $('worldEmoji').textContent = w.emoji;
    $('worldName').textContent = w.name;
    $('worldDesc').textContent = w.desc;

    let sumStars = 0;
    const grid = $('levelsGrid');
    grid.innerHTML = '';
    for (let i = start; i <= end; i++) {
      const def = defs[i - 1];
      const earned = map[i] || 0;
      sumStars += earned;
      const unlocked = i <= cap;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `lvl-tile ${!unlocked ? 'locked' : earned > 0 ? 'done' : i === cap ? 'current' : ''}`;
      tile.disabled = !unlocked;
      const starsHtml = [1, 2, 3].map((n) => `<span class="${n <= earned ? 'lit' : ''}">★</span>`).join('');
      tile.innerHTML = unlocked
        ? `<span class="lvl-num">${i}</span><span class="lvl-tgt">Target ${def.target}</span><span class="lvl-stars">${starsHtml}</span>`
        : `<span class="lvl-num">🔒</span><span class="lvl-tgt">Lvl ${i}</span><span class="lvl-stars">···</span>`;
      if (unlocked) tile.addEventListener('click', () => startLevel(mode, i));
      grid.appendChild(tile);
    }
    $('worldStars').textContent = `${sumStars} / 30 ★`;
  }

  /* ── Start Level / Time Attack ───────────────────────────────── */
  function startLevel(mode, levelNum) {
    stopGameLoops();
    sfx.tap();
    state.mode = mode;
    state.levelDef = LEVELS[mode][levelNum - 1];
    setupRound();
    showScreen('game');
    startBubbleLoop();
  }

  function makeTimeRound(idx) {
    const tier = Math.min(4, Math.floor(idx / 3));
    const min = [7, 12, 18, 25, 34][tier];
    const max = [16, 26, 38, 52, 70][tier];
    const target = min + Math.floor(Math.random() * (max - min + 1));
    return {
      levelNum: idx + 1,
      mode: 'time',
      start: 0,
      target,
      speed: 72 + tier * 15,
      maxBubbles: 7,
      maxSingle: Math.max(5, Math.min(20, Math.ceil(target * 0.55))),
      spawnMs: Math.max(620, 960 - tier * 75),
    };
  }

  function startTimeAttack() {
    stopGameLoops();
    sfx.tap();
    state.mode = 'time';
    state.timeLeft = 60;
    state.timeCleared = 0;
    state.timeScore = 0;
    state.timeCoins = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.levelDef = makeTimeRound(0);
    setupRound();
    showScreen('game');
    updateTimerUI();
    startBubbleLoop();

    state.timeTimerId = setInterval(() => {
      if (state.paused) return;
      state.timeLeft -= 1;
      updateTimerUI();
      if (state.timeLeft <= 10 && state.timeLeft > 0) sfx.tick();
      if (state.timeLeft <= 0) {
        stopGameLoops();
        finishTimeAttack();
      }
    }, 1000);
  }

  function updateTimerUI() {
    $('hudTimerVal').textContent = `${Math.max(0, state.timeLeft)}s`;
    $('hudTimer').classList.toggle('urgent', state.timeLeft <= 10);
  }

  function setupRound() {
    const def = state.levelDef;
    state.currentTotal = def.start;
    state.caught = [];
    state.oopsCount = 0;
    state.paused = false;
    state.locked = false;
    state.spawnAccum = 0;
    if (state.mode !== 'time') {
      state.combo = 0;
      state.bestCombo = 0;
    }

    $('pauseOverlay').hidden = true;
    $('pauseBtn').textContent = '⏸';
    clearArenaBubbles();

    const isTime = state.mode === 'time';
    const shortMode = { addition: 'ADD', subtraction: 'SUB', mixed: 'MIX', time: 'TIME RUSH' }[state.mode];
    $('hudBadge').textContent = isTime ? shortMode : `${shortMode} • LVL ${def.levelNum}`;
    $('hudTimer').hidden = !isTime;
    $('hudSolved').hidden = !isTime;
    $('hudSolvedVal').textContent = state.timeCleared;
    $('hudComboVal').textContent = state.combo;

    $('targetVal').textContent = def.target;
    $('targetLabel').textContent = state.mode === 'subtraction' ? 'COUNT DOWN TO' : 'TARGET';
    updateProgressUI(false);
    renderCaughtStrip();

    // Seed initial bubbles immediately so arena feels alive on frame 1!
    for (let i = 0; i < 4; i++) {
      spawnBubble(45 + i * 82);
    }
  }

  /* ── HUD Progress Update ─────────────────────────────────────── */
  function updateProgressUI(bump = true) {
    const def = state.levelDef;
    const total = state.currentTotal;
    const target = def.target;
    const diff = target - total;

    $('currentTotal').textContent = total;
    if (bump) {
      $('currentTotal').classList.remove('bump');
      void $('currentTotal').offsetWidth;
      $('currentTotal').classList.add('bump');
    }

    if (diff === 0) {
      $('remainLabel').textContent = 'Match!';
      $('remainVal').textContent = '0';
      $('meterFill').style.width = '100%';
    } else if (diff > 0) {
      $('remainLabel').textContent = 'Need';
      $('remainVal').textContent = `+${diff}`;
      const denom = Math.max(1, target - Math.min(0, def.start));
      const pct = Math.max(0, Math.min(100, (total / denom) * 100));
      $('meterFill').style.width = `${pct}%`;
    } else {
      const remSub = Math.abs(diff);
      $('remainLabel').textContent = 'Minus';
      $('remainVal').textContent = `−${remSub}`;
      const span = Math.max(1, Math.abs(def.start - target) || 20);
      const pct = Math.max(0, Math.min(100, ((span - remSub) / span) * 100));
      $('meterFill').style.width = `${pct}%`;
    }

    $('undoBtn').disabled = state.caught.length === 0 || state.locked;
  }

  function renderCaughtStrip() {
    const list = $('caughtList');
    list.innerHTML = '';
    if (state.caught.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'caught-empty';
      empty.textContent = state.mode === 'subtraction'
        ? `Starting at ${state.levelDef.start} — catch minus bubbles!`
        : state.mode === 'mixed'
          ? `Starting at ${state.levelDef.start} — catch + and − bubbles!`
          : 'Tap falling bubbles below to catch them!';
      list.appendChild(empty);
      return;
    }

    state.caught.forEach((signed, idx) => {
      const p = document.createElement('button');
      p.type = 'button';
      p.className = `caught-pill ${signed < 0 ? 'neg' : ''}`;
      p.textContent = signed < 0 ? `−${Math.abs(signed)}` : `+${signed}`;
      p.title = 'Tap to release this bubble';
      p.addEventListener('click', () => releaseCaughtAt(idx));
      list.appendChild(p);
    });
  }

  function releaseCaughtAt(idx) {
    if (state.locked || state.paused) return;
    const val = state.caught[idx];
    if (val === undefined) return;
    sfx.release();
    state.caught.splice(idx, 1);
    state.currentTotal -= val;
    renderCaughtStrip();
    updateProgressUI(true);
    showArenaMsg(`Released ${val < 0 ? '−' + Math.abs(val) : '+' + val}`);
  }

  /* ── Smart Guaranteed-Solvable Bubble Value Picker ───────────── */
  function chooseNextBubbleValue() {
    const def = state.levelDef;
    const diff = def.target - state.currentTotal; // >0 need +, <0 need -
    const r = Math.random();

    // Helpful bubble already on screen?
    const hasExactOnScreen = state.bubbles.some((b) => b.signed === diff);

    if (state.mode === 'addition' || state.mode === 'time') {
      const rem = Math.max(1, diff);
      if (rem <= def.maxSingle && !hasExactOnScreen && r < 0.44) {
        return rem; // Exact winning bubble!
      }
      if (r < 0.78) {
        const cap = Math.max(1, Math.min(rem, def.maxSingle));
        return 1 + Math.floor(Math.random() * cap);
      }
      // Fun decoy (might exceed target, teaches careful checking!)
      return 1 + Math.floor(Math.random() * Math.max(3, def.maxSingle));
    }

    if (state.mode === 'subtraction') {
      const rem = Math.max(1, Math.abs(diff));
      if (rem <= def.maxSingle && !hasExactOnScreen && r < 0.46) {
        return -rem;
      }
      if (r < 0.8) {
        const cap = Math.max(1, Math.min(rem, def.maxSingle));
        return -(1 + Math.floor(Math.random() * cap));
      }
      return -(1 + Math.floor(Math.random() * Math.max(3, def.maxSingle)));
    }

    // Mixed Maths Mode: spawns both + and - bubbles
    const absDiff = Math.abs(diff);
    if (absDiff > 0 && absDiff <= def.maxSingle && !hasExactOnScreen && r < 0.36) {
      return diff;
    }
    if (r < 0.74 && absDiff > 0) {
      const sign = diff > 0 ? 1 : -1;
      const cap = Math.max(1, Math.min(absDiff, def.maxSingle));
      return sign * (1 + Math.floor(Math.random() * cap));
    }
    const randSign = Math.random() < 0.5 ? 1 : -1;
    return randSign * (1 + Math.floor(Math.random() * Math.max(3, Math.min(12, def.maxSingle))));
  }

  /* ── Spawn & Animate Falling Bubbles ─────────────────────────── */
  function spawnBubble(initialY = -72) {
    const arena = $('arena');
    const w = arena.clientWidth || 360;
    const def = state.levelDef;
    if (state.bubbles.length >= def.maxBubbles) return;

    const signed = chooseNextBubbleValue();
    const absVal = Math.abs(signed);
    const size = w < 440 ? (absVal >= 10 ? 64 : 58) : (absVal >= 10 ? 74 : 66);

    const lanes = Math.max(3, Math.floor((w - 20) / (size + 14)));
    let lane = Math.floor(Math.random() * lanes);
    if (lane === state.lastLane) lane = (lane + 1) % lanes;
    state.lastLane = lane;

    const arenaW = $('arena').clientWidth || 360;
    const swayAmp = 8 + Math.random() * 14;
    const minBase = swayAmp + 8;
    const maxBase = Math.max(minBase, arenaW - size - swayAmp - 8);
    const laneWidth = (maxBase - minBase) / Math.max(1, lanes - 1);
    const baseX = lanes === 1 ? (arenaW - size) / 2 : minBase + lane * laneWidth;

    const el = document.createElement('button');
    el.type = 'button';
    const paletteIdx = Math.floor(Math.random() * 4);
    el.className = `n-bubble ${signed < 0 ? 'neg' : `c${paletteIdx}`}`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    const showPlus = state.mode === 'mixed' && signed > 0;
    el.textContent = signed < 0 ? `−${absVal}` : (showPlus ? `+${absVal}` : `${absVal}`);
    el.setAttribute('aria-label', `Catch ${signed < 0 ? 'minus ' + absVal : absVal}`);

    const bubble = {
      id: state.nextBubbleId++,
      signed,
      el,
      baseX,
      x: baseX,
      y: initialY,
      size,
      speed: def.speed * (0.86 + Math.random() * 0.34),
      swayAmp,
      swayFreq: 1.1 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      vxBounce: 0,
      vyBounce: 0,
      popping: false,
    };

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleCatchBubble(bubble);
    });

    arena.appendChild(el);
    state.bubbles.push(bubble);
    positionBubble(bubble, 0);
  }

  function positionBubble(b, tSec) {
    const arenaW = $('arena').clientWidth || 360;
    const sway = Math.sin(tSec * b.swayFreq + b.phase) * b.swayAmp;
    b.x = Math.max(6, Math.min(arenaW - b.size - 6, b.baseX + sway));
    b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
  }

  function startBubbleLoop() {
    state.lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - state.lastTs) / 1000);
      state.lastTs = now;

      if (!state.paused && !state.locked && state.screen === 'game') {
        const arenaH = $('arena').clientHeight || 420;
        const arenaW = $('arena').clientWidth || 360;
        const tSec = now / 1000;

        state.spawnAccum += dt * 1000;
        if (state.spawnAccum >= state.levelDef.spawnMs) {
          state.spawnAccum = 0;
          spawnBubble(-74);
        }

        for (let i = state.bubbles.length - 1; i >= 0; i--) {
          const b = state.bubbles[i];
          if (b.popping) continue;
          if (b.vxBounce !== 0 || b.vyBounce !== 0) {
            b.baseX += b.vxBounce * dt;
            b.y += b.vyBounce * dt;
            b.vxBounce *= 0.92;
            b.vyBounce *= 0.92;
            if (Math.abs(b.vxBounce) < 8) b.vxBounce = 0;
            if (Math.abs(b.vyBounce) < 8) b.vyBounce = 0;
            b.baseX = Math.max(4, Math.min(arenaW - b.size - 4, b.baseX));
          } else {
            b.y += b.speed * dt;
          }
          positionBubble(b, tSec);

          if (b.y > arenaH + 30) {
            b.el.remove();
            state.bubbles.splice(i, 1);
          }
        }
      }
      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  /* ── Floating Popups Inside Arena ────────────────────────────── */
  function spawnFloatPop(x, y, text, isWarn = false) {
    const p = document.createElement('div');
    p.className = `float-pop ${isWarn ? 'warn' : ''}`;
    p.textContent = text;
    const arenaW = $('arena').clientWidth || 340;
    const clampedX = Math.max(isWarn ? 112 : 30, Math.min(arenaW - (isWarn ? 112 : 30), x));
    p.style.left = `${clampedX}px`;
    p.style.top = `${Math.max(10, y)}px`;
    $('arena').appendChild(p);
    setTimeout(() => p.remove(), isWarn ? 1360 : 740);
  }

  /* ── Catch Bubble Logic (with Friendly Exceed Prevention!) ───── */
  function handleCatchBubble(b) {
    if (b.popping || state.paused || state.locked) return;
    const def = state.levelDef;
    const next = state.currentTotal + b.signed;

    const wouldExceedAdd = (state.mode === 'addition' || state.mode === 'time') && next > def.target;
    const wouldDropSub = state.mode === 'subtraction' && next < def.target;
    const wouldExceedMix = state.mode === 'mixed' && (next < 0 || next > def.target + 12);

    if (wouldExceedAdd || wouldDropSub || wouldExceedMix) {
      sfx.boing();
      state.oopsCount += 1;
      state.combo = 0;
      $('hudComboVal').textContent = '0';

      // Cute bounce animation
      b.vxBounce = (Math.random() < 0.5 ? -1 : 1) * 140;
      b.vyBounce = -120;
      b.el.classList.remove('reject');
      void b.el.offsetWidth;
      b.el.classList.add('reject');

      let explain;
      if (wouldExceedAdd) {
        const rem = def.target - state.currentTotal;
        explain = `${state.currentTotal} + ${b.signed} = ${next} (over ${def.target}!). Need ${rem} or less!`;
      } else if (wouldDropSub) {
        const rem = state.currentTotal - def.target;
        explain = `${state.currentTotal} − ${Math.abs(b.signed)} = ${next} (below ${def.target}!). Catch −${rem} or less!`;
      } else {
        explain = next < 0
          ? `Oops! That would go below 0!`
          : `Whoa! Keep it close to ${def.target}!`;
      }
      spawnFloatPop(b.x + b.size / 2, b.y, explain, true);
      return;
    }

    // Valid Catch! Pop bubble with juicy effects!
    b.popping = true;
    const rect = b.el.getBoundingClientRect();
    b.el.classList.add('popping');
    setTimeout(() => {
      b.el.remove();
      state.bubbles = state.bubbles.filter((x) => x.id !== b.id);
    }, 200);

    state.currentTotal = next;
    state.caught.push(b.signed);
    state.combo += 1;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;

    sfx.pop(state.combo);
    fx.splash(rect.left + rect.width / 2, rect.top + rect.height / 2, b.signed < 0 ? '#fb7185' : '#38bdf8', 12);
    spawnFloatPop(b.x + b.size / 2, b.y + 8, b.signed < 0 ? `−${Math.abs(b.signed)}` : `+${b.signed}`, false);

    $('hudComboVal').textContent = state.combo;
    renderCaughtStrip();
    updateProgressUI(true);

    // Check Target Match!
    if (state.currentTotal === def.target) {
      state.locked = true;
      sfx.win();
      if (state.mode === 'time') handleTimeClear();
      else handleLevelComplete();
    }
  }

  /* ── Rewards & Completions ───────────────────────────────────── */
  function buildEquation() {
    const def = state.levelDef;
    const parts = [];
    if (def.start !== 0) parts.push(`${def.start}`);
    state.caught.forEach((v, idx) => {
      if (idx === 0 && def.start === 0) parts.push(v < 0 ? `−${Math.abs(v)}` : `${v}`);
      else parts.push(v < 0 ? `− ${Math.abs(v)}` : `+ ${v}`);
    });
    return `${parts.join(' ')} = ${def.target}`;
  }

  function handleLevelComplete() {
    fx.confetti();
    const def = state.levelDef;
    const stars = state.oopsCount === 0 ? 3 : state.oopsCount <= 2 ? 2 : 1;
    const coins = 12 + stars * 6 + Math.floor(def.levelNum / 5) * 2;
    const score = 100 * stars + state.bestCombo * 15;

    const map = state.save.stars[state.mode];
    const prev = map[def.levelNum] || 0;
    if (stars > prev) map[def.levelNum] = stars;
    state.save.coins += coins;
    persist();
    updateHeader();

    const unlocks = [];
    BG_THEMES.forEach((t) => {
      if (t.stars > totalStars() - (stars - prev > 0 ? stars - prev : 0) && t.stars <= totalStars()) {
        unlocks.push(`Background: ${t.name}`);
      }
    });

    $('winEmoji').textContent = stars === 3 ? '🏆' : '🎉';
    $('winTitle').textContent = stars === 3 ? 'Bubble Master!' : 'Target Matched!';
    $('winSub').textContent = `Level ${def.levelNum} cleared!`;
    $('winEquation').textContent = buildEquation();
    $('winCoins').textContent = `🪙 +${coins}`;
    $('winScore').textContent = `⭐ +${score} pts`;

    document.querySelectorAll('#winStars .w-star').forEach((s) => {
      const i = Number(s.dataset.idx);
      s.classList.remove('lit');
      setTimeout(() => { if (i <= stars) s.classList.add('lit'); }, i * 140);
    });

    const u = $('winUnlock');
    if (unlocks.length) { u.hidden = false; u.textContent = `Unlocked: ${unlocks.join(', ')}!`; }
    else u.hidden = true;

    $('winNextBtn').textContent = def.levelNum < 50 ? 'Next Level ▶' : 'Back to Levels';
    setTimeout(() => { $('modalWin').hidden = false; }, 380);
  }

  function handleTimeClear() {
    state.timeCleared += 1;
    const pts = 100 + Math.min(state.combo, 6) * 25;
    const coins = 8 + Math.floor(state.combo / 2) * 3;
    state.timeScore += pts;
    state.timeCoins += coins;
    state.save.coins += coins;

    let msg = `+${pts} pts!`;
    if (state.timeCleared % 3 === 0) {
      state.timeLeft += 3;
      msg += ' +3s BONUS!';
      updateTimerUI();
    }
    persist();
    updateHeader();
    $('hudSolvedVal').textContent = state.timeCleared;
    fx.confetti();
    showArenaMsg(msg, 1100);

    setTimeout(() => {
      if (state.timeLeft <= 0) return;
      state.levelDef = makeTimeRound(state.timeCleared);
      setupRound();
    }, 520);
  }

  function finishTimeAttack() {
    state.locked = true;
    sfx.timeUp();
    if (state.timeScore > state.save.timeBestScore) state.save.timeBestScore = state.timeScore;
    if (state.timeCleared > state.save.timeBestCleared) state.save.timeBestCleared = state.timeCleared;
    persist();
    updateHeader();

    $('sumCleared').textContent = state.timeCleared;
    $('sumScore').textContent = state.timeScore;
    $('sumCoins').textContent = `+${state.timeCoins}`;
    $('sumBest').textContent = state.save.timeBestScore;
    $('modalTimeEnd').hidden = false;
  }

  /* ── Pause Toggle ────────────────────────────────────────────── */
  function togglePause() {
    if (state.screen !== 'game' || state.locked) return;
    state.paused = !state.paused;
    $('pauseOverlay').hidden = !state.paused;
    $('pauseBtn').textContent = state.paused ? '▶' : '⏸';
    sfx.tap();
  }

  /* ── Shop Modal (Bubble Designs & Backgrounds) ───────────────── */
  function openShop() {
    sfx.tap();
    $('resetStartBtn').hidden = false;
    $('resetConfirm').hidden = true;
    renderShop();
    $('modalShop').hidden = false;
  }

  function renderShop() {
    const stars = totalStars();
    $('shopCoins').textContent = state.save.coins;
    $('shopStars').textContent = stars;
    document.querySelectorAll('.shop-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === state.shopTab));

    const grid = $('shopGrid');
    grid.innerHTML = '';

    if (state.shopTab === 'bubbles') {
      BUBBLE_SKINS.forEach((s) => {
        const owned = state.save.unlockedBubbles.includes(s.id);
        const equipped = state.save.bubbleSkin === s.id;
        const canBuy = !owned && state.save.coins >= s.cost;
        const card = document.createElement('div');
        card.className = `shop-item ${equipped ? 'equipped' : ''} ${!owned ? 'locked' : ''}`;
        card.innerHTML = `<div class="shop-prev" style="background:${s.preview};">${s.label}</div><div class="shop-name">${s.name}</div><div class="shop-req">${owned ? 'Owned' : `🪙 ${s.cost} coins`}</div>`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pill-btn pill-sm ${equipped ? '' : (owned || canBuy) ? 'pill-gold' : ''}`;
        btn.disabled = equipped || (!owned && !canBuy);
        btn.textContent = equipped ? 'Active ✓' : owned ? 'Use' : canBuy ? 'Buy' : 'Need Coins';
        btn.addEventListener('click', () => {
          if (!owned) {
            if (state.save.coins < s.cost) return;
            state.save.coins -= s.cost;
            state.save.unlockedBubbles.push(s.id);
            sfx.buy();
            showToast(`Unlocked ${s.name}! 🎉`);
          } else {
            sfx.tap();
          }
          state.save.bubbleSkin = s.id;
          persist();
          applyLook();
          updateHeader();
          renderShop();
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
    } else {
      BG_THEMES.forEach((t) => {
        const unlocked = stars >= t.stars;
        const equipped = state.save.bgTheme === t.id;
        const card = document.createElement('div');
        card.className = `shop-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
        card.innerHTML = `<div class="shop-prev bg-prev" style="background:${t.preview};"></div><div class="shop-name">${t.name}</div><div class="shop-req">${t.stars === 0 ? 'Starter' : `★ ${t.stars} stars`}</div>`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pill-btn pill-sm ${equipped ? '' : unlocked ? 'pill-gold' : ''}`;
        btn.disabled = equipped || !unlocked;
        btn.textContent = equipped ? 'Active ✓' : unlocked ? 'Use' : '🔒 Locked';
        btn.addEventListener('click', () => {
          if (!unlocked || equipped) return;
          sfx.tap();
          state.save.bgTheme = t.id;
          persist();
          applyLook();
          renderShop();
          showToast(`${t.name} applied!`);
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
    }
  }

  /* ── Events ──────────────────────────────────────────────────── */
  function bind() {
    $('brandBtn').addEventListener('click', () => { stopGameLoops(); sfx.tap(); updateHeader(); showScreen('home'); });
    $('soundBtn').addEventListener('click', () => { state.save.sound = !state.save.sound; persist(); updateHeader(); if (state.save.sound) sfx.tap(); });
    $('shopBtn').addEventListener('click', openShop);
    $('homeShopBtn').addEventListener('click', openShop);
    $('helpBtn').addEventListener('click', () => { sfx.tap(); $('modalHelp').hidden = false; });

    document.querySelectorAll('.mode-card').forEach((c) => {
      c.addEventListener('click', () => {
        const m = c.dataset.mode;
        if (m === 'time') startTimeAttack();
        else openLevels(m);
      });
    });

    $('levelsBackBtn').addEventListener('click', () => { sfx.tap(); updateHeader(); showScreen('home'); });
    $('playNextBtn').addEventListener('click', () => startLevel(state.browseMode, unlockedCap(state.browseMode)));

    $('gameBackBtn').addEventListener('click', () => {
      stopGameLoops();
      sfx.tap();
      if (state.mode === 'time') { updateHeader(); showScreen('home'); }
      else openLevels(state.mode);
    });

    $('pauseBtn').addEventListener('click', togglePause);
    $('resumeBtn').addEventListener('click', togglePause);
    $('restartBtn').addEventListener('click', () => {
      if (state.mode === 'time') startTimeAttack();
      else startLevel(state.mode, state.levelDef.levelNum);
    });

    $('undoBtn').addEventListener('click', () => {
      if (state.caught.length > 0) releaseCaughtAt(state.caught.length - 1);
    });

    $('winReplayBtn').addEventListener('click', () => { $('modalWin').hidden = true; startLevel(state.mode, state.levelDef.levelNum); });
    $('winNextBtn').addEventListener('click', () => {
      $('modalWin').hidden = true;
      if (state.levelDef.levelNum < 50) startLevel(state.mode, state.levelDef.levelNum + 1);
      else openLevels(state.mode);
    });
    $('winLevelsBtn').addEventListener('click', () => { $('modalWin').hidden = true; openLevels(state.mode); });

    $('timeHomeBtn').addEventListener('click', () => { $('modalTimeEnd').hidden = true; updateHeader(); showScreen('home'); });
    $('timeAgainBtn').addEventListener('click', () => { $('modalTimeEnd').hidden = true; startTimeAttack(); });

    document.querySelectorAll('.shop-tab').forEach((t) => {
      t.addEventListener('click', () => { sfx.tap(); state.shopTab = t.dataset.tab; renderShop(); });
    });
    document.querySelectorAll('[data-close]').forEach((b) => {
      b.addEventListener('click', () => { sfx.tap(); $(b.dataset.close).hidden = true; });
    });
    ['modalShop', 'modalHelp'].forEach((id) => {
      $(id).addEventListener('click', (e) => { if (e.target.id === id) $(id).hidden = true; });
    });

    $('resetStartBtn').addEventListener('click', () => { $('resetStartBtn').hidden = true; $('resetConfirm').hidden = false; });
    $('resetKeepBtn').addEventListener('click', () => { $('resetConfirm').hidden = true; $('resetStartBtn').hidden = false; });
    $('resetYesBtn').addEventListener('click', () => {
      state.save = defaultSave();
      persist(); applyLook(); updateHeader(); renderShop();
      $('resetConfirm').hidden = true; $('resetStartBtn').hidden = false;
      showToast('Progress reset!');
    });

    window.addEventListener('resize', () => {
      const arenaW = $('arena').clientWidth || 360;
      const tSec = performance.now() / 1000;
      state.bubbles.forEach((b) => {
        const minX = 6;
        const maxX = Math.max(minX, arenaW - b.size - 6);
        b.baseX = Math.max(minX, Math.min(maxX, b.baseX));
        positionBubble(b, tSec);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { $('modalShop').hidden = true; $('modalHelp').hidden = true; return; }
      if (state.screen !== 'game') return;
      if (e.key.toLowerCase() === 'p' || e.key === ' ') {
        e.preventDefault();
        togglePause();
      } else if (e.key === 'Backspace' || (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey))) {
        if (state.caught.length > 0) {
          e.preventDefault();
          releaseCaughtAt(state.caught.length - 1);
        }
      }
    });
  }

  function init() {
    fx.init();
    applyLook();
    updateHeader();
    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
