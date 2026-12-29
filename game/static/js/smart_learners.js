/**
 * Smart Learners (Ages 9–12) – Complete Interactive Controller
 * 12 Playable Games, 6 Learning Categories, 3 Adaptive Levels,
 * Daily Challenges, XP/Stages, Personal Bests & Child-Safe Storage.
 */
(function () {
  "use strict";

  const D = window.SmartLearnersData;
  const A = window.slAudio;
  const STORE_KEY = "smart_learners_progress_v1";

  const defaultProgress = () => ({
    xp: 0,
    stars: 0,
    played: 0,
    bestStreak: 0,
    badges: [],
    completed: [],
    bests: {},
    lastDaily: "",
  });

  const state = {
    diff: "intermediate", // beginner | intermediate | advanced
    screen: "hub",
    activeCat: null,
    activeCatTab: null,
    activeGame: null,
    score: 0,
    streak: 0,
    roundBestStreak: 0,
    locked: false,
    timers: [],
    intervalId: null,
    progress: defaultProgress(),
    gateAns: null,
    isDaily: false,
  };

  const el = {};
  const qs = (id) => document.getElementById(id);
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const todayKey = () => new Date().toISOString().slice(0, 10);

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) state.progress = { ...defaultProgress(), ...JSON.parse(raw) };
    } catch (e) {}
  }

  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.progress)); } catch (e) {}
    syncHubStats();
  }

  function clearTimers() {
    state.timers.forEach((t) => clearTimeout(t));
    state.timers = [];
    if (state.intervalId) { clearInterval(state.intervalId); state.intervalId = null; }
  }

  function currentLevel() { return Math.floor(state.progress.xp / 100) + 1; }
  function unlockedStage() {
    const c = state.progress.completed.length;
    if (c >= 5 || currentLevel() >= 4) return 3;
    if (c >= 2 || currentLevel() >= 2) return 2;
    return 1;
  }

  function showToast(msg, bg) {
    el.toast.textContent = msg;
    el.toast.style.background = bg || "#fef08a";
    el.toast.hidden = false;
    state.timers.push(setTimeout(() => { el.toast.hidden = true; }, 1400));
  }

  /* ── Confetti ─────────────────────────────────────────────────── */
  const confetti = {
    canvas: null, ctx: null, parts: [], raf: null,
    init() {
      this.canvas = qs("slConfetti");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      const rs = () => { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; };
      rs(); window.addEventListener("resize", rs);
    },
    burst(n = 55) {
      if (!this.ctx) return;
      const cols = ["#0d9488", "#4f46e5", "#f59e0b", "#10b981", "#ec4899"];
      const cx = this.canvas.width / 2, cy = Math.min(this.canvas.height * 0.35, 260);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
        this.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, s: 7 + Math.random() * 6, c: cols[i % cols.length], life: 1 });
      }
      if (!this.raf) this.tick();
    },
    tick() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.parts = this.parts.filter((p) => p.life > 0.03);
      for (const p of this.parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life -= 0.017;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 0.65);
      }
      ctx.globalAlpha = 1;
      if (this.parts.length) this.raf = requestAnimationFrame(() => this.tick());
      else { ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); this.raf = null; }
    },
  };

  function unlockBadge(id) {
    if (state.progress.badges.includes(id)) return null;
    state.progress.badges.push(id);
    return D.BADGES.find((b) => b.id === id) || null;
  }

  function syncHubStats() {
    const lv = currentLevel();
    const xpInLv = state.progress.xp % 100;
    const st = unlockedStage();
    el.levelChip.textContent = `Lv ${lv}`;
    el.stageNum.textContent = String(st);
    el.totalStars.textContent = String(state.progress.stars);
    el.badgeCount.textContent = `${state.progress.badges.length}/${D.BADGES.length}`;
    el.xpText.textContent = `${state.progress.xp} XP`;
    el.progressFill.style.width = `${xpInLv}%`;
    el.playedStat.textContent = String(state.progress.played);
    el.bestStreakStat.textContent = String(state.progress.bestStreak);
    el.stagesStat.textContent = `${st}/3`;
    const dailyDone = state.progress.lastDaily === todayKey();
    el.dailyLabel.textContent = dailyDone ? "Daily Challenge Done ✓" : "Play Daily Challenge";
  }

  function syncDiffButtons() {
    document.querySelectorAll(".sl-diff-btn").forEach((b) => {
      const on = b.dataset.diff === state.diff;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }

  function showScreen(name) {
    clearTimers();
    state.screen = name;
    el.screenHub.classList.toggle("active", name === "hub");
    el.screenCat.classList.toggle("active", name === "cat");
    el.screenGame.classList.toggle("active", name === "game");
    el.backBtn.hidden = name === "hub";
    el.homeLink.hidden = name !== "hub";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHub() {
    A.tap();
    state.isDaily = false;
    el.resultModal.hidden = true;
    showScreen("hub");
    renderHub();
  }

  function recordCorrect() {
    state.score += 1;
    state.streak += 1;
    if (state.streak > state.roundBestStreak) state.roundBestStreak = state.streak;
    if (state.streak > state.progress.bestStreak) state.progress.bestStreak = state.streak;
    el.gameScore.textContent = String(state.score);
    el.gameStreak.textContent = String(state.streak);
    A.correct();
    showToast(pick(D.PRAISE), "#bbf7d0");
    // Adaptive bump if enabled
    if (A.adaptive && state.streak === 4 && state.diff === "beginner") {
      state.diff = "intermediate"; syncDiffButtons();
      showToast("Nice streak! Moving up to Intermediate!", "#ccfbf1");
    }
  }

  function recordWrong(msg) {
    state.streak = 0;
    el.gameStreak.textContent = "0";
    A.wrong();
    showToast(msg || "Keep trying — check the explanation!", "#fee2e2");
  }

  function finishGame(gameId, score, total, extraBadge) {
    clearTimers();
    const ratio = total > 0 ? score / total : 1;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    const xpGain = 20 + score * 10 + (state.isDaily ? 30 : 0);
    state.progress.xp += xpGain;
    state.progress.stars += stars;
    state.progress.played += 1;
    if (!state.progress.completed.includes(gameId)) state.progress.completed.push(gameId);
    const prevBest = state.progress.bests[gameId] || 0;
    if (score > prevBest) state.progress.bests[gameId] = score;

    const unlocked = [];
    const pushB = (id) => { const b = unlockBadge(id); if (b) unlocked.push(b); };
    pushB("first_quest");
    if ((gameId === "math_master" || gameId === "fraction_challenge") && score >= 4) pushB("math_pro");
    if (gameId === "sudoku_junior") pushB("sudoku_ace");
    if (gameId === "code_breaker") pushB("cracker");
    if (gameId === "word_detective") pushB("word_sleuth");
    if (gameId === "science_lab") pushB("lab_genius");
    if (gameId === "geo_explorer") pushB("world_nav");
    if (gameId === "algo_builder" || extraBadge === "coder_kid") pushB("coder_kid");
    if (gameId === "mystery_detective") pushB("detective");
    if (state.isDaily) { state.progress.lastDaily = todayKey(); pushB("daily_hero"); }

    saveProgress();
    A.win();
    confetti.burst(65);

    el.resultEmoji.textContent = stars === 3 ? "🏆" : stars === 2 ? "🌟" : "👏";
    el.resultTitle.textContent = stars === 3 ? "Outstanding!" : stars === 2 ? "Great Work!" : "Good Effort!";
    el.resultMsg.textContent = state.isDaily
      ? "Daily Challenge complete! Bonus XP earned."
      : `Completed on ${state.diff} level. Every attempt makes you stronger!`;
    el.resultStars.textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    el.resScore.textContent = `${score}/${total}`;
    el.resBest.textContent = String(state.progress.bests[gameId] || score);
    el.resXp.textContent = `+${xpGain}`;
    if (unlocked.length) {
      el.newBadgeBox.hidden = false;
      el.newBadgeBox.textContent = `Badge Unlocked: ${unlocked.map((b) => `${b.icon} ${b.title}`).join(", ")}`;
    } else {
      el.newBadgeBox.hidden = true;
    }
    el.resultModal.hidden = false;
  }

  /* ── Math Question Generators (Ages 9–12) ─────────────────────── */
  function uniqueNums(ans, min = 0) {
    const s = new Set([ans]);
    while (s.size < 4) {
      const c = ans + pick([-12, -8, -5, -4, -2, -1, 1, 2, 4, 5, 8, 12]);
      if (c >= min && c !== ans) s.add(c);
    }
    return shuffle(Array.from(s));
  }

  function genMathQ(diff, kind) {
    const k = kind || pick(["muldiv", "fracdec", "pct", "algebra", "geom", "factors", "word"]);
    if (k === "muldiv") {
      if (Math.random() > 0.45) {
        const a = diff === "beginner" ? randInt(6, 14) : diff === "intermediate" ? randInt(9, 18) : randInt(12, 25);
        const b = diff === "beginner" ? randInt(4, 9) : randInt(6, 12);
        const ans = a * b;
        return { q: `${a} × ${b} = ?`, ans: String(ans), opts: uniqueNums(ans, 10).map(String), note: `${a} × ${b} = ${ans}` };
      }
      const b = diff === "beginner" ? randInt(3, 9) : randInt(6, 15);
      const ans = randInt(5, diff === "advanced" ? 18 : 12);
      const a = b * ans;
      return { q: `${a} ÷ ${b} = ?`, ans: String(ans), opts: uniqueNums(ans, 1).map(String), note: `${b} × ${ans} = ${a}` };
    }
    if (k === "pct") {
      const bases = diff === "beginner" ? [20, 40, 60, 80, 100] : [50, 80, 120, 160, 200];
      const pcts = diff === "beginner" ? [10, 25, 50] : diff === "intermediate" ? [10, 20, 25, 50, 75] : [15, 20, 25, 30, 75];
      const b = pick(bases), p = pick(pcts);
      const ans = Math.round((b * p) / 100);
      return { q: `What is ${p}% of ${b}?`, ans: String(ans), opts: uniqueNums(ans, 1).map(String), note: `${p}/100 × ${b} = ${ans}` };
    }
    if (k === "algebra") {
      const x = randInt(3, diff === "beginner" ? 12 : diff === "intermediate" ? 18 : 25);
      const m = diff === "beginner" ? 1 : randInt(2, diff === "advanced" ? 5 : 3);
      const c = randInt(2, 15);
      const rhs = m * x + c;
      const expr = m === 1 ? `x + ${c} = ${rhs}` : `${m}x + ${c} = ${rhs}`;
      return { q: `Solve for x:  ${expr}`, ans: String(x), opts: uniqueNums(x, 1).map(String), note: `${rhs} − ${c} = ${m * x}${m > 1 ? `, then ÷ ${m}` : ""} → x = ${x}` };
    }
    if (k === "geom") {
      if (Math.random() > 0.5) {
        const l = randInt(5, 16), w = randInt(3, 10);
        const area = l * w;
        return { q: `Area of a rectangle ${l} cm × ${w} cm?`, ans: `${area} cm²`, opts: uniqueNums(area, 6).map((v) => `${v} cm²`), note: `Area = length × width = ${l} × ${w} = ${area} cm²` };
      }
      const s = randInt(4, 15);
      const p = s * 4;
      return { q: `Perimeter of a square with side ${s} cm?`, ans: `${p} cm`, opts: uniqueNums(p, 8).map((v) => `${v} cm`), note: `Perimeter = 4 × ${s} = ${p} cm` };
    }
    if (k === "factors") {
      const pairs = [
        { q: "Which number is a PRIME number?", ans: "17", opts: ["15", "17", "21", "27"], note: "17 only divides evenly by 1 and 17!" },
        { q: "What is the LCM (least common multiple) of 4 and 6?", ans: "12", opts: ["8", "10", "12", "24"], note: "Multiples of 4: 4,8,12. Multiples of 6: 6,12." },
        { q: "What is the HCF (greatest common factor) of 12 and 18?", ans: "6", opts: ["2", "3", "6", "9"], note: "6 is the largest number dividing both 12 and 18." },
        { q: "Which number is divisible by 9?", ans: "63", opts: ["52", "63", "71", "85"], note: "6 + 3 = 9 (digit sum rule!)." },
      ];
      return pick(pairs);
    }
    if (k === "fracdec") {
      const list = [
        { num: 1, den: 2, ans: "0.5 (50%)", opts: ["0.25 (25%)", "0.5 (50%)", "0.75 (75%)", "0.2 (20%)"] },
        { num: 1, den: 4, ans: "0.25 (25%)", opts: ["0.25 (25%)", "0.4 (40%)", "0.5 (50%)", "0.75 (75%)"] },
        { num: 3, den: 4, ans: "0.75 (75%)", opts: ["0.34 (34%)", "0.5 (50%)", "0.75 (75%)", "0.8 (80%)"] },
        { num: 1, den: 5, ans: "0.2 (20%)", opts: ["0.15 (15%)", "0.2 (20%)", "0.25 (25%)", "0.5 (50%)"] },
        { num: 3, den: 5, ans: "0.6 (60%)", opts: ["0.35 (35%)", "0.5 (50%)", "0.6 (60%)", "0.8 (80%)"] },
        { num: 3, den: 8, ans: "0.375 (37.5%)", opts: ["0.3 (30%)", "0.375 (37.5%)", "0.5 (50%)", "0.625 (62.5%)"] },
      ];
      const f = pick(list);
      return { q: `What is ${f.num}/${f.den} as a decimal & percentage?`, visual: D.makeFractionSvg(f.num, f.den), ans: f.ans, opts: f.opts, note: `${f.num} ÷ ${f.den} = ${f.ans}` };
    }
    const wps = [
      { q: "A bike costs ₹2,000 with a 25% discount. How much is the discount?", ans: "₹500", opts: ["₹250", "₹400", "₹500", "₹750"], note: "25% is 1/4 of 2,000 = ₹500." },
      { q: "A train travels at 60 km/h for 3 hours. Distance covered?", ans: "180 km", opts: ["120 km", "160 km", "180 km", "200 km"], note: "Distance = Speed × Time = 60 × 3 = 180 km." },
      { q: "If 5 notebooks cost ₹75, what is the cost of 1 notebook?", ans: "₹15", opts: ["₹12", "₹15", "₹18", "₹20"], note: "75 ÷ 5 = ₹15 each!" },
    ];
    return pick(wps);
  }

  /* ── Shared MCQ Renderer ──────────────────────────────────────── */
  function renderMcq(container, list, opts = {}) {
    let idx = 0, score = 0;
    const show = () => {
      if (opts.isGame) el.gameProgressFill.style.width = `${Math.round((idx / list.length) * 100)}%`;
      if (idx >= list.length) {
        if (opts.onFinish) opts.onFinish(score, list.length);
        return;
      }
      const it = list[idx];
      state.locked = false;
      container.innerHTML = `
        <div class="sl-hud-pill">Question ${idx + 1} of ${list.length}</div>
        ${it.passage ? `<div class="sl-passage">${it.passage}</div>` : ""}
        ${it.visual ? `<div class="sl-visual">${it.visual}</div>` : ""}
        <div class="sl-prompt">${it.q}</div>
        <div class="sl-choices"></div>
        <div id="slMcqFb"></div>
      `;
      const ch = container.querySelector(".sl-choices");
      const fb = container.querySelector("#slMcqFb");
      shuffle(it.opts).forEach((val) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sl-choice";
        b.textContent = String(val);
        b.addEventListener("click", () => {
          if (state.locked) return;
          state.locked = true;
          if (String(val) === String(it.ans)) {
            b.classList.add("correct");
            score += 1;
            if (opts.isGame) recordCorrect(); else { A.correct(); showToast(pick(D.PRAISE), "#bbf7d0"); }
          } else {
            b.classList.add("wrong");
            Array.from(ch.children).forEach((c) => { if (c.textContent === String(it.ans)) c.classList.add("correct"); });
            if (opts.isGame) recordWrong("Not quite — learn why below!"); else { A.wrong(); showToast("Good try! Check the note.", "#fee2e2"); }
          }
          fb.innerHTML = `
            ${it.note ? `<div class="sl-explain">${it.note}</div>` : ""}
            <div style="text-align:center;margin-top:12px;">
              <button type="button" class="sl-btn sl-btn-teal" id="slNextBtn">${idx + 1 < list.length ? "Next →" : "Finish 🏆"}</button>
            </div>
          `;
          fb.querySelector("#slNextBtn").addEventListener("click", () => { idx += 1; show(); });
        });
        ch.appendChild(b);
      });
    };
    show();
  }

  /* ── Hub Rendering ────────────────────────────────────────────── */
  function renderHub() {
    const st = unlockedStage();
    el.gamesGrid.innerHTML = "";
    D.GAMES.forEach((g) => {
      const isLocked = g.stage > st;
      const done = state.progress.completed.includes(g.id);
      const best = state.progress.bests[g.id];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sl-card" + (isLocked ? " locked" : "");
      b.setAttribute("data-game", g.id);
      b.innerHTML = `
        <div class="sl-card-top">
          <span class="sl-card-ico" aria-hidden="true">${isLocked ? "🔒" : g.icon}</span>
          <span class="sl-card-tag">${isLocked ? `Stage ${g.stage}` : g.tag}</span>
        </div>
        <div class="sl-card-title">${g.title}</div>
        <div class="sl-card-desc">${g.desc}</div>
        <div class="sl-card-meta">${isLocked ? "Complete more games to unlock" : `${done ? "✅ Completed" : "▶ Play now"}${best ? ` • Best: ${best}` : ""}`}</div>
      `;
      b.addEventListener("click", () => {
        if (isLocked) { A.wrong(); showToast(`Unlock Stage ${g.stage} by playing more games!`, "#e0e7ff"); return; }
        A.tap(); openGame(g.id);
      });
      el.gamesGrid.appendChild(b);
    });

    el.catsGrid.innerHTML = "";
    D.CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sl-card";
      b.setAttribute("data-cat", c.id);
      b.innerHTML = `
        <div class="sl-card-top"><span class="sl-card-ico">${c.icon}</span><span class="sl-card-tag">Explore</span></div>
        <div class="sl-card-title">${c.title}</div>
        <div class="sl-card-desc">${c.desc}</div>
      `;
      b.addEventListener("click", () => { A.tap(); openCategory(c.id); });
      el.catsGrid.appendChild(b);
    });
    syncHubStats();
  }

  /* ── 6 Categories ─────────────────────────────────────────────── */
  const CAT_TABS = {
    math: [
      { id: "muldiv", label: "Mult & Div" },
      { id: "fracdec", label: "Fractions & Decimals" },
      { id: "pct", label: "Percentages" },
      { id: "algebra", label: "Algebra" },
      { id: "geom", label: "Geometry" },
      { id: "factors", label: "Factors & LCM" },
      { id: "word", label: "Word Problems" },
    ],
    english: [
      { id: "quiz", label: "Spelling, Meanings & Idioms" },
      { id: "sentence", label: "Sentence Builder" },
      { id: "comp", label: "Reading Comprehension" },
    ],
    science: [{ id: "quiz", label: "Science & Tech Quiz" }],
    gk: [{ id: "quiz", label: "World & India GK Quiz" }],
    logic: [
      { id: "sudoku", label: "Sudoku" },
      { id: "quiz", label: "Logic & Sequences" },
      { id: "code", label: "Code Breaker" },
      { id: "mystery", label: "Detective Puzzles" },
    ],
    coding: [
      { id: "binary", label: "Binary Lab" },
      { id: "hwsw", label: "Hardware vs Software" },
      { id: "html", label: "HTML Basics" },
      { id: "algo", label: "Algorithms" },
      { id: "quiz", label: "Coding Quiz" },
    ],
  };

  function openCategory(catId) {
    const meta = D.CATEGORIES.find((c) => c.id === catId);
    if (!meta) return;
    state.activeCat = catId; state.activeGame = null;
    const tabs = CAT_TABS[catId] || [];
    state.activeCatTab = tabs[0].id;
    el.catIcon.textContent = meta.icon;
    el.catTitle.textContent = meta.title;
    el.catSub.textContent = meta.desc;

    el.catDiffBar.innerHTML = "";
    ["beginner", "intermediate", "advanced"].forEach((d) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sl-diff-btn" + (state.diff === d ? " active" : "");
      b.dataset.diff = d;
      b.textContent = d.charAt(0).toUpperCase() + d.slice(1);
      b.addEventListener("click", () => { A.tap(); state.diff = d; syncDiffButtons(); renderCategoryBody(); });
      el.catDiffBar.appendChild(b);
    });

    el.catTabs.innerHTML = "";
    tabs.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sl-pill-btn" + (t.id === state.activeCatTab ? " active" : "");
      b.textContent = t.label;
      b.addEventListener("click", () => {
        A.tap(); state.activeCatTab = t.id;
        Array.from(el.catTabs.children).forEach((ch, i) => ch.classList.toggle("active", tabs[i].id === t.id));
        renderCategoryBody();
      });
      el.catTabs.appendChild(b);
    });
    showScreen("cat");
    renderCategoryBody();
  }

  function renderCategoryBody() {
    const c = state.activeCat, t = state.activeCatTab, d = state.diff, body = el.catBody;
    body.innerHTML = "";
    if (c === "math") return renderMcq(body, Array.from({ length: 5 }, () => genMathQ(d, t)), { onFinish: () => renderCategoryBody() });
    if (c === "english") {
      if (t === "quiz") return renderMcq(body, shuffle(D.WORD_QUIZ[d]), { onFinish: () => renderCategoryBody() });
      if (t === "sentence") return renderSentenceFix(body);
      if (t === "comp") return renderMcq(body, D.COMPREHENSION, { onFinish: () => renderCategoryBody() });
    }
    if (c === "science") return renderMcq(body, shuffle(D.SCIENCE_QUIZ[d]), { onFinish: () => renderCategoryBody() });
    if (c === "gk") return renderMcq(body, shuffle(D.GEO_QUIZ[d]), { onFinish: () => renderCategoryBody() });
    if (c === "logic") {
      if (t === "sudoku") return runSudoku(body, false);
      if (t === "quiz") return renderMcq(body, shuffle(D.LOGIC_QUIZ[d]), { onFinish: () => renderCategoryBody() });
      if (t === "code") return runCodeBreaker(body, false);
      if (t === "mystery") return renderMcq(body, D.MYSTERIES[d].map((m) => ({ q: `<strong>${m.title}:</strong><br>${m.clues.join(" • ")}`, opts: m.opts, ans: m.ans, note: m.note })), { onFinish: () => renderCategoryBody() });
    }
    if (c === "coding") {
      if (t === "binary") return renderBinaryLab(body);
      if (t === "hwsw") return renderHwSwSort(body);
      if (t === "html") return renderHtmlCards(body);
      if (t === "algo") return runAlgoBuilder(body, false);
      if (t === "quiz") return renderMcq(body, shuffle(D.CODING_QUIZ[d]), { onFinish: () => renderCategoryBody() });
    }
  }

  function renderBinaryLab(body) {
    let target = randInt(3, 15);
    let bits = [0, 0, 0, 0];
    const weights = [8, 4, 2, 1];
    const paint = () => {
      const val = bits.reduce((acc, b, i) => acc + b * weights[i], 0);
      const matched = val === target;
      body.innerHTML = `
        <div class="sl-prompt">Toggle the 4 switches to make decimal <strong>${target}</strong></div>
        <div class="sl-hud-pill">Your value: <strong>${val}</strong> ${matched ? "✅ Match!" : ""}</div>
        <div class="sl-bin-row" id="binRow"></div>
        <button type="button" class="sl-btn sl-btn-teal" id="binNew">New Number</button>
      `;
      const row = body.querySelector("#binRow");
      bits.forEach((b, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sl-bit-btn" + (b ? " on" : "");
        btn.innerHTML = `<span class="sl-bit-val">${b}</span><span class="sl-bit-wt">(${weights[i]})</span>`;
        btn.addEventListener("click", () => {
          A.tap(); bits[i] = b ? 0 : 1; paint();
          const v = bits.reduce((acc, x, idx) => acc + x * weights[idx], 0);
          if (v === target) { A.correct(); unlockBadge("coder_kid"); saveProgress(); showToast(`Binary ${bits.join("")} = ${target}!`, "#bbf7d0"); }
        });
        row.appendChild(btn);
      });
      body.querySelector("#binNew").addEventListener("click", () => { target = randInt(3, 15); bits = [0, 0, 0, 0]; A.tap(); paint(); });
    };
    paint();
  }

  function renderHwSwSort(body) {
    const rem = shuffle(D.HW_SW_SORT), placed = { hw: [], sw: [] };
    let sel = null;
    const paint = () => {
      body.innerHTML = `
        <div class="sl-prompt">Sort Hardware vs Software</div>
        <div class="sl-sort-pool" id="hsPool"></div>
        <div class="sl-sort-bins">
          <div class="sl-sort-bin" data-bin="hw"><strong>Hardware (Physical Parts)</strong><div class="sl-bin-chips">${placed.hw.map((x) => `<span class="sl-bin-chip">${x.label}</span>`).join("")}</div></div>
          <div class="sl-sort-bin" data-bin="sw"><strong>Software (Apps & Programs)</strong><div class="sl-bin-chips">${placed.sw.map((x) => `<span class="sl-bin-chip">${x.label}</span>`).join("")}</div></div>
        </div>
        ${rem.length === 0 ? `<div class="sl-explain">🎉 All sorted! Hardware you can touch; software is code!</div>` : ""}
      `;
      const tryPut = (id, bin) => {
        const i = rem.findIndex((x) => x.id === id);
        if (i < 0) return;
        if (rem[i].bin === bin) { placed[bin].push(rem.splice(i, 1)[0]); sel = null; A.correct(); paint(); }
        else { A.wrong(); showToast("Try the other group!", "#fee2e2"); }
      };
      rem.forEach((it) => {
        const ch = document.createElement("button");
        ch.type = "button"; ch.className = "sl-sort-item" + (sel === it.id ? " selected" : "");
        ch.draggable = true; ch.textContent = it.label;
        ch.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", it.id); sel = it.id; });
        ch.addEventListener("click", () => { A.tap(); sel = sel === it.id ? null : it.id; paint(); });
        body.querySelector("#hsPool").appendChild(ch);
      });
      body.querySelectorAll(".sl-sort-bin").forEach((b) => {
        const bid = b.dataset.bin;
        b.addEventListener("dragover", (e) => { e.preventDefault(); b.classList.add("drag-over"); });
        b.addEventListener("dragleave", () => b.classList.remove("drag-over"));
        b.addEventListener("drop", (e) => { e.preventDefault(); b.classList.remove("drag-over"); tryPut(e.dataTransfer.getData("text/plain") || sel, bid); });
        b.addEventListener("click", () => { if (sel) tryPut(sel, bid); });
      });
    };
    paint();
  }

  function renderHtmlCards(body) {
    const grid = document.createElement("div");
    grid.className = "sl-info-grid";
    D.HTML_CARDS.forEach((c) => {
      const card = document.createElement("div");
      card.className = "sl-info-card";
      const safe = c.tag.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      card.innerHTML = `<pre class="sl-code">${safe}</pre><p>${c.desc}</p>`;
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  function renderSentenceFix(body) {
    let idx = 0;
    const list = shuffle(D.SENTENCE_FIX);
    const show = () => {
      const it = list[idx % list.length];
      const tokens = shuffle(it.words.map((w, i) => ({ w, id: i })));
      let placed = [], solved = false;
      const paint = () => {
        body.innerHTML = `
          <div class="sl-prompt">${solved ? "✅ Perfect! Loading next sentence..." : "Build the correct sentence:"}</div>
          <div class="sl-hud-pill">Hint: ${it.hint}</div>
          <div class="sl-step-list" style="flex-direction:row;flex-wrap:wrap;justify-content:center;">${placed.map((p) => `<button type="button" class="sl-pill-btn active" data-u="${p.id}">${p.w}</button>`).join("")}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;" id="sfBank"></div>
          <button type="button" class="sl-btn sl-btn-light" id="sfNew">New Sentence ↻</button>
        `;
        tokens.forEach((tk) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "sl-pill-btn"; b.textContent = tk.w;
          b.disabled = solved || placed.some((p) => p.id === tk.id);
          b.addEventListener("click", () => {
            if (solved) return;
            A.tap(); placed.push(tk); paint();
            if (placed.length === it.words.length) {
              if (placed.map((p) => p.w).join(" ") === it.words.join(" ")) {
                solved = true; A.correct(); showToast("Correct sentence!", "#bbf7d0"); paint();
                state.timers.push(setTimeout(() => { idx += 1; show(); }, 1050));
              } else {
                A.wrong(); showToast("Check word order!", "#fee2e2");
              }
            }
          });
          body.querySelector("#sfBank").appendChild(b);
        });
        body.querySelectorAll("[data-u]").forEach((u) => u.addEventListener("click", () => {
          if (solved) return; placed = placed.filter((p) => p.id !== parseInt(u.dataset.u, 10)); paint();
        }));
        body.querySelector("#sfNew").addEventListener("click", () => { idx += 1; show(); });
      };
      paint();
    };
    show();
  }

  /* ── 12 Playable Games ────────────────────────────────────────── */
  function openGame(gameId, isDaily = false) {
    state.isDaily = isDaily;
    const meta = D.GAMES.find((g) => g.id === gameId);
    if (!meta) return;
    state.activeGame = gameId; state.activeCat = null;
    state.score = 0; state.streak = 0; state.roundBestStreak = 0;
    el.gameIcon.textContent = isDaily ? "📅" : meta.icon;
    el.gameTitle.textContent = isDaily ? `Daily Challenge: ${meta.title}` : meta.title;
    el.gameSub.textContent = `${meta.desc} (${state.diff})`;
    el.gameScore.textContent = "0";
    el.gameBest.textContent = String(state.progress.bests[gameId] || 0);
    el.gameStreak.textContent = "0";
    el.gameProgressFill.style.width = "0%";
    el.resultModal.hidden = true;
    showScreen("game");
    startGame();
  }

  function startGame() {
    clearTimers();
    state.score = 0; state.streak = 0; state.roundBestStreak = 0;
    el.gameScore.textContent = "0"; el.gameStreak.textContent = "0";
    el.gameProgressFill.style.width = "0%";
    const b = el.gameBody, d = state.diff;
    b.innerHTML = "";

    switch (state.activeGame) {
      case "math_master": return renderMcq(b, Array.from({ length: 6 }, () => genMathQ(d)), { isGame: true, onFinish: (s, t) => finishGame("math_master", s, t) });
      case "sudoku_junior": return runSudoku(b, true);
      case "code_breaker": return runCodeBreaker(b, true);
      case "word_detective": return renderMcq(b, shuffle(D.WORD_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("word_detective", s, t) });
      case "science_lab": return renderMcq(b, shuffle(D.SCIENCE_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("science_lab", s, t) });
      case "geo_explorer": return renderMcq(b, shuffle(D.GEO_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("geo_explorer", s, t) });
      case "logic_master": return renderMcq(b, shuffle(D.LOGIC_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("logic_master", s, t) });
      case "algo_builder": return runAlgoBuilder(b, true);
      case "fraction_challenge": return renderMcq(b, Array.from({ length: 5 }, () => genMathQ(d, "fracdec")), { isGame: true, onFinish: (s, t) => finishGame("fraction_challenge", s, t) });
      case "mystery_detective": return renderMcq(b, D.MYSTERIES[d].map((m) => ({ q: `<strong>${m.title}</strong><br>${m.clues.join("<br>")}`, opts: m.opts, ans: m.ans, note: m.note })), { isGame: true, onFinish: (s, t) => finishGame("mystery_detective", s, t) });
      case "memory_champion": return runMemoryChampion(b);
      case "brain_battle": return runBrainBattle(b, d);
    }
  }

  /* Game 2: Sudoku Junior (4x4 & 6x6) */
  function runSudoku(body, isGame) {
    const data = D.SUDOKU_PUZZLES[state.diff] || D.SUDOKU_PUZZLES.beginner;
    const size = data.size;
    const gridVals = data.puzzle.slice();
    let sel = -1;

    const paint = () => {
      body.innerHTML = `
        <div class="sl-prompt">Fill every row &amp; column with 1–${size} (no repeats!)</div>
        <div class="sl-sudoku s${size}" id="skGrid"></div>
        <div class="sl-numpad" id="skPad"></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="sl-btn sl-btn-amber" id="skHint">Hint</button>
          <button type="button" class="sl-btn sl-btn-teal" id="skCheck">Check Grid</button>
        </div>
      `;
      const g = body.querySelector("#skGrid");
      gridVals.forEach((v, i) => {
        const isGiven = data.puzzle[i] !== 0;
        const c = document.createElement("button");
        c.type = "button";
        c.className = "sl-scell" + (isGiven ? " given" : "") + (i === sel ? " selected" : "");
        c.textContent = v ? String(v) : "";
        if (!isGiven) c.addEventListener("click", () => { A.tap(); sel = i; paint(); });
        g.appendChild(c);
      });
      const pad = body.querySelector("#skPad");
      for (let n = 1; n <= size; n++) {
        const k = document.createElement("button");
        k.type = "button"; k.className = "sl-nkey"; k.textContent = String(n);
        k.addEventListener("click", () => { if (sel >= 0) { gridVals[sel] = n; A.tap(); paint(); } });
        pad.appendChild(k);
      }
      body.querySelector("#skHint").addEventListener("click", () => {
        const emptyIdx = gridVals.findIndex((v, i) => v !== data.solution[i]);
        if (emptyIdx >= 0) { gridVals[emptyIdx] = data.solution[emptyIdx]; sel = emptyIdx; A.tap(); paint(); }
      });
      body.querySelector("#skCheck").addEventListener("click", () => {
        let wrong = 0;
        gridVals.forEach((v, i) => {
          if (v !== data.solution[i]) { wrong += 1; g.children[i].classList.add("conflict"); }
        });
        if (wrong === 0) {
          if (isGame) finishGame("sudoku_junior", 3, 3);
          else { A.win(); confetti.burst(45); showToast("Sudoku solved!", "#bbf7d0"); }
        } else {
          A.wrong(); showToast(`${wrong} cell(s) need another look.`, "#fee2e2");
        }
      });
    };
    paint();
  }

  /* Game 3: Code Breaker */
  function runCodeBreaker(body, isGame) {
    const len = state.diff === "advanced" ? 4 : 3;
    const digits = [1, 2, 3, 4, 5, 6];
    const secret = Array.from({ length: len }, () => pick(digits));
    let guess = Array(len).fill(1);
    const history = [];

    const paint = () => {
      body.innerHTML = `
        <div class="sl-prompt">Crack the ${len}-digit secret code! (Digits 1–6)</div>
        <div class="sl-hud-pill">🟢 Exact spot • 🟡 Wrong spot • Attempts: ${history.length}/8</div>
        <div class="sl-cb-guess-row" id="cbRow"></div>
        <button type="button" class="sl-btn sl-btn-teal" id="cbSubmit">Test Code</button>
        <div class="sl-cb-history">${history.map((h) => `<div class="sl-cb-hist-row"><span>${h.g.join("  ")}</span><span>🟢${h.exact}  🟡${h.close}</span></div>`).join("")}</div>
      `;
      const row = body.querySelector("#cbRow");
      guess.forEach((val, i) => {
        const s = document.createElement("button");
        s.type = "button"; s.className = "sl-cb-slot"; s.textContent = String(val);
        s.addEventListener("click", () => { A.tap(); guess[i] = (val % 6) + 1; paint(); });
        row.appendChild(s);
      });
      body.querySelector("#cbSubmit").addEventListener("click", () => {
        let exact = 0, close = 0;
        const sCopy = secret.slice(), gCopy = guess.slice();
        for (let i = 0; i < len; i++) {
          if (gCopy[i] === sCopy[i]) { exact += 1; sCopy[i] = null; gCopy[i] = -1; }
        }
        for (let i = 0; i < len; i++) {
          const fi = sCopy.indexOf(gCopy[i]);
          if (fi >= 0) { close += 1; sCopy[fi] = null; }
        }
        history.unshift({ g: guess.slice(), exact, close });
        if (exact === len) {
          const sc = Math.max(1, 9 - history.length);
          if (isGame) finishGame("code_breaker", Math.min(3, Math.ceil(sc / 3)), 3);
          else { A.win(); confetti.burst(40); showToast(`Cracked: ${secret.join("")}!`, "#bbf7d0"); }
        } else if (history.length >= 8) {
          if (isGame) finishGame("code_breaker", 1, 3);
          else { A.wrong(); showToast(`Secret was ${secret.join("")}`, "#fee2e2"); }
        } else { A.tap(); paint(); }
      });
    };
    paint();
  }

  /* Game 8: Algorithm Builder */
  function runAlgoBuilder(body, isGame) {
    const algos = shuffle(D.ALGORITHMS[state.diff]);
    let idx = 0, score = 0;
    const show = () => {
      if (isGame) el.gameProgressFill.style.width = `${Math.round((idx / algos.length) * 100)}%`;
      if (idx >= algos.length) {
        if (isGame) finishGame("algo_builder", score, algos.length);
        else runAlgoBuilder(body, false);
        return;
      }
      const algo = algos[idx];
      const pool = shuffle(algo.steps.map((s, i) => ({ s, i })));
      let placed = [], solved = false;
      const paint = () => {
        body.innerHTML = `
          <div class="sl-hud-pill">Challenge ${idx + 1} of ${algos.length}</div>
          <div class="sl-prompt">${solved ? "✅ Great Algorithm! Next coming..." : `Order the steps: <strong>${algo.title}</strong>`}</div>
          <div class="sl-step-list">${placed.map((p, k) => `<button type="button" class="sl-step-item placed" data-u="${p.i}">${k + 1}. ${p.s}</button>`).join("")}</div>
          <div class="sl-step-list" id="abPool"></div>
          <button type="button" class="sl-btn sl-btn-light" id="abClear">Clear Steps</button>
        `;
        pool.forEach((it) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "sl-step-item"; b.textContent = it.s;
          b.disabled = solved || placed.some((p) => p.i === it.i);
          b.addEventListener("click", () => {
            if (solved) return;
            A.tap(); placed.push(it); paint();
            if (placed.length === algo.steps.length) {
              if (placed.every((p, k) => p.i === k)) {
                solved = true; score += 1;
                if (isGame) recordCorrect(); else { A.correct(); showToast("Perfect order!", "#bbf7d0"); }
                paint(); state.timers.push(setTimeout(() => { idx += 1; show(); }, 1050));
              } else {
                if (isGame) recordWrong("Check the step order!"); else { A.wrong(); showToast("Try a different order!", "#fee2e2"); }
              }
            }
          });
          body.querySelector("#abPool").appendChild(b);
        });
        body.querySelectorAll("[data-u]").forEach((u) => u.addEventListener("click", () => {
          if (solved) return; placed = placed.filter((p) => p.i !== parseInt(u.dataset.u, 10)); paint();
        }));
        body.querySelector("#abClear").addEventListener("click", () => { placed = []; paint(); });
      };
      paint();
    };
    show();
  }

  /* Game 11: Memory Champion (Growing Pattern Grid) */
  function runMemoryChampion(body) {
    let level = 1, maxLevels = 4, seq = [], player = [], playing = false;
    const paint = (msg) => {
      body.innerHTML = `
        <div class="sl-hud-pill">Round ${level} of ${maxLevels}</div>
        <div class="sl-prompt">${msg}</div>
        <div class="sl-simon-grid" id="smGrid"></div>
      `;
      const g = body.querySelector("#smGrid");
      for (let i = 0; i < 9; i++) {
        const c = document.createElement("button");
        c.type = "button"; c.className = "sl-simon-cell"; c.dataset.i = String(i);
        c.addEventListener("click", () => {
          if (playing) return;
          const expected = seq[player.length];
          if (i === expected) {
            c.classList.add("hit"); A.ping(i);
            player.push(i);
            setTimeout(() => c.classList.remove("hit"), 180);
            if (player.length === seq.length) {
              recordCorrect();
              el.gameProgressFill.style.width = `${Math.round((level / maxLevels) * 100)}%`;
              if (level >= maxLevels) state.timers.push(setTimeout(() => finishGame("memory_champion", maxLevels, maxLevels), 500));
              else { level += 1; state.timers.push(setTimeout(nextRound, 700)); }
            }
          } else {
            c.classList.add("miss"); recordWrong("Let's finish this run — great memory!");
            state.timers.push(setTimeout(() => finishGame("memory_champion", Math.max(0, level - 1), maxLevels), 650));
          }
        });
        g.appendChild(c);
      }
    };
    const nextRound = () => {
      seq.push(randInt(0, 8));
      player = []; playing = true;
      paint("Watch the pattern carefully...");
      const cells = body.querySelectorAll(".sl-simon-cell");
      seq.forEach((idx, step) => {
        state.timers.push(setTimeout(() => {
          cells[idx].classList.add("lit"); A.ping(idx);
          state.timers.push(setTimeout(() => cells[idx].classList.remove("lit"), 360));
        }, 450 + step * 580));
      });
      state.timers.push(setTimeout(() => {
        playing = false;
        body.querySelector(".sl-prompt").textContent = "Now repeat the pattern!";
      }, 450 + seq.length * 580));
    };
    nextRound();
  }

  /* Game 12: Brain Battle (Timed Mixed Challenge) */
  function runBrainBattle(body, diff) {
    let timeLeft = 45, score = 0;
    const drawQ = () => {
      const pool = [genMathQ(diff), pick(D.SCIENCE_QUIZ[diff]), pick(D.GEO_QUIZ[diff]), pick(D.LOGIC_QUIZ[diff])];
      const it = pick(pool);
      body.innerHTML = `
        <div class="sl-timer-bar"><div class="sl-timer-fill" id="bbFill" style="width:${(timeLeft / 45) * 100}%"></div></div>
        <div class="sl-hud-pill">Time: <strong id="bbTime">${timeLeft}s</strong> • Solved: <strong>${score}</strong></div>
        <div class="sl-prompt">${it.q}</div>
        <div class="sl-choices"></div>
      `;
      shuffle(it.opts).forEach((v) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "sl-choice"; b.textContent = String(v);
        b.addEventListener("click", () => {
          if (String(v) === String(it.ans)) { score += 1; recordCorrect(); }
          else recordWrong(`Answer: ${it.ans}`);
          drawQ();
        });
        body.querySelector(".sl-choices").appendChild(b);
      });
    };
    drawQ();
    state.intervalId = setInterval(() => {
      timeLeft -= 1;
      const tEl = qs("bbTime"), fEl = qs("bbFill");
      if (tEl) tEl.textContent = `${timeLeft}s`;
      if (fEl) fEl.style.width = `${Math.max(0, (timeLeft / 45) * 100)}%`;
      if (timeLeft <= 0) {
        clearTimers();
        finishGame("brain_battle", score, Math.max(score, 5));
      }
    }, 1000);
  }

  /* ── Daily Challenge ──────────────────────────────────────────── */
  function startDailyChallenge() {
    const daySeed = parseInt(todayKey().replace(/-/g, ""), 10);
    const openGames = ["math_master", "word_detective", "science_lab", "geo_explorer", "fraction_challenge"];
    openGame(openGames[daySeed % openGames.length], true);
  }

  /* ── Modals & Parent Gate ─────────────────────────────────────── */
  function openBadges() {
    el.badgesGrid.innerHTML = "";
    D.BADGES.forEach((b) => {
      const ok = state.progress.badges.includes(b.id);
      const t = document.createElement("div");
      t.className = "sl-badge-tile" + (ok ? " unlocked" : "");
      t.innerHTML = `<span class="sl-badge-ico">${ok ? b.icon : "🔒"}</span><div><strong>${b.title}</strong><small>${b.desc}</small></div>`;
      el.badgesGrid.appendChild(t);
    });
    el.badgesModal.hidden = false;
  }

  function openGate() {
    const a = randInt(6, 12), b = randInt(4, 9), ans = a * b;
    state.gateAns = ans;
    el.gateQuestion.textContent = `${a} × ${b} = ?`;
    el.gateMsg.textContent = "";
    el.gateOptions.innerHTML = "";
    uniqueNums(ans, 4).forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "sl-gate-opt"; btn.textContent = String(v);
      btn.addEventListener("click", () => {
        if (v === state.gateAns) { el.gateModal.hidden = true; syncToggles(); el.parentModal.hidden = false; }
        else el.gateMsg.textContent = "Not quite — please try again.";
      });
      el.gateOptions.appendChild(btn);
    });
    el.gateModal.hidden = false;
  }

  function syncToggles() {
    el.optSfx.setAttribute("aria-pressed", A.sfxEnabled ? "true" : "false");
    el.optSfx.textContent = A.sfxEnabled ? "On" : "Off";
    el.optAdaptive.setAttribute("aria-pressed", A.adaptive ? "true" : "false");
    el.optAdaptive.textContent = A.adaptive ? "On" : "Off";
    el.soundBtn.setAttribute("aria-pressed", A.sfxEnabled ? "true" : "false");
    el.soundIco.textContent = A.sfxEnabled ? "🔊" : "🔇";
  }

  function init() {
    [
      "screenHub", "screenCat", "screenGame", "gamesGrid", "catsGrid",
      "levelChip", "stageNum", "totalStars", "badgeCount", "xpText", "progressFill",
      "playedStat", "bestStreakStat", "stagesStat", "dailyBtn", "dailyLabel",
      "backBtn", "homeLink", "brandBtn", "soundBtn", "soundIco", "badgesBtn", "parentsBtn",
      "catIcon", "catTitle", "catSub", "catDiffBar", "catTabs", "catBody",
      "gameIcon", "gameTitle", "gameSub", "gameScore", "gameBest", "gameStreak", "gameProgressFill", "gameBody",
      "toast", "resultModal", "resultEmoji", "resultTitle", "resultMsg", "resultStars",
      "resScore", "resBest", "resXp", "newBadgeBox", "badgesModal", "badgesGrid",
      "gateModal", "gateQuestion", "gateOptions", "gateMsg", "parentModal", "optSfx", "optAdaptive",
    ].forEach((k) => { el[k] = qs("sl" + k.charAt(0).toUpperCase() + k.slice(1)); });

    loadProgress();
    confetti.init();
    syncDiffButtons();
    syncToggles();
    renderHub();

    document.querySelectorAll(".sl-diff-btn").forEach((b) => {
      b.addEventListener("click", () => { A.tap(); state.diff = b.dataset.diff; syncDiffButtons(); });
    });

    el.dailyBtn.addEventListener("click", () => { A.tap(); startDailyChallenge(); });
    el.backBtn.addEventListener("click", goHub);
    el.brandBtn.addEventListener("click", goHub);
    qs("slGameRestartBtn").addEventListener("click", () => { A.tap(); startGame(); });
    qs("slPlayAgainBtn").addEventListener("click", () => { el.resultModal.hidden = true; A.tap(); startGame(); });
    qs("slResultHubBtn").addEventListener("click", goHub);

    el.soundBtn.addEventListener("click", () => { A.toggleSfx(); syncToggles(); });
    el.badgesBtn.addEventListener("click", () => { A.tap(); openBadges(); });
    qs("slBadgesCloseBtn").addEventListener("click", () => { el.badgesModal.hidden = true; });
    el.parentsBtn.addEventListener("click", openGate);
    qs("slGateCloseBtn").addEventListener("click", () => { el.gateModal.hidden = true; });
    qs("slParentCloseBtn").addEventListener("click", () => { el.parentModal.hidden = true; });
    qs("slParentDoneBtn").addEventListener("click", () => { el.parentModal.hidden = true; });

    el.optSfx.addEventListener("click", () => { A.toggleSfx(); syncToggles(); });
    el.optAdaptive.addEventListener("click", () => { A.adaptive = !A.adaptive; A.save(); syncToggles(); });
    qs("slResetBtn").addEventListener("click", () => {
      state.progress = defaultProgress(); saveProgress(); renderHub(); A.tap(); showToast("Progress reset.", "#e0f2fe");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { el.badgesModal.hidden = true; el.gateModal.hidden = true; el.parentModal.hidden = true; }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
