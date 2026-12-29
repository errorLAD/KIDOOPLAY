/**
 * Junior Learners (Ages 6–9) – Complete Interactive Controller
 * 6 Learning Categories, 10 Real Playable Games, 3 Difficulty Levels,
 * Stars, Badges, Progress & Child-Safe Parent Controls (localStorage only).
 */
(function () {
  "use strict";

  const D = window.JuniorLearnersData;
  const A = window.jlAudio;
  const STORE_KEY = "junior_learners_progress_v1";

  const defaultProgress = () => ({
    stars: 0,
    gamesPlayed: 0,
    bestStreak: 0,
    badges: [],
    completedGames: [],
    completedCats: [],
  });

  const state = {
    diff: "medium", // easy | medium | hard
    screen: "hub",
    activeCat: null,
    activeCatTab: null,
    activeGame: null,
    score: 0,
    streak: 0,
    roundBestStreak: 0,
    qIndex: 0,
    qTotal: 5,
    roundQuestions: [],
    locked: false,
    timers: [],
    rafId: null,
    progress: defaultProgress(),
    gateAns: null,
    selectedTable: 2,
    selectedPlanet: 0,
    sortSelected: null,
  };

  const el = {};
  const qs = (id) => document.getElementById(id);

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) state.progress = { ...defaultProgress(), ...JSON.parse(raw) };
    } catch (e) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state.progress));
    } catch (e) {}
    syncHubStats();
  }

  function clearAllTimers() {
    state.timers.forEach((t) => clearTimeout(t));
    state.timers = [];
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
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
      this.canvas = qs("jlConfetti");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      const rs = () => { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; };
      rs();
      window.addEventListener("resize", rs);
    },
    burst(n = 48) {
      if (!this.ctx) return;
      const cols = ["#2563eb", "#7c3aed", "#22c55e", "#facc15", "#f97316", "#ec4899"];
      const cx = this.canvas.width / 2, cy = Math.min(this.canvas.height * 0.35, 280);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
        this.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, s: 7 + Math.random() * 7, c: cols[i % cols.length], life: 1 });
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
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.s, p.s * 0.65);
      }
      ctx.globalAlpha = 1;
      if (this.parts.length) this.raf = requestAnimationFrame(() => this.tick());
      else { ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); this.raf = null; }
    },
  };

  /* ── Progress & Badges ────────────────────────────────────────── */
  function unlockBadge(id) {
    if (state.progress.badges.includes(id)) return null;
    state.progress.badges.push(id);
    saveProgress();
    return D.BADGES.find((b) => b.id === id) || null;
  }

  function syncHubStats() {
    el.totalStars.textContent = String(state.progress.stars);
    el.badgeCount.textContent = `${state.progress.badges.length}/${D.BADGES.length}`;
    el.gamesPlayed.textContent = String(state.progress.gamesPlayed);
    el.bestStreak.textContent = String(state.progress.bestStreak);
    el.hubBadges.textContent = String(state.progress.badges.length);
    const totalItems = D.GAMES.length + D.CATEGORIES.length;
    const done = new Set([...state.progress.completedGames, ...state.progress.completedCats]).size;
    const pct = Math.min(100, Math.round((done / totalItems) * 100));
    el.progressPct.textContent = `${pct}%`;
    el.progressFill.style.width = `${pct}%`;
  }

  function syncDiffButtons() {
    document.querySelectorAll(".jl-diff-btn").forEach((b) => {
      const on = b.dataset.diff === state.diff;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }

  function showScreen(name) {
    clearAllTimers();
    state.screen = name;
    el.screenHub.classList.toggle("active", name === "hub");
    el.screenCat.classList.toggle("active", name === "cat");
    el.screenGame.classList.toggle("active", name === "game");
    el.backBtn.hidden = name === "hub";
    el.homeLink.hidden = name !== "hub";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHub() {
    A.pop();
    el.resultModal.hidden = true;
    showScreen("hub");
    syncHubStats();
  }

  function recordCorrect() {
    state.score += 1;
    state.streak += 1;
    if (state.streak > state.roundBestStreak) state.roundBestStreak = state.streak;
    if (state.streak > state.progress.bestStreak) state.progress.bestStreak = state.streak;
    if (state.streak >= 5) unlockBadge("streak_5");
    el.gameScore.textContent = String(state.score);
    el.gameStreak.textContent = String(state.streak);
    A.correct();
    showToast(pick(D.PRAISE), "#bbf7d0");
  }

  function recordWrong(msg) {
    state.streak = 0;
    el.gameStreak.textContent = "0";
    A.wrong();
    showToast(msg || "Nice try! Keep going!", "#fee2e2");
  }

  function finishGame(gameId, score, total, customBadge) {
    clearAllTimers();
    const ratio = total > 0 ? score / total : 1;
    const starsEarned = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    state.progress.stars += starsEarned;
    state.progress.gamesPlayed += 1;
    if (!state.progress.completedGames.includes(gameId)) {
      state.progress.completedGames.push(gameId);
    }

    const newlyUnlocked = [];
    const b1 = unlockBadge("first_win"); if (b1) newlyUnlocked.push(b1);
    if ((gameId === "number_catcher" || gameId === "math_duel") && score >= 3) {
      const bm = unlockBadge("math_wiz"); if (bm) newlyUnlocked.push(bm);
    }
    if (["word_scramble", "spell_master", "grammar_builder"].includes(gameId)) {
      const bw = unlockBadge("word_hero"); if (bw) newlyUnlocked.push(bw);
    }
    if (gameId === "science_explorer") { const bs = unlockBadge("sci_star"); if (bs) newlyUnlocked.push(bs); }
    if (gameId === "geography_quest") { const bg = unlockBadge("geo_ace"); if (bg) newlyUnlocked.push(bg); }
    if (["pattern_detective", "brain_challenge"].includes(gameId)) { const bl = unlockBadge("logic_pro"); if (bl) newlyUnlocked.push(bl); }
    if (customBadge) { const bc = unlockBadge(customBadge); if (bc) newlyUnlocked.push(bc); }

    saveProgress();
    A.win();
    confetti.burst(70);

    el.resultEmoji.textContent = starsEarned === 3 ? "🏆" : starsEarned === 2 ? "🌟" : "🎉";
    el.resultTitle.textContent = starsEarned === 3 ? "Super Champion!" : starsEarned === 2 ? "Great Job!" : "Well Played!";
    el.resultMsg.textContent = `You earned ${starsEarned} star${starsEarned > 1 ? "s" : ""} on ${state.diff.toUpperCase()} level!`;
    el.resultStars.textContent = "⭐".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
    el.resScore.textContent = `${score}/${total}`;
    el.resBest.textContent = String(state.roundBestStreak);

    if (newlyUnlocked.length) {
      el.newBadgeBox.hidden = false;
      el.newBadgeBox.textContent = `New Badge: ${newlyUnlocked.map((b) => `${b.icon} ${b.title}`).join(", ")}`;
    } else {
      el.newBadgeBox.hidden = true;
    }
    el.resultModal.hidden = false;
  }

  /* ── Math Question Generators (Easy 6–7, Medium 7–8, Hard 8–9) ── */
  function uniqueOpts(ans, count = 4, min = 0) {
    const s = new Set([ans]);
    while (s.size < count) {
      const delta = pick([-4, -3, -2, -1, 1, 2, 3, 4, 5, -5]);
      const c = ans + delta;
      if (c >= min && c !== ans) s.add(c);
    }
    return shuffle(Array.from(s));
  }

  function genAddSub(diff) {
    const max = diff === "easy" ? 12 : diff === "medium" ? 35 : 90;
    const isAdd = Math.random() > 0.45;
    if (isAdd) {
      const a = randInt(2, max), b = randInt(2, diff === "easy" ? 10 : Math.floor(max / 2));
      const ans = a + b;
      return { q: `${a} + ${b} = ?`, ans: String(ans), opts: uniqueOpts(ans, 4, 1).map(String), note: `${a} + ${b} = ${ans}` };
    }
    const a = randInt(diff === "easy" ? 5 : 15, max);
    const b = randInt(2, a - 1);
    const ans = a - b;
    return { q: `${a} − ${b} = ?`, ans: String(ans), opts: uniqueOpts(ans, 4, 0).map(String), note: `${a} − ${b} = ${ans}` };
  }

  function genMult(diff) {
    const m = diff === "easy" ? 5 : diff === "medium" ? 9 : 12;
    const a = randInt(2, m), b = randInt(2, diff === "easy" ? 5 : 10);
    const ans = a * b;
    return { q: `${a} × ${b} = ?`, ans: String(ans), opts: uniqueOpts(ans, 4, 2).map(String), note: `${a} groups of ${b} = ${ans}` };
  }

  function genDiv(diff) {
    const m = diff === "easy" ? 5 : diff === "medium" ? 9 : 12;
    const b = randInt(2, m), ans = randInt(2, diff === "easy" ? 6 : 10);
    const a = b * ans;
    return { q: `${a} ÷ ${b} = ?`, ans: String(ans), opts: uniqueOpts(ans, 4, 1).map(String), note: `${b} × ${ans} = ${a}` };
  }

  function genMissing(diff) {
    const max = diff === "easy" ? 12 : diff === "medium" ? 28 : 60;
    const a = randInt(2, Math.floor(max / 2)), ans = randInt(2, Math.floor(max / 2));
    const sum = a + ans;
    return { q: `${a} + ___ = ${sum}`, ans: String(ans), opts: uniqueOpts(ans, 4, 1).map(String), note: `${sum} − ${a} = ${ans}` };
  }

  function genCompare(diff) {
    const max = diff === "easy" ? 30 : diff === "medium" ? 120 : 999;
    const a = randInt(1, max);
    const b = Math.random() < 0.18 ? a : randInt(1, max);
    const ans = a < b ? "<" : a > b ? ">" : "=";
    return { q: `Compare:  ${a}  ___  ${b}`, ans, opts: ["<", ">", "="], note: a === b ? "Both numbers are equal!" : `${Math.max(a, b)} is greater than ${Math.min(a, b)}.` };
  }

  function genFractionQ(diff) {
    const dens = diff === "easy" ? [2, 4] : diff === "medium" ? [3, 4, 5, 6] : [4, 5, 6, 8];
    const den = pick(dens);
    const num = randInt(1, den - 1);
    const ans = `${num}/${den}`;
    const opts = new Set([ans]);
    while (opts.size < 4) {
      const n2 = randInt(1, den);
      opts.add(`${n2}/${den === 2 && opts.size >= 2 ? 4 : den}`);
    }
    return {
      q: "Which fraction is shaded?",
      visual: D.makeFractionSvg(num, den, "#3b82f6"),
      ans,
      opts: shuffle(Array.from(opts)),
      note: `${num} out of ${den} equal parts are shaded!`,
    };
  }

  function genMentalQ(diff) {
    const r = Math.random();
    if (diff === "easy") return r < 0.65 ? genAddSub(diff) : genCompare(diff);
    if (diff === "medium") return r < 0.35 ? genAddSub(diff) : r < 0.7 ? genMult(diff) : genDiv(diff);
    return r < 0.3 ? genAddSub(diff) : r < 0.6 ? genMult(diff) : r < 0.85 ? genDiv(diff) : genMissing(diff);
  }

  /* ── Shared MCQ Renderer ──────────────────────────────────────── */
  function renderMcqInto(container, qList, opts = {}) {
    let idx = 0, score = 0;
    const total = qList.length;

    const show = () => {
      if (el.gameProgressFill && opts.isGame) {
        el.gameProgressFill.style.width = `${Math.round((idx / total) * 100)}%`;
      }
      if (idx >= total) {
        if (opts.onFinish) opts.onFinish(score, total);
        return;
      }
      const item = qList[idx];
      state.locked = false;
      container.innerHTML = `
        <div class="jl-hud-pill">Question ${idx + 1} of ${total}</div>
        ${item.visual ? `<div class="jl-q-visual">${item.visual}</div>` : ""}
        <div class="jl-q-prompt">${item.q}</div>
        <div class="jl-choices"></div>
        <div id="jlMcqFeedback"></div>
      `;
      const chWrap = container.querySelector(".jl-choices");
      const fb = container.querySelector("#jlMcqFeedback");

      shuffle(item.opts).forEach((optVal) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "jl-choice";
        b.textContent = String(optVal);
        b.addEventListener("click", () => {
          if (state.locked) return;
          state.locked = true;
          const isOk = String(optVal) === String(item.ans);
          if (isOk) {
            b.classList.add("correct");
            score += 1;
            if (opts.isGame) recordCorrect();
            else { A.correct(); showToast(pick(D.PRAISE), "#bbf7d0"); }
          } else {
            b.classList.add("wrong");
            Array.from(chWrap.children).forEach((c) => {
              if (c.textContent === String(item.ans)) c.classList.add("correct");
            });
            if (opts.isGame) recordWrong("Not quite — see the right answer!");
            else { A.wrong(); showToast("Good try! Check the answer.", "#fee2e2"); }
          }
          const noteText = item.note || item.fact || item.hint || "";
          fb.innerHTML = `
            ${noteText ? `<div class="jl-explain">${noteText}</div>` : ""}
            <div style="text-align:center;margin-top:12px;">
              <button type="button" class="jl-btn jl-btn-green" id="jlNextBtn">${idx + 1 < total ? "Next ➡" : "Finish! 🏆"}</button>
            </div>
          `;
          fb.querySelector("#jlNextBtn").addEventListener("click", () => {
            idx += 1;
            show();
          });
        });
        chWrap.appendChild(b);
      });
    };
    show();
  }

  /* ── Shared Sorting (Drag-and-Drop + Tap Fallback) ────────────── */
  function renderSortingActivity(container, items, binA, binB, titleText, onDone) {
    state.sortSelected = null;
    const remaining = shuffle(items);
    const placed = { [binA.id]: [], [binB.id]: [] };

    const paint = () => {
      const doneAll = remaining.length === 0;
      container.innerHTML = `
        <div class="jl-q-prompt">${titleText}</div>
        <p style="text-align:center;color:var(--jl-muted);font-weight:700;">Drag items into the right box, OR tap an item then tap its box!</p>
        <div class="jl-sort-pool" id="jlSortPool"></div>
        <div class="jl-sort-bins">
          <div class="jl-sort-bin" data-bin="${binA.id}"><h3>${binA.icon} ${binA.label}</h3><div class="jl-bin-items">${placed[binA.id].map((x) => `<span class="jl-bin-chip">${x.icon} ${x.label}</span>`).join("")}</div></div>
          <div class="jl-sort-bin" data-bin="${binB.id}"><h3>${binB.icon} ${binB.label}</h3><div class="jl-bin-items">${placed[binB.id].map((x) => `<span class="jl-bin-chip">${x.icon} ${x.label}</span>`).join("")}</div></div>
        </div>
        ${doneAll ? `<div style="text-align:center;"><div class="jl-explain" style="background:#bbf7d0;margin:0 auto 10px;">🎉 All sorted correctly! Awesome job!</div><button type="button" class="jl-btn jl-btn-yellow" id="jlSortAgain">Sort Again</button></div>` : ""}
      `;

      const poolEl = container.querySelector("#jlSortPool");
      const tryPlace = (itemId, binId) => {
        const idx = remaining.findIndex((x) => x.id === itemId);
        if (idx < 0) return;
        const item = remaining[idx];
        if (item.bin === binId) {
          remaining.splice(idx, 1);
          placed[binId].push(item);
          state.sortSelected = null;
          A.correct();
          showToast(`Yes! ${item.label} goes there!`, "#bbf7d0");
          paint();
          if (remaining.length === 0 && onDone) onDone();
        } else {
          A.wrong();
          showToast(`Oops! Try the other box for ${item.label}.`, "#fee2e2");
        }
      };

      remaining.forEach((it) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "jl-sort-item" + (state.sortSelected === it.id ? " selected" : "");
        chip.draggable = true;
        chip.innerHTML = `<span>${it.icon}</span><span>${it.label}</span>`;
        chip.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", it.id);
          state.sortSelected = it.id;
        });
        chip.addEventListener("click", () => {
          A.pop();
          state.sortSelected = state.sortSelected === it.id ? null : it.id;
          paint();
        });
        poolEl.appendChild(chip);
      });

      container.querySelectorAll(".jl-sort-bin").forEach((bin) => {
        const bid = bin.dataset.bin;
        bin.addEventListener("dragover", (e) => { e.preventDefault(); bin.classList.add("drag-over"); });
        bin.addEventListener("dragleave", () => bin.classList.remove("drag-over"));
        bin.addEventListener("drop", (e) => {
          e.preventDefault();
          bin.classList.remove("drag-over");
          const id = e.dataTransfer.getData("text/plain") || state.sortSelected;
          if (id) tryPlace(id, bid);
        });
        bin.addEventListener("click", () => {
          if (state.sortSelected) tryPlace(state.sortSelected, bid);
        });
      });

      const again = container.querySelector("#jlSortAgain");
      if (again) again.addEventListener("click", () => renderSortingActivity(container, items, binA, binB, titleText, onDone));
    };
    paint();
  }

  /* ── Hub Rendering ────────────────────────────────────────────── */
  function renderHub() {
    el.gamesGrid.innerHTML = "";
    D.GAMES.forEach((g) => {
      const done = state.progress.completedGames.includes(g.id);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-card";
      b.style.background = g.bg;
      b.setAttribute("data-game", g.id);
      b.innerHTML = `
        <span class="jl-card-ico" aria-hidden="true">${g.icon}</span>
        <span class="jl-card-title">${g.title}</span>
        <span class="jl-card-desc">${g.desc}</span>
        <span class="jl-card-tag">${done ? "✅ " : ""}${g.tag}</span>
      `;
      b.addEventListener("click", () => { A.pop(); openGame(g.id); });
      el.gamesGrid.appendChild(b);
    });

    el.catsGrid.innerHTML = "";
    D.CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-card jl-cat-card";
      b.style.background = c.bg;
      b.setAttribute("data-cat", c.id);
      b.innerHTML = `
        <span class="jl-card-ico" aria-hidden="true">${c.icon}</span>
        <div class="jl-cat-body">
          <div class="jl-card-title">${c.title}</div>
          <div class="jl-card-desc">${c.desc}</div>
        </div>
      `;
      b.addEventListener("click", () => { A.pop(); openCategory(c.id); });
      el.catsGrid.appendChild(b);
    });
    syncHubStats();
  }

  /* ── 6 Learning Categories ────────────────────────────────────── */
  const CAT_TABS = {
    math: [
      { id: "addsub", label: "Add & Sub" },
      { id: "tables", label: "Tables" },
      { id: "division", label: "Division" },
      { id: "fractions", label: "Fractions" },
      { id: "compare", label: "Compare" },
      { id: "mental", label: "Mental Maths" },
      { id: "missing", label: "Missing #" },
      { id: "words", label: "Word Problems" },
    ],
    english: [
      { id: "spelling", label: "Spelling" },
      { id: "scramble", label: "Scramble" },
      { id: "missing", label: "Missing Letters" },
      { id: "synant", label: "Synonyms & Opposites" },
      { id: "grammar", label: "Grammar" },
      { id: "sentence", label: "Sentence Builder" },
    ],
    science: [
      { id: "solar", label: "Solar System" },
      { id: "body", label: "Human Body" },
      { id: "chains", label: "Food Chains" },
      { id: "living", label: "Living vs Non-Living" },
      { id: "quiz", label: "Science Quiz" },
    ],
    gk: [
      { id: "quiz", label: "GK Quiz" },
      { id: "states", label: "Indian States" },
      { id: "landmarks", label: "Landmarks" },
      { id: "people", label: "Famous People" },
    ],
    logic: [
      { id: "patterns", label: "Patterns" },
      { id: "odd", label: "Odd One Out" },
      { id: "diff", label: "Find Difference" },
      { id: "riddles", label: "Brain Teasers" },
      { id: "memory", label: "Memory Match" },
    ],
    computer: [
      { id: "parts", label: "Parts" },
      { id: "sort", label: "Input vs Output" },
      { id: "keyboard", label: "Keyboard Keys" },
      { id: "safety", label: "Internet Safety" },
      { id: "quiz", label: "Computer Quiz" },
    ],
  };

  function openCategory(catId, tabId) {
    const meta = D.CATEGORIES.find((c) => c.id === catId);
    if (!meta) return;
    state.activeCat = catId;
    state.activeGame = null;
    const tabs = CAT_TABS[catId] || [];
    state.activeCatTab = tabId || (tabs[0] && tabs[0].id);

    if (!state.progress.completedCats.includes(catId)) {
      state.progress.completedCats.push(catId);
      saveProgress();
    }

    el.catIcon.textContent = meta.icon;
    el.catTitle.textContent = meta.title;
    el.catSub.textContent = meta.desc;

    el.catDiffBar.innerHTML = "";
    ["easy", "medium", "hard"].forEach((d) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-diff-btn" + (state.diff === d ? " active" : "");
      b.dataset.diff = d;
      b.textContent = d.charAt(0).toUpperCase() + d.slice(1);
      b.addEventListener("click", () => {
        A.pop();
        state.diff = d;
        syncDiffButtons();
        renderCategoryContent();
      });
      el.catDiffBar.appendChild(b);
    });

    el.catTabs.innerHTML = "";
    tabs.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-pill-btn" + (t.id === state.activeCatTab ? " active" : "");
      b.textContent = t.label;
      b.addEventListener("click", () => {
        A.pop();
        state.activeCatTab = t.id;
        Array.from(el.catTabs.children).forEach((ch, i) => ch.classList.toggle("active", tabs[i].id === t.id));
        renderCategoryContent();
      });
      el.catTabs.appendChild(b);
    });

    showScreen("cat");
    renderCategoryContent();
  }

  function renderCategoryContent() {
    const c = state.activeCat, t = state.activeCatTab, d = state.diff;
    const body = el.catBody;
    body.innerHTML = "";

    if (c === "math") {
      if (t === "tables") return renderTablesExplorer(body);
      const gen = { addsub: genAddSub, division: genDiv, fractions: genFractionQ, compare: genCompare, mental: genMentalQ, missing: genMissing }[t];
      if (gen) {
        const qsList = Array.from({ length: 5 }, () => gen(d));
        return renderMcqInto(body, qsList, { onFinish: () => renderCategoryContent() });
      }
      if (t === "words") return renderMcqInto(body, shuffle(D.WORD_PROBLEMS[d]), { onFinish: () => renderCategoryContent() });
    }

    if (c === "english") {
      if (t === "spelling") return renderMcqInto(body, D.SPELLING[d].map((x) => ({ q: "Pick the correct spelling:", opts: x.opts, ans: x.correct, note: x.hint })), { onFinish: () => renderCategoryContent() });
      if (t === "scramble") return renderScrambleInto(body, D.SCRAMBLE[d], false);
      if (t === "missing") return renderMcqInto(body, D.MISSING_LETTERS[d].map((x) => ({ q: `Fill the missing letters:  <strong>${x.mask}</strong>`, opts: x.opts, ans: x.ans, note: `Word: ${x.word}` })), { onFinish: () => renderCategoryContent() });
      if (t === "synant") return renderMcqInto(body, shuffle(D.SYNONYMS_ANTONYMS[d]), { onFinish: () => renderCategoryContent() });
      if (t === "grammar") return renderMcqInto(body, shuffle(D.GRAMMAR_MCQ[d]), { onFinish: () => renderCategoryContent() });
      if (t === "sentence") return renderSentenceBuilderInto(body, D.SENTENCES[d], false);
    }

    if (c === "science") {
      if (t === "solar") return renderSolarExplorer(body);
      if (t === "body") return renderInfoCards(body, D.BODY_ORGANS.map((o) => ({ icon: o.icon, title: o.name, text: o.role })));
      if (t === "chains") return renderFoodChains(body);
      if (t === "living") return renderSortingActivity(body, D.LIVING_SORT, { id: "living", icon: "🌱", label: "Living" }, { id: "nonliving", icon: "🪨", label: "Non-Living" }, "Sort Living vs Non-Living Things!");
      if (t === "quiz") return renderMcqInto(body, shuffle(D.SCIENCE_QUIZ[d]), { onFinish: () => renderCategoryContent() });
    }

    if (c === "gk") {
      if (t === "quiz") return renderMcqInto(body, shuffle(D.GK_QUIZ[d]), { onFinish: () => renderCategoryContent() });
      return renderInfoCards(body, D.GK_CARDS[t] || D.GK_CARDS.states);
    }

    if (c === "logic") {
      if (t === "patterns") return renderMcqInto(body, shuffle(D.PATTERNS[d]), { onFinish: () => renderCategoryContent() });
      if (t === "odd") return renderMcqInto(body, shuffle(D.ODD_ONE_OUT[d]).map((x) => ({ q: "Find the ODD one out!", opts: x.items, ans: x.ans, note: x.note })), { onFinish: () => renderCategoryContent() });
      if (t === "diff") return renderDifferenceRound(body, false);
      if (t === "riddles") return renderMcqInto(body, shuffle(D.RIDDLES[d]), { onFinish: () => renderCategoryContent() });
      if (t === "memory") return renderMemoryInto(body, false);
    }

    if (c === "computer") {
      if (t === "parts") return renderInfoCards(body, D.COMP_PARTS.map((p) => ({ icon: p.icon, title: p.name, text: p.role })));
      if (t === "sort") return renderSortingActivity(body, D.COMP_SORT, { id: "input", icon: "⌨️", label: "Input Devices" }, { id: "output", icon: "🖥️", label: "Output Devices" }, "Sort Input vs Output Devices!", () => unlockBadge("tech_kid"));
      if (t === "keyboard") return renderKeyboardExplorer(body);
      if (t === "safety") return renderInfoCards(body, D.SAFETY_TIPS.map((s) => ({ icon: s.icon, title: s.name, text: s.role })));
      if (t === "quiz") return renderMcqInto(body, shuffle(D.COMP_QUIZ[d]), { onFinish: () => renderCategoryContent() });
    }
  }

  function renderInfoCards(container, list) {
    const grid = document.createElement("div");
    grid.className = "jl-info-grid";
    list.forEach((it) => {
      const card = document.createElement("div");
      card.className = "jl-info-card";
      card.innerHTML = `<div class="jl-info-head"><span class="jl-info-ico">${it.icon}</span><span>${it.title}</span></div><div class="jl-info-text">${it.text}</div>`;
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  function renderTablesExplorer(container) {
    const picker = document.createElement("div");
    picker.className = "jl-tabs-row";
    for (let n = 1; n <= 12; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-pill-btn" + (state.selectedTable === n ? " active" : "");
      b.textContent = `×${n}`;
      b.addEventListener("click", () => { A.pop(); state.selectedTable = n; renderCategoryContent(); });
      picker.appendChild(b);
    }
    const grid = document.createElement("div");
    grid.className = "jl-table-grid";
    for (let i = 1; i <= 10; i++) {
      const cell = document.createElement("div");
      cell.className = "jl-table-cell";
      cell.textContent = `${state.selectedTable} × ${i} = ${state.selectedTable * i}`;
      grid.appendChild(cell);
    }
    const quizBtn = document.createElement("button");
    quizBtn.type = "button";
    quizBtn.className = "jl-btn jl-btn-green";
    quizBtn.textContent = `Quiz Me on ×${state.selectedTable}!`;
    quizBtn.addEventListener("click", () => {
      const qsList = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5).map((i) => {
        const ans = state.selectedTable * i;
        return { q: `${state.selectedTable} × ${i} = ?`, ans: String(ans), opts: uniqueOpts(ans, 4, 1).map(String), note: `${state.selectedTable} × ${i} = ${ans}` };
      });
      container.innerHTML = "";
      renderMcqInto(container, qsList, { onFinish: () => renderTablesExplorer(container) });
    });
    container.appendChild(picker);
    container.appendChild(grid);
    container.appendChild(quizBtn);
  }

  function renderSolarExplorer(container) {
    const strip = document.createElement("div");
    strip.className = "jl-planet-strip";
    const info = document.createElement("div");
    info.className = "jl-explain";
    const showP = (idx) => {
      state.selectedPlanet = idx;
      const p = D.SOLAR_SYSTEM[idx];
      info.innerHTML = `<strong style="font-size:1.3rem;">${p.emoji} ${p.name}</strong><br>${p.fact}`;
      Array.from(strip.children).forEach((ch, i) => ch.classList.toggle("active", i === idx));
    };
    D.SOLAR_SYSTEM.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-planet-btn";
      b.innerHTML = `<span style="font-size:2.2rem;">${p.emoji}</span><span>${p.name}</span>`;
      b.addEventListener("click", () => { A.pop(); showP(i); });
      strip.appendChild(b);
    });
    container.appendChild(strip);
    container.appendChild(info);
    showP(state.selectedPlanet);
  }

  function renderFoodChains(container) {
    const grid = document.createElement("div");
    grid.className = "jl-info-grid";
    D.FOOD_CHAINS.forEach((fc) => {
      const card = document.createElement("div");
      card.className = "jl-info-card";
      card.innerHTML = `
        <div class="jl-info-head"><span>${fc.title}</span></div>
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:8px;font-weight:800;">
          ${fc.steps.map((s) => `<span style="text-align:center"><span style="font-size:2rem;display:block">${s.e}</span>${s.n}</span>`).join(" <span>→</span> ")}
        </div>`;
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  function renderKeyboardExplorer(container) {
    const info = document.createElement("div");
    info.className = "jl-explain";
    info.textContent = "Tap any key below to learn what it does!";
    const kbd = document.createElement("div");
    kbd.className = "jl-kbd";
    const row1 = document.createElement("div");
    row1.className = "jl-kbd-row";
    D.KEYBOARD_KEYS.forEach((k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-key" + (k.key.length > 4 ? " wide" : "");
      b.textContent = k.key;
      b.addEventListener("click", () => {
        A.pop();
        info.innerHTML = `<strong>${k.key}:</strong> ${k.info}`;
        Array.from(row1.children).forEach((c) => c.classList.toggle("active", c === b));
      });
      row1.appendChild(b);
    });
    kbd.appendChild(row1);
    container.appendChild(kbd);
    container.appendChild(info);
  }

  /* ── 10 Playable Games ────────────────────────────────────────── */
  function openGame(gameId) {
    const meta = D.GAMES.find((g) => g.id === gameId);
    if (!meta) return;
    state.activeGame = gameId;
    state.activeCat = null;
    state.score = 0;
    state.streak = 0;
    state.roundBestStreak = 0;
    el.gameIcon.textContent = meta.icon;
    el.gameTitle.textContent = meta.title;
    el.gameSub.textContent = `${meta.desc} (${state.diff.toUpperCase()})`;
    el.gameScore.textContent = "0";
    el.gameStreak.textContent = "0";
    el.gameProgressFill.style.width = "0%";
    el.resultModal.hidden = true;
    showScreen("game");
    startActiveGame();
  }

  function startActiveGame() {
    clearAllTimers();
    state.score = 0;
    state.streak = 0;
    state.roundBestStreak = 0;
    el.gameScore.textContent = "0";
    el.gameStreak.textContent = "0";
    el.gameProgressFill.style.width = "0%";
    const body = el.gameBody;
    body.innerHTML = "";
    const d = state.diff;

    switch (state.activeGame) {
      case "number_catcher": return runNumberCatcherGame(body, d);
      case "math_duel": return runMathDuelGame(body, d);
      case "word_scramble": return renderScrambleInto(body, D.SCRAMBLE[d], true);
      case "spell_master": return renderMcqInto(body, shuffle(D.SPELLING[d]).map((x) => ({ q: "Which spelling is RIGHT?", opts: x.opts, ans: x.correct, note: x.hint })), { isGame: true, onFinish: (s, t) => finishGame("spell_master", s, t) });
      case "science_explorer": return renderMcqInto(body, shuffle(D.SCIENCE_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("science_explorer", s, t) });
      case "memory_match": return renderMemoryInto(body, true);
      case "pattern_detective": return renderMcqInto(body, shuffle(D.PATTERNS[d]), { isGame: true, onFinish: (s, t) => finishGame("pattern_detective", s, t) });
      case "geography_quest": return renderMcqInto(body, shuffle(D.GK_QUIZ[d]), { isGame: true, onFinish: (s, t) => finishGame("geography_quest", s, t) });
      case "grammar_builder": return renderSentenceBuilderInto(body, D.SENTENCES[d], true);
      case "brain_challenge": return runBrainChallengeGame(body, d);
    }
  }

  /* Game 1: Number Catcher (Falling Bubbles) */
  function runNumberCatcherGame(body, diff) {
    const goal = 5;
    let caught = 0;
    let currentSum = 0;
    const makeTarget = () => diff === "easy" ? randInt(5, 10) : diff === "medium" ? randInt(10, 18) : randInt(15, 25);
    let target = makeTarget();

    body.innerHTML = `
      <div class="jl-catcher-hud">
        <div class="jl-target-badge">Target: <span id="ncTarget">${target}</span></div>
        <div class="jl-hud-pill">Sum: <strong id="ncSum">0</strong></div>
        <div class="jl-hud-pill">Rounds: <strong id="ncRounds">0</strong>/${goal}</div>
      </div>
      <div class="jl-catcher-arena" id="ncArena"></div>
      <button type="button" class="jl-btn jl-btn-white" id="ncResetSum">Clear Sum</button>
    `;
    const arena = qs("ncArena");
    const bubbles = [];
    let spawnTimer = 0;
    const speed = diff === "easy" ? 0.65 : diff === "medium" ? 0.95 : 1.25;

    qs("ncResetSum").addEventListener("click", () => {
      currentSum = 0;
      qs("ncSum").textContent = "0";
      A.pop();
    });

    const spawn = () => {
      const maxVal = Math.min(9, Math.max(4, target - 1));
      const val = Math.random() < 0.45 && target - currentSum > 0 && target - currentSum <= 9
        ? target - currentSum
        : randInt(1, maxVal);
      const bEl = document.createElement("button");
      bEl.type = "button";
      bEl.className = "jl-bubble";
      bEl.textContent = String(val);
      const x = randInt(8, Math.max(20, arena.clientWidth - 78));
      bEl.style.left = `${x}px`;
      bEl.style.top = "-70px";
      const obj = { el: bEl, y: -70, v: speed + Math.random() * 0.45, val, alive: true };
      bEl.addEventListener("click", () => {
        if (!obj.alive) return;
        obj.alive = false;
        currentSum += val;
        if (currentSum === target) {
          bEl.classList.add("pop-good");
          caught += 1;
          recordCorrect();
          el.gameProgressFill.style.width = `${Math.round((caught / goal) * 100)}%`;
          qs("ncRounds").textContent = String(caught);
          currentSum = 0;
          qs("ncSum").textContent = "0";
          if (caught >= goal) {
            finishGame("number_catcher", caught, goal);
            return;
          }
          target = makeTarget();
          qs("ncTarget").textContent = String(target);
        } else if (currentSum > target) {
          bEl.classList.add("pop-bad");
          recordWrong("Over target! Sum reset.");
          currentSum = 0;
          qs("ncSum").textContent = "0";
        } else {
          bEl.classList.add("pop-good");
          A.pop();
          qs("ncSum").textContent = String(currentSum);
        }
        setTimeout(() => bEl.remove(), 220);
      });
      arena.appendChild(bEl);
      bubbles.push(obj);
    };

    const loop = () => {
      if (state.screen !== "game" || state.activeGame !== "number_catcher") return;
      spawnTimer += 1;
      if (spawnTimer % 48 === 1 && bubbles.filter((b) => b.alive).length < 8) spawn();
      for (const b of bubbles) {
        if (!b.alive) continue;
        b.y += b.v;
        b.el.style.top = `${b.y}px`;
        if (b.y > 380) { b.alive = false; b.el.remove(); }
      }
      state.rafId = requestAnimationFrame(loop);
    };
    spawn();
    state.rafId = requestAnimationFrame(loop);
  }

  /* Game 2: Math Duel vs Quiz Bot */
  function runMathDuelGame(body, diff) {
    const finishLine = 5;
    let playerPos = 0, botPos = 0, answered = 0;
    const botChance = diff === "easy" ? 0.3 : diff === "medium" ? 0.5 : 0.7;

    const draw = () => {
      const q = genMentalQ(diff);
      const pPct = 6 + (playerPos / finishLine) * 86;
      const bPct = 6 + (botPos / finishLine) * 86;
      el.gameProgressFill.style.width = `${Math.round((Math.max(playerPos, botPos) / finishLine) * 100)}%`;

      body.innerHTML = `
        <div class="jl-duel-track">
          <div class="jl-lane"><span class="jl-lane-label">You</span><span class="jl-racer" style="left:${pPct}%">🚀</span></div>
          <div class="jl-lane"><span class="jl-lane-label">Quiz Bot</span><span class="jl-racer" style="left:${bPct}%">🤖</span></div>
        </div>
        <div class="jl-q-prompt">${q.q}</div>
        <div class="jl-choices"></div>
      `;
      const ch = body.querySelector(".jl-choices");
      state.locked = false;
      shuffle(q.opts).forEach((val) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "jl-choice";
        b.textContent = val;
        b.addEventListener("click", () => {
          if (state.locked) return;
          state.locked = true;
          answered += 1;
          if (val === q.ans) {
            b.classList.add("correct");
            playerPos += 1;
            recordCorrect();
          } else {
            b.classList.add("wrong");
            if (Math.random() < botChance) botPos += 1;
            recordWrong(`Answer was ${q.ans}.`);
          }
          state.timers.push(setTimeout(() => {
            if (playerPos >= finishLine || botPos >= finishLine || answered >= 8) {
              finishGame("math_duel", playerPos, finishLine);
            } else {
              draw();
            }
          }, 850));
        });
        ch.appendChild(b);
      });
    };
    draw();
  }

  /* Game 3: Word Scramble (shared between Category & Game) */
  function renderScrambleInto(container, pool, isGame) {
    const words = shuffle(pool).slice(0, 5);
    let idx = 0, score = 0;

    const show = () => {
      if (isGame) el.gameProgressFill.style.width = `${Math.round((idx / words.length) * 100)}%`;
      if (idx >= words.length) {
        if (isGame) finishGame("word_scramble", score, words.length);
        else renderScrambleInto(container, pool, false);
        return;
      }
      const item = words[idx];
      const letters = item.word.split("");
      const scrambled = shuffle(letters.map((ch, i) => ({ ch, id: i })));
      let picked = [];

      const paint = () => {
        container.innerHTML = `
          <div class="jl-hud-pill">Word ${idx + 1} of ${words.length}</div>
          <div class="jl-q-visual">${item.emoji}</div>
          ${A.hintsEnabled ? `<div class="jl-hint-box">💡 Hint: ${item.hint}</div>` : ""}
          <div class="jl-slots" id="wsSlots">${picked.map((p) => `<button type="button" class="jl-tile placed" data-undo="${p.id}">${p.ch}</button>`).join("")}</div>
          <div class="jl-tile-bank" id="wsBank"></div>
          <div style="display:flex;gap:10px;">
            <button type="button" class="jl-btn jl-btn-white" id="wsClear">Clear</button>
          </div>
        `;
        const bank = container.querySelector("#wsBank");
        scrambled.forEach((s) => {
          const used = picked.some((p) => p.id === s.id);
          const b = document.createElement("button");
          b.type = "button";
          b.className = "jl-tile";
          b.textContent = s.ch;
          b.disabled = used;
          b.addEventListener("click", () => {
            A.pop();
            picked.push(s);
            paint();
            if (picked.length === letters.length) {
              const guess = picked.map((p) => p.ch).join("");
              if (guess === item.word) {
                score += 1;
                if (isGame) recordCorrect(); else { A.correct(); showToast(`Yes! ${item.word}!`, "#bbf7d0"); }
                state.timers.push(setTimeout(() => { idx += 1; show(); }, 750));
              } else {
                if (isGame) recordWrong("Try rearranging again!"); else { A.wrong(); showToast("Not quite — try again!", "#fee2e2"); }
                picked = [];
                state.timers.push(setTimeout(paint, 500));
              }
            }
          });
          bank.appendChild(b);
        });
        container.querySelectorAll("[data-undo]").forEach((u) => {
          u.addEventListener("click", () => {
            const id = parseInt(u.dataset.undo, 10);
            picked = picked.filter((p) => p.id !== id);
            A.pop();
            paint();
          });
        });
        container.querySelector("#wsClear").addEventListener("click", () => { picked = []; A.pop(); paint(); });
      };
      paint();
    };
    show();
  }

  /* Game 6: Memory Match */
  function renderMemoryInto(container, isGame) {
    const pairs = state.diff === "easy" ? 4 : state.diff === "medium" ? 6 : 8;
    const chosen = shuffle(D.MEMORY_PAIRS).slice(0, pairs);
    const deck = shuffle([...chosen, ...chosen]).map((x, i) => ({ ...x, uid: i, open: false, matched: false }));
    let first = null, lock = false, matched = 0, moves = 0;

    const grid = document.createElement("div");
    grid.className = "jl-mem-grid";
    const info = document.createElement("div");
    info.className = "jl-hud-pill";
    info.textContent = `Pairs: 0/${pairs} • Moves: 0`;

    const paintCard = (btn, c) => {
      btn.classList.toggle("open", c.open || c.matched);
      btn.classList.toggle("matched", c.matched);
      btn.innerHTML = c.open || c.matched
        ? `<span>${c.emoji}</span><span class="jl-mem-word">${c.word}</span>`
        : "❓";
    };

    const btns = [];
    deck.forEach((c, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jl-mem-card";
      paintCard(btn, c);
      btn.addEventListener("click", () => {
        if (lock || c.open || c.matched) return;
        A.pop();
        c.open = true;
        paintCard(btn, c);
        if (first === null) { first = i; return; }
        moves += 1;
        const fi = first; first = null;
        if (deck[fi].id === c.id) {
          deck[fi].matched = true; c.matched = true;
          paintCard(btns[fi], deck[fi]); paintCard(btn, c);
          matched += 1;
          if (isGame) {
            recordCorrect();
            el.gameProgressFill.style.width = `${Math.round((matched / pairs) * 100)}%`;
          } else { A.correct(); showToast("Match!", "#bbf7d0"); }
          if (matched === pairs) {
            state.timers.push(setTimeout(() => {
              if (isGame) finishGame("memory_match", pairs, pairs);
              else { A.win(); confetti.burst(40); showToast("You matched them all!", "#bbf7d0"); }
            }, 450));
          }
        } else {
          lock = true;
          state.timers.push(setTimeout(() => {
            deck[fi].open = false; c.open = false;
            paintCard(btns[fi], deck[fi]); paintCard(btn, c);
            lock = false;
          }, 750));
        }
        info.textContent = `Pairs: ${matched}/${pairs} • Moves: ${moves}`;
      });
      btns.push(btn);
      grid.appendChild(btn);
    });
    container.appendChild(info);
    container.appendChild(grid);
  }

  /* Game 9: Grammar Builder (Sentence Tiles) */
  function shuffleDifferent(arr) {
    if (arr.length <= 1) return arr.slice();
    let out = shuffle(arr);
    let tries = 0;
    while (tries < 6 && out.every((item, i) => item.id === i)) {
      out = shuffle(arr);
      tries += 1;
    }
    return out;
  }

  function renderSentenceBuilderInto(container, pool, isGame) {
    const roundSize = isGame ? 5 : pool.length;
    let queue = shuffle(pool).slice(0, roundSize);
    let idx = 0;
    let score = 0;
    let lastSentenceKey = "";
    let autoTimer = null;

    const cancelAuto = () => {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    };

    const advance = () => {
      cancelAuto();
      idx += 1;
      show();
    };

    const show = () => {
      cancelAuto();
      if (isGame) el.gameProgressFill.style.width = `${Math.round((idx / queue.length) * 100)}%`;
      if (idx >= queue.length) {
        if (isGame) {
          finishGame("grammar_builder", score, queue.length);
          return;
        }
        // Endless fresh practice: reshuffle and avoid immediate repeat
        queue = shuffle(pool);
        if (queue.length > 1 && queue[0].words.join(" ") === lastSentenceKey) {
          queue.push(queue.shift());
        }
        idx = 0;
      }

      const it = queue[idx];
      const targetStr = it.words.join(" ");
      lastSentenceKey = targetStr;
      const tokens = shuffleDifferent(it.words.map((w, i) => ({ w, id: i })));
      let placed = [];
      let solved = false;

      const checkAnswer = () => {
        if (solved) return;
        const built = placed.map((p) => p.w).join(" ");
        if (built === targetStr) {
          solved = true;
          score += 1;
          if (isGame) recordCorrect();
          else { A.correct(); showToast("Perfect sentence!", "#bbf7d0"); }
          paint();
          autoTimer = setTimeout(advance, 1100);
          state.timers.push(autoTimer);
        } else if (placed.length === it.words.length) {
          if (isGame) recordWrong("Check the word order!");
          else { A.wrong(); showToast("Check the order and try again!", "#fee2e2"); }
        }
      };

      const paint = () => {
        container.innerHTML = `
          <div class="jl-hud-pill">Sentence ${idx + 1}${isGame ? ` of ${queue.length}` : ""}</div>
          <div class="jl-q-prompt">${solved ? "✅ Perfect! Loading next sentence..." : "Build the correct sentence!"}</div>
          ${A.hintsEnabled && !solved ? `<div class="jl-hint-box">💡 Hint: ${it.hint}</div>` : ""}
          <div class="jl-slots" style="${solved ? "background:#bbf7d0;border-style:solid;border-color:#15803d;" : ""}">${placed.map((p) => `<button type="button" class="jl-tile placed" data-u="${p.id}" ${solved ? "disabled" : ""}>${p.w}</button>`).join("")}</div>
          <div class="jl-tile-bank" id="sbBank"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            ${solved
              ? `<button type="button" class="jl-btn jl-btn-green" id="sbNext">Next Sentence ➡</button>`
              : `<button type="button" class="jl-btn jl-btn-white" id="sbClear">Clear</button>
                 <button type="button" class="jl-btn jl-btn-green" id="sbCheck">Check ✓</button>
                 <button type="button" class="jl-btn jl-btn-yellow" id="sbSkip">New Example ↻</button>`
            }
          </div>
        `;
        const bank = container.querySelector("#sbBank");
        tokens.forEach((tk) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "jl-tile";
          b.textContent = tk.w;
          b.disabled = solved || placed.some((p) => p.id === tk.id);
          b.addEventListener("click", () => {
            if (solved) return;
            A.pop();
            placed.push(tk);
            paint();
            // Auto-check as soon as all words are placed!
            if (placed.length === it.words.length) {
              checkAnswer();
            }
          });
          bank.appendChild(b);
        });
        container.querySelectorAll("[data-u]").forEach((u) => {
          u.addEventListener("click", () => {
            if (solved) return;
            placed = placed.filter((p) => p.id !== parseInt(u.dataset.u, 10));
            A.pop();
            paint();
          });
        });

        const nextBtn = container.querySelector("#sbNext");
        if (nextBtn) nextBtn.addEventListener("click", advance);
        const clearBtn = container.querySelector("#sbClear");
        if (clearBtn) clearBtn.addEventListener("click", () => { placed = []; A.pop(); paint(); });
        const skipBtn = container.querySelector("#sbSkip");
        if (skipBtn) skipBtn.addEventListener("click", () => { A.pop(); advance(); });
        const checkBtn = container.querySelector("#sbCheck");
        if (checkBtn) {
          checkBtn.addEventListener("click", () => {
            if (placed.length < it.words.length) {
              A.wrong();
              showToast("Place all the words first!", "#fef08a");
              return;
            }
            checkAnswer();
          });
        }
      };
      paint();
    };
    show();
  }

  /* Logic: Find the Difference Grid */
  function renderDifferenceRound(container, isGame) {
    const pair = pick(D.DIFF_GRIDS);
    const oddIdx = randInt(0, 15);
    container.innerHTML = `<div class="jl-q-prompt">Spot the ONE different picture!</div><div class="jl-diff-grid" id="jlDiffGrid"></div>`;
    const grid = container.querySelector("#jlDiffGrid");
    for (let i = 0; i < 16; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "jl-diff-cell";
      b.textContent = i === oddIdx ? pair.odd : pair.base;
      b.addEventListener("click", () => {
        if (i === oddIdx) {
          if (isGame) recordCorrect(); else { A.correct(); showToast("Eagle eyes! You found it!", "#bbf7d0"); }
          state.timers.push(setTimeout(() => renderDifferenceRound(container, isGame), 700));
        } else {
          if (isGame) recordWrong("Look closely!"); else { A.wrong(); showToast("Not that one — look closely!", "#fee2e2"); }
        }
      });
      grid.appendChild(b);
    }
  }

  /* Game 10: Brain Challenge (Mixed Logic Puzzles) */
  function runBrainChallengeGame(body, diff) {
    const mix = shuffle([
      ...D.ODD_ONE_OUT[diff].slice(0, 2).map((x) => ({ q: "Odd One Out!", opts: x.items, ans: x.ans, note: x.note })),
      ...D.RIDDLES[diff].slice(0, 2),
      ...D.PATTERNS[diff].slice(0, 2),
    ]).slice(0, 6);
    renderMcqInto(body, mix, { isGame: true, onFinish: (s, t) => finishGame("brain_challenge", s, t) });
  }

  /* ── Modals & Parent Gate ─────────────────────────────────────── */
  function openBadgesModal() {
    el.badgesGrid.innerHTML = "";
    D.BADGES.forEach((b) => {
      const ok = state.progress.badges.includes(b.id);
      const tile = document.createElement("div");
      tile.className = "jl-badge-tile" + (ok ? " unlocked" : "");
      tile.innerHTML = `<span class="jl-badge-tile-ico">${ok ? b.icon : "🔒"}</span><div><div class="jl-badge-tile-title">${b.title}</div><div class="jl-badge-tile-desc">${b.desc}</div></div>`;
      el.badgesGrid.appendChild(tile);
    });
    el.badgesModal.hidden = false;
  }

  function openParentGate() {
    const a = randInt(4, 8), b = randInt(3, 6), ans = a * b;
    state.gateAns = ans;
    el.gateQuestion.textContent = `${a} × ${b} = ?`;
    el.gateMsg.textContent = "";
    el.gateOptions.innerHTML = "";
    uniqueOpts(ans, 4, 2).forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jl-gate-opt";
      btn.textContent = String(v);
      btn.addEventListener("click", () => {
        if (v === state.gateAns) {
          el.gateModal.hidden = true;
          syncParentToggles();
          el.parentModal.hidden = false;
        } else {
          el.gateMsg.textContent = "Please try again.";
        }
      });
      el.gateOptions.appendChild(btn);
    });
    el.gateModal.hidden = false;
  }

  function syncParentToggles() {
    el.optSfx.setAttribute("aria-pressed", A.sfxEnabled ? "true" : "false");
    el.optSfx.textContent = A.sfxEnabled ? "On" : "Off";
    el.optHints.setAttribute("aria-pressed", A.hintsEnabled ? "true" : "false");
    el.optHints.textContent = A.hintsEnabled ? "On" : "Off";
    el.soundBtn.setAttribute("aria-pressed", A.sfxEnabled ? "true" : "false");
    el.soundIco.textContent = A.sfxEnabled ? "🔊" : "🔇";
  }

  function init() {
    [
      "screenHub", "screenCat", "screenGame", "gamesGrid", "catsGrid",
      "totalStars", "badgeCount", "gamesPlayed", "bestStreak", "hubBadges",
      "progressPct", "progressFill", "backBtn", "homeLink", "brandBtn",
      "soundBtn", "soundIco", "badgesBtn", "parentsBtn",
      "catIcon", "catTitle", "catSub", "catDiffBar", "catTabs", "catBody",
      "gameIcon", "gameTitle", "gameSub", "gameScore", "gameStreak", "gameProgressFill", "gameBody",
      "toast", "resultModal", "resultEmoji", "resultTitle", "resultMsg", "resultStars",
      "resScore", "resBest", "newBadgeBox", "badgesModal", "badgesGrid",
      "gateModal", "gateQuestion", "gateOptions", "gateMsg",
      "parentModal", "optSfx", "optHints",
    ].forEach((k) => { el[k] = qs("jl" + k.charAt(0).toUpperCase() + k.slice(1)); });

    loadProgress();
    confetti.init();
    syncDiffButtons();
    syncParentToggles();
    renderHub();

    document.querySelectorAll(".jl-diff-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        A.pop();
        state.diff = btn.dataset.diff;
        syncDiffButtons();
      });
    });

    el.backBtn.addEventListener("click", goHub);
    el.brandBtn.addEventListener("click", goHub);
    qs("jlGameRestartBtn").addEventListener("click", () => { A.pop(); startActiveGame(); });
    qs("jlPlayAgainBtn").addEventListener("click", () => { el.resultModal.hidden = true; A.pop(); startActiveGame(); });
    qs("jlResultHubBtn").addEventListener("click", goHub);

    el.soundBtn.addEventListener("click", () => { A.toggleSfx(); syncParentToggles(); });
    el.badgesBtn.addEventListener("click", () => { A.pop(); openBadgesModal(); });
    qs("jlBadgesCloseBtn").addEventListener("click", () => { el.badgesModal.hidden = true; });
    el.parentsBtn.addEventListener("click", openParentGate);
    qs("jlGateCloseBtn").addEventListener("click", () => { el.gateModal.hidden = true; });
    qs("jlParentCloseBtn").addEventListener("click", () => { el.parentModal.hidden = true; });
    qs("jlParentDoneBtn").addEventListener("click", () => { el.parentModal.hidden = true; });

    el.optSfx.addEventListener("click", () => { A.toggleSfx(); syncParentToggles(); });
    el.optHints.addEventListener("click", () => { A.hintsEnabled = !A.hintsEnabled; A.save(); syncParentToggles(); });
    qs("jlResetBtn").addEventListener("click", () => {
      state.progress = defaultProgress();
      saveProgress();
      A.pop();
      showToast("Progress cleared.", "#e0f2fe");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        el.badgesModal.hidden = true;
        el.gateModal.hidden = true;
        el.parentModal.hidden = true;
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
