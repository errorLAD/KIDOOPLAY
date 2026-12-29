/* ═══════════════════════════════════════════════════════════════════
   PIZZA FRACTIONS – Cute Cartoon Fraction Game Engine
   Zero backend • 50 Exact-Fraction Levels • Learn / Shop / Time Modes
   Equivalent Fractions • Toppings, Crusts & Restaurant Unlocks
   ═══════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const STORAGE_KEY = 'pizza_fractions_save_v1';

  /* ── Fraction Math Helpers (exact integer arithmetic) ────────── */
  function gcd(a, b) {
    let x = Math.abs(a), y = Math.abs(b);
    while (y !== 0) { const t = y; y = x % y; x = t; }
    return x || 1;
  }

  function fractionsEqual(n1, d1, n2, d2) {
    return n1 * d2 === n2 * d1;
  }

  function simplify(n, d) {
    const g = gcd(n, d);
    return { num: n / g, den: d / g };
  }

  function targetSliceCount(orderNum, orderDen, pizzaSlices) {
    // Exact integer check: returns null if not representable evenly
    const val = orderNum * pizzaSlices;
    return val % orderDen === 0 ? val / orderDen : null;
  }

  /* ── Cute Cartoon Customers ──────────────────────────────────── */
  const CUSTOMERS = [
    { name: 'Barnaby Bear',   emoji: '🐻', bg: '#ffedd5' },
    { name: 'Pippa Panda',    emoji: '🐼', bg: '#e2e8f0' },
    { name: 'Foxy Felix',     emoji: '🦊', bg: '#fed7aa' },
    { name: 'Chef Bunny',     emoji: '🐰', bg: '#fce7f3' },
    { name: 'Leo the Lion',   emoji: '🦁', bg: '#fef08a' },
    { name: 'Mimi Cat',       emoji: '🐱', bg: '#e0e7ff' },
    { name: 'Toby Frog',      emoji: '🐸', bg: '#dcfce7' },
    { name: 'Penny Penguin',  emoji: '🐧', bg: '#e0f2fe' },
  ];

  /* ── 5 Chapters (50 Progressive Levels) ──────────────────────── */
  const CHAPTERS = [
    { id: 0, name: 'Warm Oven',       emoji: '🔥', range: [1, 10],  desc: 'Levels 1–10 • Halves & Quarters' },
    { id: 1, name: 'Herb Garden',     emoji: '🌿', range: [11, 20], desc: 'Levels 11–20 • Thirds & Mixed Cuts' },
    { id: 2, name: 'Cheesy Bistro',   emoji: '🧀', range: [21, 30], desc: 'Levels 21–30 • Fifths & First Equivalents' },
    { id: 3, name: 'Slice City',      emoji: '🏙️', range: [31, 40], desc: 'Levels 31–40 • Eighths & Big Pizzas' },
    { id: 4, name: 'Master Pizzeria', emoji: '👑', range: [41, 50], desc: 'Levels 41–50 • Equivalent Fraction Challenges!' },
  ];

  /* ── Unlockable Kitchen Shop Items ───────────────────────────── */
  const TOPPINGS = [
    { id: 'pepperoni', name: 'Pepperoni',     stars: 0,  icon: '🔴' },
    { id: 'mushroom',  name: 'Mushrooms',     stars: 6,  icon: '🍄' },
    { id: 'olive',     name: 'Sweet Olives',  stars: 14, icon: '🫒' },
    { id: 'pineapple', name: 'Pineapple',     stars: 24, icon: '🍍' },
    { id: 'pepper',    name: 'Bell Peppers',  stars: 36, icon: '🫑' },
    { id: 'star',      name: 'Magic Stars',   stars: 50, icon: '⭐' },
  ];

  const CRUSTS = [
    { id: 'classic',  name: 'Classic Gold',    stars: 0,  icon: '🥐' },
    { id: 'herb',     name: 'Herb Garden',     stars: 10, icon: '🌿' },
    { id: 'stuffed',  name: 'Stuffed Cheese',  stars: 22, icon: '🧀' },
    { id: 'charcoal', name: 'Woodfire Dark',   stars: 34, icon: '🔥' },
    { id: 'royal',    name: 'Royal Berry',     stars: 48, icon: '👑' },
  ];

  const DECOS = [
    { id: 'checkered', name: 'Cozy Checkered',    stars: 0,  icon: '🧺' },
    { id: 'patio',     name: 'Sunny Patio',       stars: 8,  icon: '☀️' },
    { id: 'mint',      name: 'Mint Café',         stars: 18, icon: '🍃' },
    { id: 'sunset',    name: 'Sunset Pizzeria',   stars: 30, icon: '🌅' },
    { id: 'starlight', name: 'Starlight Rooftop', stars: 44, icon: '✨' },
  ];

  /* ── 50 Exact, Mathematically Verified Levels ────────────────── */
  const RAW_LEVELS = [
    // Chapter 1: Warm Oven (Halves & Quarters)
    [1,2,2], [1,4,4], [2,4,4], [3,4,4], [2,2,2],
    [1,2,4], [3,4,4], [4,4,4], [1,4,4], [1,2,4],
    // Chapter 2: Herb Garden (Thirds & Mixed)
    [1,3,3], [2,3,3], [3,3,3], [1,2,2], [2,3,3],
    [1,3,3], [3,4,4], [1,3,6], [2,3,6], [1,2,6],
    // Chapter 3: Cheesy Bistro (Fifths & Equivalents)
    [1,5,5], [2,5,5], [3,5,5], [4,5,5], [5,5,5],
    [2,4,4], [2,3,6], [3,5,5], [1,2,6], [4,5,5],
    // Chapter 4: Slice City (Eighths & Bigger Pizzas)
    [1,8,8], [3,8,8], [5,8,8], [7,8,8], [1,2,8],
    [1,4,8], [3,4,8], [6,8,8], [2,8,8], [4,8,8],
    // Chapter 5: Master Pizzeria (Equivalent Mastery)
    [2,4,8], [2,6,3], [4,6,3], [4,8,4], [6,8,4],
    [2,8,4], [3,6,4], [1,2,8], [3,4,8], [5,6,6],
  ];

  const LEVELS = RAW_LEVELS.map(([num, den, slices], idx) => {
    const levelNum = idx + 1;
    const isEquiv = den !== slices;
    return {
      levelNum,
      orderNum: num,
      orderDen: den,
      pizzaSlices: slices,
      neededSlices: targetSliceCount(num, den, slices),
      isEquiv,
      customer: CUSTOMERS[idx % CUSTOMERS.length],
    };
  });

  const WORD_NUMS = {
    1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight',
  };
  const DEN_WORDS = {
    2: ['half', 'halves'],
    3: ['third', 'thirds'],
    4: ['quarter', 'quarters'],
    5: ['fifth', 'fifths'],
    6: ['sixth', 'sixths'],
    8: ['eighth', 'eighths'],
  };

  function fractionWords(n, d) {
    const pair = DEN_WORDS[d];
    if (!pair) return `${n} out of ${d}`;
    return `${WORD_NUMS[n] || n} ${n === 1 ? pair[0] : pair[1]}`;
  }

  /* ── Save State (localStorage) ───────────────────────────────── */
  function defaultSave() {
    return {
      stars: {},       // { "1": 3, ... }
      score: 0,
      timeBestServed: 0,
      timeBestScore: 0,
      timeBestCombo: 0,
      topping: 'pepperoni',
      crust: 'classic',
      deco: 'checkered',
      sound: true,
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      return defaultSave();
    }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch {}
  }

  function totalStars() {
    return Object.values(state.save.stars).reduce((a, b) => a + b, 0);
  }

  function unlockedCap() {
    let highest = 0;
    for (const [k, v] of Object.entries(state.save.stars)) {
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
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },
    tone(freq, type, dur, delay = 0, vol = 0.14, slide = null) {
      if (!state.save.sound) return;
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    },
    sliceOn()  { this.tone(520, 'sine', 0.09, 0, 0.14, 700); },
    sliceOff() { this.tone(420, 'sine', 0.08, 0, 0.11, 290); },
    tap()      { this.tone(560, 'triangle', 0.06, 0, 0.09, 640); },
    hint()     { this.tone(660, 'sine', 0.12, 0, 0.11); this.tone(880, 'sine', 0.16, 0.08, 0.11); },
    wrong()    { this.tone(240, 'sawtooth', 0.14, 0, 0.09, 180); this.tone(180, 'sawtooth', 0.2, 0.12, 0.08, 130); },
    bell()     {
      this.tone(784, 'triangle', 0.18, 0, 0.16);
      this.tone(1046.5, 'sine', 0.34, 0.08, 0.18);
      this.tone(1318.5, 'sine', 0.36, 0.16, 0.12);
    },
    unlock()   { [587, 740, 880, 1175].forEach((f, i) => this.tone(f, 'triangle', 0.22, i * 0.07, 0.14)); },
    tick()     { this.tone(880, 'square', 0.04, 0, 0.05); },
    close()    { this.tone(440, 'triangle', 0.2, 0, 0.14, 300); this.tone(300, 'triangle', 0.32, 0.18, 0.14, 210); },
  };

  /* ── Confetti Canvas ─────────────────────────────────────────── */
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
    burst(count = 42) {
      const colors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f97316', '#ec4899'];
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.48;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 9;
        this.parts.push({
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 4.5,
          size: 6 + Math.random() * 7,
          color: colors[i % colors.length],
          life: 1, decay: 0.015 + Math.random() * 0.008,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.24,
        });
      }
      if (!this.raf) this.loop();
    },
    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.rot += p.vr; p.life -= p.decay;
        if (p.life <= 0) { this.parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      this.raf = this.parts.length ? requestAnimationFrame(() => this.loop()) : null;
    },
  };

  /* ── App State ───────────────────────────────────────────────── */
  const state = {
    save: loadSave(),
    screen: 'home',
    chapter: 0,
    shopTab: 'toppings',

    mode: 'shop',      // 'learn' | 'shop' | 'time'
    order: null,
    selected: new Set(),
    wrongCount: 0,
    usedHint: false,
    locked: false,

    // Learn
    learnCut: 4,

    // Time challenge
    timeLeft: 60,
    timerId: null,
    timeServed: 0,
    timeScore: 0,
    combo: 0,
    bestCombo: 0,

    toastTimer: null,
  };

  const $ = (id) => document.getElementById(id);

  function showScreen(name) {
    state.screen = name;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $({ home: 'screenHome', levels: 'screenLevels', game: 'screenGame' }[name]).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showToast(msg, dur = 2100) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.classList.remove('visible'), dur);
  }

  function applyLook() {
    document.body.className = `deco-${state.save.deco} crust-${state.save.crust}`;
  }

  function updateHeader() {
    $('headerStars').textContent = totalStars();
    $('headerScore').textContent = state.save.score;
    $('soundIco').textContent = state.save.sound ? '🔊' : '🔇';
    $('soundBtn').setAttribute('aria-pressed', state.save.sound ? 'true' : 'false');

    const done = Object.values(state.save.stars).filter((s) => s > 0).length;
    $('homeLevelsMeta').textContent = `${done} / 50 levels`;
    $('homeTimeMeta').textContent = `Best: ${state.save.timeBestServed} served`;
  }

  /* ── Level Map ───────────────────────────────────────────────── */
  function openLevels() {
    stopTimer();
    sfx.tap();
    state.chapter = Math.min(4, Math.floor((unlockedCap() - 1) / 10));
    renderChapters();
    renderLevelsGrid();
    showScreen('levels');
  }

  function renderChapters() {
    const wrap = $('chapterTabs');
    wrap.innerHTML = '';
    CHAPTERS.forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chap-tab ${state.chapter === ch.id ? 'active' : ''}`;
      b.textContent = `${ch.emoji} ${ch.name}`;
      b.addEventListener('click', () => {
        sfx.tap();
        state.chapter = ch.id;
        renderChapters();
        renderLevelsGrid();
      });
      wrap.appendChild(b);
    });
  }

  function renderLevelsGrid() {
    const ch = CHAPTERS[state.chapter];
    const [start, end] = ch.range;
    const cap = unlockedCap();
    $('chapEmoji').textContent = ch.emoji;
    $('chapName').textContent = ch.name;
    $('chapDesc').textContent = ch.desc;

    let chStars = 0;
    const grid = $('levelsGrid');
    grid.innerHTML = '';

    for (let i = start; i <= end; i++) {
      const lvl = LEVELS[i - 1];
      const earned = state.save.stars[i] || 0;
      chStars += earned;
      const unlocked = i <= cap;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `lvl-tile ${!unlocked ? 'locked' : earned > 0 ? 'done' : i === cap ? 'current' : ''}`;
      tile.disabled = !unlocked;
      const starsHtml = [1, 2, 3].map((n) => `<span class="${n <= earned ? 'lit' : ''}">★</span>`).join('');
      tile.innerHTML = unlocked
        ? `<span class="lvl-num">${i}</span><span class="lvl-frac">${lvl.orderNum}/${lvl.orderDen}</span><span class="lvl-stars">${starsHtml}</span>`
        : `<span class="lvl-num">🔒</span><span class="lvl-frac">Lvl ${i}</span><span class="lvl-stars">···</span>`;
      if (unlocked) tile.addEventListener('click', () => startShopLevel(i));
      grid.appendChild(tile);
    }
    $('chapStars').textContent = `${chStars} / 30 ★`;
  }

  /* ── Order Generators for Learn & Time Challenge ─────────────── */
  function makeLearnOrder(slices) {
    const num = 1 + Math.floor(Math.random() * (slices - 1));
    return {
      levelNum: 0,
      orderNum: num,
      orderDen: slices,
      pizzaSlices: slices,
      neededSlices: num,
      isEquiv: false,
      customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)],
    };
  }

  function makeTimeOrder(idx) {
    const pool = idx < 3
      ? [[1,2,2],[1,4,4],[3,4,4],[1,3,3],[2,3,3]]
      : idx < 7
        ? [[1,2,4],[2,4,4],[3,4,4],[2,5,5],[3,5,5],[4,5,5],[3,8,8],[5,8,8]]
        : [[1,2,8],[1,4,8],[3,4,8],[2,3,6],[1,3,6],[2,4,8],[5,8,8],[7,8,8],[4,5,5]];
    const [num, den, slices] = pool[Math.floor(Math.random() * pool.length)];
    return {
      levelNum: idx + 1,
      orderNum: num,
      orderDen: den,
      pizzaSlices: slices,
      neededSlices: targetSliceCount(num, den, slices),
      isEquiv: den !== slices,
      customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)],
    };
  }

  /* ── Timer Helpers ───────────────────────────────────────────── */
  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  function updateTimerUI() {
    $('hudTimerVal').textContent = `${Math.max(0, state.timeLeft)}s`;
    $('hudTimer').classList.toggle('urgent', state.timeLeft <= 10);
  }

  /* ── Start Modes ─────────────────────────────────────────────── */
  function startLearnMode() {
    stopTimer();
    sfx.tap();
    state.mode = 'learn';
    state.learnCut = 4;
    state.order = makeLearnOrder(4);
    syncCutButtons();
    setupRound();
    showScreen('game');
  }

  function startShopLevel(num) {
    stopTimer();
    sfx.tap();
    state.mode = 'shop';
    state.order = LEVELS[num - 1];
    setupRound();
    showScreen('game');
  }

  function startTimeChallenge() {
    stopTimer();
    sfx.tap();
    state.mode = 'time';
    state.timeLeft = 60;
    state.timeServed = 0;
    state.timeScore = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.order = makeTimeOrder(0);
    setupRound();
    showScreen('game');
    updateTimerUI();

    state.timerId = setInterval(() => {
      state.timeLeft -= 1;
      updateTimerUI();
      if (state.timeLeft <= 10 && state.timeLeft > 0) sfx.tick();
      if (state.timeLeft <= 0) {
        stopTimer();
        finishTimeChallenge();
      }
    }, 1000);
  }

  function syncCutButtons() {
    document.querySelectorAll('.cut-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.cut) === state.learnCut);
    });
  }

  /* ── Setup Round UI ──────────────────────────────────────────── */
  function setupRound() {
    const o = state.order;
    state.selected = new Set();
    state.wrongCount = 0;
    state.usedHint = false;
    state.locked = false;

    const isTime = state.mode === 'time';
    const isLearn = state.mode === 'learn';

    $('learnBar').hidden = !isLearn;
    $('hudTimer').hidden = !isTime;
    $('hudCombo').hidden = !isTime;
    $('hudServed').hidden = !isTime;

    if (isLearn) $('hudMode').textContent = 'LEARN MODE';
    else if (isTime) {
      $('hudMode').textContent = 'TIME RUSH';
      $('hudComboVal').textContent = state.combo;
      $('hudServedVal').textContent = state.timeServed;
    } else {
      $('hudMode').textContent = `SHOP • LVL ${o.levelNum}`;
    }

    $('customerEmoji').textContent = o.customer.emoji;
    $('customerAvatar').style.background = o.customer.bg;
    $('customerName').textContent = o.customer.name;
    $('customerCard').classList.remove('happy', 'shake');

    $('orderFrac').innerHTML = `<span class="fn">${o.orderNum}</span><span class="fbar"></span><span class="fd">${o.orderDen}</span>`;
    $('orderNote').textContent = o.isEquiv
      ? `Equivalent challenge! Pizza has ${o.pizzaSlices} equal slices.`
      : `${fractionWords(o.orderNum, o.orderDen)} (${o.orderNum} of ${o.pizzaSlices} slices)`;

    $('hintCompare').hidden = true;
    $('pizzaBoard').classList.remove('serving');
    $('serveBanner').classList.remove('show');

    renderPizza();
    updateLiveFraction();
  }

  /* ── SVG Pizza & Topping Renderer ────────────────────────────── */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  }

  function polar(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function toppingSvg(cx, cy, idx) {
    const g = el('g', { class: 'slice-topping' });
    const t = state.save.topping;
    if (t === 'pepperoni') {
      g.appendChild(el('circle', { cx, cy, r: 11, fill: '#ef4444', stroke: '#7f1d1d', 'stroke-width': 2.5 }));
      g.appendChild(el('circle', { cx: cx - 3, cy: cy - 3, r: 2.2, fill: '#fca5a5' }));
    } else if (t === 'mushroom') {
      g.appendChild(el('rect', { x: cx - 3.5, y: cy, width: 7, height: 8, rx: 2, fill: '#fef3c7', stroke: '#78350f', 'stroke-width': 2 }));
      g.appendChild(el('path', { d: `M${cx - 10} ${cy + 1} A10 9 0 0 1 ${cx + 10} ${cy + 1} Z`, fill: '#fde68a', stroke: '#78350f', 'stroke-width': 2 }));
    } else if (t === 'olive') {
      g.appendChild(el('circle', { cx, cy, r: 8.5, fill: '#1e293b', stroke: '#0f172a', 'stroke-width': 2 }));
      g.appendChild(el('circle', { cx, cy, r: 3.5, fill: 'var(--cheese-sel)' }));
    } else if (t === 'pineapple') {
      g.appendChild(el('polygon', { points: `${cx - 8},${cy + 6} ${cx + 8},${cy + 6} ${cx},${cy - 9}`, fill: '#facc15', stroke: '#a16207', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    } else if (t === 'pepper') {
      g.appendChild(el('circle', { cx, cy, r: 8.5, fill: 'none', stroke: idx % 2 === 0 ? '#16a34a' : '#f97316', 'stroke-width': 4.5 }));
    } else {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? 11 : 4.8;
        const p = polar(cx, cy, rr, i * 36);
        pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      g.appendChild(el('polygon', { points: pts.join(' '), fill: ['#f472b6','#38bdf8','#a78bfa','#4ade80'][idx % 4], stroke: '#1e293b', 'stroke-width': 1.8 }));
    }
    return g;
  }

  function renderPizza() {
    const svg = $('pizzaSvg');
    svg.innerHTML = '';
    const n = state.order.pizzaSlices;
    const cx = 180, cy = 180, rOuter = 166, rInner = 142;

    // Base outer crust ring
    svg.appendChild(el('circle', { cx, cy, r: rOuter, fill: 'var(--crust-outer)', stroke: '#1e293b', 'stroke-width': 5 }));
    svg.appendChild(el('circle', { cx, cy, r: rOuter - 8, fill: 'var(--crust-inner)' }));

    const step = 360 / n;
    for (let i = 0; i < n; i++) {
      const a0 = i * step;
      const a1 = (i + 1) * step;
      const p0 = polar(cx, cy, rInner, a0);
      const p1 = polar(cx, cy, rInner, a1);
      const largeArc = step > 180 ? 1 : 0;
      const d = `M ${cx} ${cy} L ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${rInner} ${rInner} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`;

      const isSel = state.selected.has(i);
      const sliceG = el('g', {
        class: `pizza-slice ${isSel ? 'selected' : ''}`,
        'data-idx': i,
        role: 'button',
        tabindex: '0',
        'aria-label': `Slice ${i + 1} of ${n}${isSel ? ', selected' : ''}`,
      });

      const fill = el('path', {
        d,
        class: 'slice-fill',
        fill: isSel ? 'var(--cheese-sel)' : 'var(--dough-idle)',
        stroke: isSel ? 'var(--sauce-sel)' : '#92400e',
        'stroke-width': isSel ? 5.5 : 3.5,
        'stroke-linejoin': 'round',
      });
      sliceG.appendChild(fill);

      if (isSel) {
        // Inner sauce edge ring
        const rMid = rInner - 9;
        const m0 = polar(cx, cy, rMid, a0 + 2);
        const m1 = polar(cx, cy, rMid, a1 - 2);
        sliceG.appendChild(el('path', {
          d: `M ${m0.x.toFixed(1)} ${m0.y.toFixed(1)} A ${rMid} ${rMid} 0 ${largeArc} 1 ${m1.x.toFixed(1)} ${m1.y.toFixed(1)}`,
          fill: 'none',
          stroke: 'var(--sauce-sel)',
          'stroke-width': 6,
          'stroke-linecap': 'round',
          opacity: 0.72,
          'pointer-events': 'none',
        }));

        // Place 1–2 cute toppings depending on slice width
        const midAngle = a0 + step / 2;
        const t1 = polar(cx, cy, n <= 4 ? 86 : 96, midAngle);
        sliceG.appendChild(toppingSvg(t1.x, t1.y, i));
        if (n <= 4) {
          const t2 = polar(cx, cy, 52, midAngle + (n === 2 ? -18 : 0));
          sliceG.appendChild(toppingSvg(t2.x, t2.y, i + 1));
          if (n === 2) {
            const t3 = polar(cx, cy, 98, midAngle + 28);
            sliceG.appendChild(toppingSvg(t3.x, t3.y, i + 2));
          }
        }
      }

      sliceG.addEventListener('click', () => toggleSlice(i));
      sliceG.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleSlice(i);
        }
      });

      svg.appendChild(sliceG);
    }

    // Crisp dark center dot
    svg.appendChild(el('circle', { cx, cy, r: 6, fill: '#1e293b', 'pointer-events': 'none' }));
  }

  function toggleSlice(idx) {
    if (state.locked) return;
    if (state.selected.has(idx)) {
      state.selected.delete(idx);
      sfx.sliceOff();
    } else {
      state.selected.add(idx);
      sfx.sliceOn();
    }
    renderPizza();
    updateLiveFraction();
  }

  function updateLiveFraction() {
    const count = state.selected.size;
    const den = state.order.pizzaSlices;
    $('liveNum').textContent = count;
    $('liveDen').textContent = den;
    $('clearSlicesBtn').disabled = count === 0;

    const badge = $('liveFrac');
    badge.classList.remove('exact', 'wrong');
    if (state.mode === 'learn' && count > 0) {
      if (fractionsEqual(count, den, state.order.orderNum, state.order.orderDen)) {
        badge.classList.add('exact');
      }
    }

    // Keep comparison bars live if hint panel is already open
    if (!$('hintCompare').hidden) {
      const match = count === state.order.neededSlices;
      const track = $('yoursBarTrack');
      track.innerHTML = '';
      for (let i = 0; i < den; i++) {
        const s = document.createElement('div');
        s.className = `cbar-seg ${i < count ? (match ? 'match-fill' : 'yours-fill') : ''}`;
        track.appendChild(s);
      }
      if (match) {
        badge.classList.add('exact');
        $('hintMessage').textContent = `Awesome! ${count}/${den} matches ${state.order.orderNum}/${state.order.orderDen}! Tap Serve!`;
      }
    }
  }

  /* ── Visual Comparison Bar & Hint ────────────────────────────── */
  function showVisualHint(message, pulsePizza = true) {
    const o = state.order;
    const selCount = state.selected.size;
    const needed = o.neededSlices;

    $('hintCompare').hidden = false;
    $('hintMessage').textContent = message;

    const makeSegs = (container, filled, total, cls) => {
      container.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const s = document.createElement('div');
        s.className = `cbar-seg ${i < filled ? cls : ''}`;
        container.appendChild(s);
      }
    };

    const match = selCount === needed;
    makeSegs($('orderBarTrack'), needed, o.pizzaSlices, 'order-fill');
    makeSegs($('yoursBarTrack'), selCount, o.pizzaSlices, match ? 'match-fill' : 'yours-fill');

    if (pulsePizza) {
      document.querySelectorAll('.pizza-slice').forEach((g) => g.classList.remove('hint-slice'));
      for (let i = 0; i < o.pizzaSlices; i++) {
        const shouldBeSelected = i < needed;
        if (shouldBeSelected !== state.selected.has(i)) {
          const slice = $('pizzaSvg').querySelector(`[data-idx="${i}"]`);
          if (slice) slice.classList.add('hint-slice');
        }
      }
    }
  }

  function giveHint() {
    if (state.locked) return;
    sfx.hint();
    state.usedHint = true;
    const o = state.order;
    const needed = o.neededSlices;
    const simp = simplify(o.orderNum, o.orderDen);
    const equivNote = o.isEquiv
      ? ` ${o.orderNum}/${o.orderDen} = ${needed}/${o.pizzaSlices}!`
      : simp.den !== o.orderDen
        ? ` (Same as ${simp.num}/${simp.den})`
        : '';
    showVisualHint(`Color ${needed} out of ${o.pizzaSlices} equal slices!${equivNote}`, true);
  }

  /* ── Serve Pizza Check ───────────────────────────────────────── */
  function servePizza() {
    if (state.locked) return;
    const o = state.order;
    const sel = state.selected.size;
    const exact = fractionsEqual(sel, o.pizzaSlices, o.orderNum, o.orderDen);

    if (!exact) {
      sfx.wrong();
      state.wrongCount += 1;
      if (state.mode === 'time') {
        state.combo = 0;
        $('hudComboVal').textContent = '0';
      }
      const card = $('customerCard');
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
      $('liveFrac').classList.add('wrong');

      const diff = o.neededSlices - sel;
      const msg = sel === 0
        ? `Tap some pizza slices first! Order wants ${o.orderNum}/${o.orderDen}.`
        : diff > 0
          ? `So close! Add ${diff} more slice${diff === 1 ? '' : 's'} to match ${o.orderNum}/${o.orderDen}.`
          : `Oops! Take off ${-diff} slice${-diff === 1 ? '' : 's'} to match ${o.orderNum}/${o.orderDen}.`;
      showVisualHint(msg, false);
      return;
    }

    // Correct! Celebrate and serve!
    state.locked = true;
    sfx.bell();
    fx.burst(46);
    $('customerCard').classList.add('happy');
    $('liveFrac').classList.add('exact');
    $('serveBanner').classList.add('show');
    $('pizzaBoard').classList.add('serving');
    $('hintCompare').hidden = true;

    if (state.mode === 'learn') {
      state.save.score += 20;
      persist();
      updateHeader();
      showToast(`Yum! ${sel}/${o.pizzaSlices} matches ${o.orderNum}/${o.orderDen}!`);
      setTimeout(() => {
        state.order = makeLearnOrder(state.learnCut);
        setupRound();
      }, 950);
      return;
    }

    if (state.mode === 'time') {
      state.timeServed += 1;
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      const pts = 100 + Math.min(state.combo - 1, 5) * 25;
      state.timeScore += pts;
      state.save.score += pts;
      let msg = `+${pts} pts!`;
      if (state.combo % 3 === 0) {
        state.timeLeft += 3;
        msg += ' +3s BONUS!';
        updateTimerUI();
      }
      persist();
      updateHeader();
      $('hudServedVal').textContent = state.timeServed;
      $('hudComboVal').textContent = state.combo;
      showToast(msg, 1000);
      setTimeout(() => {
        if (state.timeLeft <= 0) return;
        state.order = makeTimeOrder(state.timeServed);
        setupRound();
      }, 650);
      return;
    }

    // Pizza Shop Mode Level Win
    setTimeout(() => showLevelWin(), 520);
  }

  function detectUnlocks(oldStars, newStars) {
    const out = [];
    TOPPINGS.forEach((x) => { if (x.stars > oldStars && x.stars <= newStars) out.push(`${x.icon} ${x.name}`); });
    CRUSTS.forEach((x) => { if (x.stars > oldStars && x.stars <= newStars) out.push(`${x.icon} ${x.name} crust`); });
    DECOS.forEach((x) => { if (x.stars > oldStars && x.stars <= newStars) out.push(`${x.icon} ${x.name}`); });
    return out;
  }

  function showLevelWin() {
    const o = state.order;
    const oldStars = totalStars();
    const earned = state.wrongCount === 0 && !state.usedHint ? 3 : (state.wrongCount <= 1 ? 2 : 1);
    const prev = state.save.stars[o.levelNum] || 0;
    if (earned > prev) state.save.stars[o.levelNum] = earned;
    state.save.score += earned * 50;
    persist();

    const newStars = totalStars();
    const unlocks = detectUnlocks(oldStars, newStars);
    if (unlocks.length) sfx.unlock();
    updateHeader();

    $('winEmoji').textContent = earned === 3 ? '🏆' : '😋';
    $('winTitle').textContent = earned === 3 ? 'Master Chef!' : 'Order Served!';
    $('winSub').textContent = `${o.customer.name} loved your ${o.orderNum}/${o.orderDen} pizza!`;

    document.querySelectorAll('#winStars .w-star').forEach((s) => {
      const i = Number(s.dataset.idx);
      s.classList.remove('lit');
      setTimeout(() => { if (i <= earned) s.classList.add('lit'); }, i * 140);
    });

    $('winDetails').innerHTML = [
      `<span>✅ Matched ${o.orderNum}/${o.orderDen}${o.isEquiv ? ` (${o.neededSlices}/${o.pizzaSlices})` : ''}</span>`,
      `<span>${state.wrongCount === 0 ? '✅' : '○'} First-try serve</span>`,
      `<span>${!state.usedHint ? '✅' : '○'} No hint used</span>`,
    ].join('');

    const u = $('winUnlock');
    if (unlocks.length) { u.hidden = false; u.textContent = `Unlocked: ${unlocks.join(', ')}!`; }
    else u.hidden = true;

    $('winNextBtn').textContent = o.levelNum < 50 ? 'Next Order ▶' : 'Back to Levels';
    $('modalWin').hidden = false;
  }

  function finishTimeChallenge() {
    state.locked = true;
    sfx.close();
    if (state.timeServed > state.save.timeBestServed) state.save.timeBestServed = state.timeServed;
    if (state.timeScore > state.save.timeBestScore) state.save.timeBestScore = state.timeScore;
    if (state.bestCombo > state.save.timeBestCombo) state.save.timeBestCombo = state.bestCombo;
    persist();
    updateHeader();

    $('sumServed').textContent = state.timeServed;
    $('sumScore').textContent = state.timeScore;
    $('sumCombo').textContent = state.bestCombo;
    $('sumBest').textContent = state.save.timeBestScore;
    $('modalTimeEnd').hidden = false;
  }

  /* ── Kitchen Shop ────────────────────────────────────────────── */
  function openShop() {
    sfx.tap();
    $('resetStartBtn').hidden = false;
    $('resetConfirm').hidden = true;
    renderShop();
    $('modalShop').hidden = false;
  }

  function renderShop() {
    const stars = totalStars();
    $('shopStars').textContent = stars;
    document.querySelectorAll('.shop-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === state.shopTab));

    const map = { toppings: [TOPPINGS, 'topping'], crusts: [CRUSTS, 'crust'], decos: [DECOS, 'deco'] };
    const [items, key] = map[state.shopTab];
    const grid = $('shopGrid');
    grid.innerHTML = '';

    items.forEach((item) => {
      const unlocked = stars >= item.stars;
      const equipped = state.save[key] === item.id;
      const card = document.createElement('div');
      card.className = `shop-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
      card.innerHTML = `<div class="shop-prev">${item.icon}</div><div class="shop-name">${item.name}</div><div class="shop-req">${item.stars === 0 ? 'Starter' : `${item.stars} ★`}</div>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn pill-sm ${equipped ? '' : unlocked ? 'pill-cheese' : ''}`;
      btn.disabled = !unlocked || equipped;
      btn.textContent = equipped ? 'Active ✓' : unlocked ? 'Use' : '🔒 Locked';
      if (unlocked && !equipped) {
        btn.addEventListener('click', () => {
          sfx.sliceOn();
          state.save[key] = item.id;
          persist();
          applyLook();
          if (state.screen === 'game') renderPizza();
          renderShop();
          showToast(`${item.name} equipped!`);
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  /* ── Events ──────────────────────────────────────────────────── */
  function bind() {
    $('brandBtn').addEventListener('click', () => { stopTimer(); sfx.tap(); updateHeader(); showScreen('home'); });
    $('soundBtn').addEventListener('click', () => { state.save.sound = !state.save.sound; persist(); updateHeader(); if (state.save.sound) sfx.tap(); });
    $('openShopBtn').addEventListener('click', openShop);
    $('homeShopBtn').addEventListener('click', openShop);
    $('helpBtn').addEventListener('click', () => { sfx.tap(); $('modalHelp').hidden = false; });

    document.querySelectorAll('.mode-card').forEach((c) => {
      c.addEventListener('click', () => {
        const a = c.dataset.action;
        if (a === 'learn') startLearnMode();
        else if (a === 'levels') openLevels();
        else startTimeChallenge();
      });
    });

    $('levelsBackBtn').addEventListener('click', () => { sfx.tap(); updateHeader(); showScreen('home'); });
    $('playNextBtn').addEventListener('click', () => startShopLevel(unlockedCap()));
    $('gameBackBtn').addEventListener('click', () => {
      stopTimer(); sfx.tap();
      if (state.mode === 'shop') openLevels();
      else { updateHeader(); showScreen('home'); }
    });

    document.querySelectorAll('.cut-btn').forEach((b) => {
      b.addEventListener('click', () => {
        sfx.tap();
        state.learnCut = Number(b.dataset.cut);
        syncCutButtons();
        state.order = makeLearnOrder(state.learnCut);
        setupRound();
      });
    });
    $('learnNextPromptBtn').addEventListener('click', () => {
      sfx.tap();
      state.order = makeLearnOrder(state.learnCut);
      setupRound();
    });

    $('hintBtn').addEventListener('click', giveHint);
    $('clearSlicesBtn').addEventListener('click', () => {
      if (state.locked) return;
      sfx.sliceOff();
      state.selected.clear();
      renderPizza();
      updateLiveFraction();
    });
    $('serveBtn').addEventListener('click', servePizza);

    $('winReplayBtn').addEventListener('click', () => { $('modalWin').hidden = true; startShopLevel(state.order.levelNum); });
    $('winNextBtn').addEventListener('click', () => {
      $('modalWin').hidden = true;
      if (state.order.levelNum < 50) startShopLevel(state.order.levelNum + 1);
      else openLevels();
    });
    $('winBackBtn').addEventListener('click', () => { $('modalWin').hidden = true; openLevels(); });

    $('timeHomeBtn').addEventListener('click', () => { $('modalTimeEnd').hidden = true; updateHeader(); showScreen('home'); });
    $('timeAgainBtn').addEventListener('click', () => { $('modalTimeEnd').hidden = true; startTimeChallenge(); });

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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { $('modalShop').hidden = true; $('modalHelp').hidden = true; return; }
      if (state.screen !== 'game' || !$('modalWin').hidden || !$('modalTimeEnd').hidden) return;
      if (e.key === 'Enter') { e.preventDefault(); servePizza(); }
      else if (e.key.toLowerCase() === 'h') giveHint();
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
