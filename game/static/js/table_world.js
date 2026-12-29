/**
 * Table World – Complete Interactive Multiplication Learning Engine
 * KiddoPlay.in | Ages 5–12 | Local-only storage, zero paid APIs.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "kiddoplay_table_world_v1";
  const MOTION_KEY = "kiddoplay_tw_reduced_motion_v1";
  const { WORLDS, getWorld, getEquationSpeech, getEquationDisplayHi, getBuddyMessage } = window.TableWorldData;
  const audio = window.twAudio;

  // ── Persistent Progress (localStorage) ────────────────────────
  function defaultSave() {
    return {
      tables: {}, // { "3": { stars: 0..3, learned: bool, sung: bool, train: bool, memory: bool, built: bool, boss: bool, completed: bool } }
      facts: {},  // { "3x4": { ok: 0, miss: 0 } }
      totalOk: 0,
      totalMiss: 0,
    };
  }

  let save = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultSave(), parsed, {
        tables: parsed.tables || {},
        facts: parsed.facts || {},
      });
    } catch (e) {
      return defaultSave();
    }
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (e) {}
    updateTopStars();
  }

  function getTableRecord(n) {
    const k = String(n);
    if (!save.tables[k]) {
      save.tables[k] = {
        stars: 0, learned: false, sung: false, train: false,
        memory: false, built: false, boss: false, completed: false,
      };
    }
    return save.tables[k];
  }

  function recomputeTableStars(n) {
    const r = getTableRecord(n);
    const activityScore = (r.learned || r.sung ? 1 : 0) + (r.train || r.memory ? 1 : 0) + (r.built || r.boss ? 1 : 0);
    r.stars = Math.max(r.stars, activityScore);
    if (r.boss || (r.built && (r.train || r.memory))) {
      r.completed = true;
      r.stars = 3;
    }
  }

  function markActivity(n, key) {
    const r = getTableRecord(n);
    r[key] = true;
    recomputeTableStars(n);
    persistSave();
    renderWorldHeaderMeta();
  }

  function recordFact(n, m, isCorrect) {
    const k = `${n}x${m}`;
    if (!save.facts[k]) save.facts[k] = { ok: 0, miss: 0 };
    if (isCorrect) {
      save.facts[k].ok += 1;
      save.totalOk += 1;
    } else {
      save.facts[k].miss += 1;
      save.totalMiss += 1;
    }
    persistSave();
  }

  function getTotalStars() {
    return Object.values(save.tables).reduce((acc, t) => acc + (t.stars || 0), 0);
  }

  function getTableStatus(n) {
    const r = save.tables[String(n)];
    if (!r) return "new";
    if (r.completed) return "done";
    if (r.learned || r.sung || r.train || r.memory || r.built || r.boss || r.stars > 0) return "learning";
    return "new";
  }

  function renderStarString(count) {
    return "★".repeat(count) + "☆".repeat(Math.max(0, 3 - count));
  }

  // ── App State ─────────────────────────────────────────────────
  const state = {
    view: "worlds",     // "worlds" | "stage" | "passport"
    worldNum: 2,
    filter: "all",
    tab: "learn",       // "learn" | "sing" | "practice"
    learnSub: "table",  // "table" | "staircase"
    pracSub: "train",   // "train" | "memory" | "build" | "boss"
    lang: "en",         // "en" | "hi"
    speed: "normal",    // "slow" | "normal"
    beat: "sunny",      // "sunny" | "jungle" | "train"
    reducedMotion: false,

    // Learn table auto-play
    autoTableTimer: null,
    autoTableRunning: false,

    // Staircase
    stairStep: 1,
    stairAutoTimer: null,

    // Sing Along
    singState: "stopped", // "stopped" | "playing" | "paused"
    singIndex: 1,
    singRepeat: false,
    singTimer: null,

    // Train
    trainIndex: 1,
    trainAnswers: {},
    trainDone: false,

    // Memory Magic
    memStage: 1,
    memHidden: new Set(),
    memSolved: new Set(),
    memActiveBlank: null,
    memQuizQueue: [],
    memQuizPos: 0,
    memQuizScore: 0,

    // Build Your Table
    buildFilled: new Set(),
    buildPickedVal: null,
    buildTiles: [],

    // Boss Challenge
    bossQueue: [],
    bossIndex: 0,
    bossEnergy: 0,
    bossDone: false,
  };

  // ── Helpers ───────────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeChoices(n, m, count = 4) {
    const correct = n * m;
    const set = new Set([correct]);
    const offsets = shuffle([-n, n, -1, 1, -2, 2, -n * 2, n * 2, -3, 3]);
    for (const off of offsets) {
      if (set.size >= count) break;
      const cand = correct + off;
      if (cand > 0 && cand !== correct) set.add(cand);
    }
    let bump = 1;
    while (set.size < count) {
      set.add(correct + bump++);
    }
    return shuffle(Array.from(set));
  }

  function buildWeightedMultipliers(n, length = 10) {
    // Repeat difficult equations more frequently using local accuracy stats
    const pool = [];
    for (let m = 1; m <= 10; m++) {
      const stat = save.facts[`${n}x${m}`];
      const weight = stat ? Math.max(1, 1 + (stat.miss * 2) - Math.min(stat.ok, 1)) : 1;
      for (let w = 0; w < Math.min(weight, 4); w++) pool.push(m);
    }
    const base = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    if (length === 10 && !Object.keys(save.facts).some((k) => k.startsWith(`${n}x`) && save.facts[k].miss > 0)) {
      return base;
    }
    const out = [];
    for (let i = 0; i < length; i++) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      out.push(pick);
    }
    return out;
  }

  let toastTimer = null;
  function showToast(text) {
    const el = $("twToast");
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function buddySay(kind, ctx, speakIt = true) {
    const w = getWorld(state.worldNum);
    const fullCtx = Object.assign({ n: w.num, world: w.name, buddy: w.buddy }, ctx || {});
    const msg = getBuddyMessage(state.lang, kind, fullCtx);
    const msgEl = $("twBuddyMsg");
    if (msgEl) msgEl.textContent = msg;
    if (speakIt) audio.speak(msg, { lang: state.lang });
  }

  function stopAllTimers() {
    clearTimeout(state.autoTableTimer);
    state.autoTableRunning = false;
    const autoBtn = $("twAutoPlayTableBtn");
    if (autoBtn) autoBtn.innerHTML = '<span aria-hidden="true">▶️</span> Read All';

    clearInterval(state.stairAutoTimer);
    state.stairAutoTimer = null;
    const stairAutoBtn = $("twStairAutoBtn");
    if (stairAutoBtn) stairAutoBtn.textContent = "▶️ Auto Climb";

    stopSingAlong();
  }

  function applyWorldTheme(w) {
    const root = document.documentElement.style;
    root.setProperty("--tw-c1", w.c1);
    root.setProperty("--tw-c2", w.c2);
    root.setProperty("--tw-bg1", w.bg1);
    root.setProperty("--tw-bg2", w.bg2);
    root.setProperty("--tw-badge", w.badge);
  }

  function updateTopStars() {
    const el = $("twTotalStars");
    if (el) el.textContent = String(getTotalStars());
  }

  function updateMuteUI() {
    const btn = $("twMuteBtn");
    const icon = $("twMuteIcon");
    const label = $("twMuteLabel");
    if (btn) btn.setAttribute("aria-pressed", audio.muted ? "true" : "false");
    if (icon) icon.textContent = audio.muted ? "🔇" : "🔊";
    if (label) label.textContent = audio.muted ? "Muted" : "Sound";
  }

  function updateMotionUI() {
    const app = $("twApp");
    const btn = $("twMotionBtn");
    const lbl = $("twMotionLabel");
    if (app) app.classList.toggle("tw-reduced-motion", state.reducedMotion);
    if (btn) btn.setAttribute("aria-pressed", state.reducedMotion ? "true" : "false");
    if (lbl) lbl.textContent = state.reducedMotion ? "Calm" : "Motion";
  }

  function updateLangUI() {
    const lbl = $("twLangLabel");
    if (lbl) lbl.textContent = state.lang === "hi" ? "HI" : "EN";
    document.querySelectorAll("[data-sing-lang]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.singLang === state.lang);
    });
    const note = $("twHindiVoiceNote");
    if (note) note.hidden = !(state.lang === "hi" && !audio.hasHindiVoice);
  }

  // ── Navigation / View Switching ───────────────────────────────
  function showView(viewName) {
    stopAllTimers();
    state.view = viewName;
    $("twViewWorlds").classList.toggle("is-active", viewName === "worlds");
    $("twViewStage").classList.toggle("is-active", viewName === "stage");
    $("twViewPassport").classList.toggle("is-active", viewName === "passport");
    $("twHero").style.display = viewName === "worlds" ? "flex" : "none";

    if (viewName === "worlds") renderWorldsGrid();
    if (viewName === "passport") renderPassport();
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? "auto" : "smooth" });
  }

  function openWorld(num, targetTab = "learn") {
    state.worldNum = Math.max(1, Math.min(20, parseInt(num, 10) || 2));
    const w = getWorld(state.worldNum);
    applyWorldTheme(w);
    showView("stage");

    $("twWorldEmoji").textContent = w.emoji;
    $("twWorldNum").textContent = String(w.num);
    $("twWorldName").textContent = w.name;
    $("twWorldDesc").textContent = w.desc;
    $("twBuddyEmoji").textContent = w.buddyEmoji;
    $("twBuddyName").textContent = w.buddy;
    $("twBossHero").textContent = w.buddyEmoji;
    $("twPatternTip").textContent = w.patternTip;
    renderWorldHeaderMeta();

    // Reset sub-activities for fresh world experience
    state.stairStep = 1;
    state.trainIndex = 1;
    state.trainAnswers = {};
    state.trainDone = false;
    state.memStage = 1;
    state.buildFilled = new Set();
    state.buildPickedVal = null;
    state.bossQueue = [];
    state.bossIndex = 0;
    state.bossEnergy = 0;
    state.bossDone = false;

    switchTab(targetTab);
    buddySay("welcome", {}, false);
  }

  function renderWorldHeaderMeta() {
    const r = getTableRecord(state.worldNum);
    const status = getTableStatus(state.worldNum);
    $("twWorldStars").textContent = renderStarString(r.stars);
    $("twWorldStatusLabel").textContent =
      status === "done" ? "Completed!" : status === "learning" ? "In Progress" : "Ready to Explore";
  }

  function switchTab(tab) {
    stopAllTimers();
    state.tab = tab;
    document.querySelectorAll(".tw-tab-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.tab === tab);
    });
    $("twPanelLearn").classList.toggle("is-active", tab === "learn");
    $("twPanelSing").classList.toggle("is-active", tab === "sing");
    $("twPanelPractice").classList.toggle("is-active", tab === "practice");

    if (tab === "learn") {
      renderTraditionalTable();
      renderStaircase();
    } else if (tab === "sing") {
      renderSingList();
    } else if (tab === "practice") {
      switchPracticeSub(state.pracSub);
    }
  }

  function switchLearnSub(sub) {
    stopAllTimers();
    state.learnSub = sub;
    document.querySelectorAll("[data-learn-sub]").forEach((b) => {
      const active = b.dataset.learnSub === sub;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    $("twLearnTableWrap").classList.toggle("is-active", sub === "table");
    $("twLearnStairWrap").classList.toggle("is-active", sub === "staircase");
    if (sub === "staircase") renderStaircase();
  }

  function switchPracticeSub(sub) {
    stopAllTimers();
    state.pracSub = sub;
    document.querySelectorAll("[data-prac-sub]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.pracSub === sub);
    });
    $("twPracTrainWrap").classList.toggle("is-active", sub === "train");
    $("twPracMemoryWrap").classList.toggle("is-active", sub === "memory");
    $("twPracBuildWrap").classList.toggle("is-active", sub === "build");
    $("twPracBossWrap").classList.toggle("is-active", sub === "boss");

    if (sub === "train") renderTrain();
    if (sub === "memory") startMemoryStage(state.memStage);
    if (sub === "build") renderBuildTable();
    if (sub === "boss") renderBossChallenge();
  }

  // ── 1. 20 Magical Worlds Map ──────────────────────────────────
  function renderWorldsGrid() {
    const grid = $("twWorldsGrid");
    if (!grid) return;
    const filtered = WORLDS.filter((w) => {
      if (state.filter === "starter") return w.num >= 1 && w.num <= 5;
      if (state.filter === "explorer") return w.num >= 6 && w.num <= 12;
      if (state.filter === "champ") return w.num >= 13 && w.num <= 20;
      return true;
    });

    grid.innerHTML = filtered.map((w) => {
      const rec = save.tables[String(w.num)] || { stars: 0 };
      const status = getTableStatus(w.num);
      const statusText = status === "done" ? "Done ✓" : status === "learning" ? "Learning" : "Play";
      const statusCls = status === "done" ? "is-done" : status === "learning" ? "is-learning" : "";
      return `
        <button type="button" class="tw-world-card" data-open-world="${w.num}"
          style="background: linear-gradient(145deg, ${w.bg1} 0%, ${w.bg2} 100%);">
          <div class="tw-wc-top">
            <span class="tw-wc-num" style="background:${w.c1}">×${w.num}</span>
            <span class="tw-wc-emoji" aria-hidden="true">${w.emoji}</span>
          </div>
          <h3 class="tw-wc-name">${w.name}</h3>
          <p class="tw-wc-desc">${w.desc}</p>
          <div class="tw-wc-foot">
            <span aria-label="${rec.stars || 0} out of 3 stars">${renderStarString(rec.stars || 0)}</span>
            <span class="tw-wc-status ${statusCls}">${statusText}</span>
          </div>
        </button>`;
    }).join("");

    grid.querySelectorAll("[data-open-world]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        openWorld(btn.dataset.openWorld, "learn");
      });
    });
  }

  // ── 2. Animated Traditional Table ─────────────────────────────
  function renderTraditionalTable(activeM = 1) {
    const w = getWorld(state.worldNum);
    $("twTableTitle").textContent = `Table of ${w.num}`;
    const list = $("twTraditionalList");
    let html = "";
    for (let m = 1; m <= 10; m++) {
      const ans = w.num * m;
      html += `
        <button type="button" class="tw-eq-row ${m === activeM ? "is-active" : ""}" data-eq-m="${m}">
          <span>${w.num} × ${m} =</span>
          <span class="tw-eq-ans">${ans}</span>
        </button>`;
    }
    list.innerHTML = html;

    list.querySelectorAll("[data-eq-m]").forEach((row) => {
      row.addEventListener("click", () => {
        const m = parseInt(row.dataset.eqM, 10);
        activateEquation(m, true);
      });
    });

    renderVisualGroups(w, activeM);
  }

  function renderVisualGroups(w, m) {
    const ans = w.num * m;
    $("twVisualEqBadge").textContent = `${w.num} × ${m} = ${ans}`;
    const stage = $("twVisualStage");

    // Smart visual grouping: render exact emojis up to 10×10; for larger tables use clean compact clusters
    let html = "";
    for (let g = 1; g <= m; g++) {
      const showExact = w.num <= 10;
      const itemsHtml = showExact
        ? w.item.repeat(w.num)
        : `${w.item} × ${w.num}`;
      html += `
        <div class="tw-group-box" style="animation-delay:${(g - 1) * 45}ms">
          <div class="tw-group-label">Group ${g}</div>
          <div class="tw-group-items">${itemsHtml}</div>
          <div class="tw-group-count-badge">+${w.num}</div>
        </div>`;
    }
    stage.innerHTML = html;
    $("twVisualCaption").textContent = `${m} ${m === 1 ? "group" : "groups"} of ${w.num} ${w.itemName}${w.num === 1 ? "" : "s"} = ${ans}!`;
  }

  function activateEquation(m, speak = true, onDone = null) {
    const w = getWorld(state.worldNum);
    document.querySelectorAll("#twTraditionalList .tw-eq-row").forEach((r) => {
      r.classList.toggle("is-active", parseInt(r.dataset.eqM, 10) === m);
    });
    renderVisualGroups(w, m);
    audio.playPop(m - 1);
    markActivity(w.num, "learned");

    const ans = w.num * m;
    if (speak) {
      const line = getEquationSpeech(w.num, m, state.lang);
      const msgEl = $("twBuddyMsg");
      if (msgEl) msgEl.textContent = getBuddyMessage(state.lang, "tapEq", { n: w.num, m, ans });
      audio.speak(line, { lang: state.lang, onEnd: onDone, fallbackMs: 1300 });
    } else if (onDone) {
      setTimeout(onDone, 900);
    }
  }

  function toggleAutoReadTable() {
    const btn = $("twAutoPlayTableBtn");
    if (state.autoTableRunning) {
      clearTimeout(state.autoTableTimer);
      state.autoTableRunning = false;
      audio.stopSpeech();
      btn.innerHTML = '<span aria-hidden="true">▶️</span> Read All';
      return;
    }
    state.autoTableRunning = true;
    btn.innerHTML = '<span aria-hidden="true">⏹</span> Stop';
    let m = 1;
    const step = () => {
      if (!state.autoTableRunning || m > 10) {
        state.autoTableRunning = false;
        btn.innerHTML = '<span aria-hidden="true">▶️</span> Read All';
        return;
      }
      activateEquation(m, true, () => {
        if (!state.autoTableRunning) return;
        m += 1;
        state.autoTableTimer = setTimeout(step, 350);
      });
    };
    step();
  }

  // ── 3. Table Staircase ────────────────────────────────────────
  function renderStaircase() {
    const w = getWorld(state.worldNum);
    $("twStairStepNum").textContent = String(w.num);
    const seq = Array.from({ length: 10 }, (_, i) => w.num * (i + 1));
    $("twStairPatternText").textContent = seq.join(" → ");

    $("twStairPatternChips").innerHTML = seq.map((val, i) => {
      const idx = i + 1;
      const cls = idx === state.stairStep ? "is-current" : idx < state.stairStep ? "is-done" : "";
      return `<span class="tw-pat-chip ${cls}">${val}</span>${idx < 10 ? '<span aria-hidden="true">→</span>' : ""}`;
    }).join("");

    const stage = $("twStaircaseStage");
    stage.innerHTML = seq.map((val, i) => {
      const idx = i + 1;
      const h = 44 + idx * 18;
      const visited = idx <= state.stairStep;
      const current = idx === state.stairStep;
      return `
        <div class="tw-stair-col">
          <div class="tw-stair-walker" aria-hidden="true">${current ? w.buddyEmoji : ""}</div>
          ${idx > 1 ? `<span class="tw-stair-plus">+${w.num}</span>` : ""}
          <button type="button" class="tw-stair-block ${visited ? "is-visited" : ""} ${current ? "is-current" : ""}"
            style="height:${h}px" data-stair-idx="${idx}" aria-label="Step ${idx}: ${val}">
            <span class="tw-stair-val">${val}</span>
            <span class="tw-stair-mul">×${idx}</span>
          </button>
        </div>`;
    }).join("");

    stage.querySelectorAll("[data-stair-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        climbToStep(parseInt(btn.dataset.stairIdx, 10));
      });
    });
  }

  function climbToStep(stepIdx) {
    const w = getWorld(state.worldNum);
    state.stairStep = Math.max(1, Math.min(10, stepIdx));
    renderStaircase();
    audio.playStep(state.stairStep);
    const val = w.num * state.stairStep;
    const msg = getBuddyMessage(state.lang, "step", { n: w.num, ans: val });
    $("twBuddyMsg").textContent = msg;
    audio.speak(String(val), { lang: state.lang });
    markActivity(w.num, "learned");
  }

  function toggleAutoClimb() {
    const btn = $("twStairAutoBtn");
    if (state.stairAutoTimer) {
      clearInterval(state.stairAutoTimer);
      state.stairAutoTimer = null;
      btn.textContent = "▶️ Auto Climb";
      return;
    }
    btn.textContent = "⏹ Stop Climb";
    if (state.stairStep >= 10) state.stairStep = 0;
    const tick = () => {
      if (state.stairStep >= 10) {
        clearInterval(state.stairAutoTimer);
        state.stairAutoTimer = null;
        btn.textContent = "▶️ Auto Climb";
        showToast("Climbed all 10 steps!");
        return;
      }
      climbToStep(state.stairStep + 1);
    };
    tick();
    state.stairAutoTimer = setInterval(tick, 1150);
  }

  // ── 4. Sing Along Tables (English + Hindi + Rhythmic Beat) ────
  function renderSingList() {
    const w = getWorld(state.worldNum);
    const list = $("twSingList");
    let html = "";
    for (let m = 1; m <= 10; m++) {
      const ans = w.num * m;
      const phrase = state.lang === "hi"
        ? getEquationDisplayHi(w.num, m)
        : getEquationSpeech(w.num, m, "en");
      html += `
        <button type="button" class="tw-sing-row ${state.singState === "playing" && state.singIndex === m ? "is-singing" : ""}"
          data-sing-m="${m}">
          <span class="tw-sing-eq">${w.num} × ${m} = ${ans}</span>
          <span class="tw-sing-words">${phrase}</span>
        </button>`;
    }
    list.innerHTML = html;

    list.querySelectorAll("[data-sing-m]").forEach((row) => {
      row.addEventListener("click", () => {
        const m = parseInt(row.dataset.singM, 10);
        highlightSingRow(m);
        audio.speak(getEquationSpeech(w.num, m, state.lang), { lang: state.lang });
        audio.playPop(m - 1);
      });
    });
  }

  function highlightSingRow(m) {
    document.querySelectorAll("#twSingList .tw-sing-row").forEach((r) => {
      r.classList.toggle("is-singing", parseInt(r.dataset.singM, 10) === m);
    });
  }

  function pulseBeatDot(beatIdx) {
    document.querySelectorAll("#twBeatViz .tw-beat-dot").forEach((d, i) => {
      d.classList.toggle("is-pulse", i === beatIdx);
    });
  }

  function updateSingButtons() {
    const playLbl = $("twSingPlayLabel");
    const playIcon = $("twSingPlayIcon");
    const pauseBtn = $("twSingPauseBtn");
    if (state.singState === "playing") {
      playLbl.textContent = "Playing...";
      playIcon.textContent = "🎶";
      pauseBtn.disabled = false;
      pauseBtn.textContent = "⏸ Pause";
    } else if (state.singState === "paused") {
      playLbl.textContent = "Resume Sing Along";
      playIcon.textContent = "▶️";
      pauseBtn.disabled = true;
    } else {
      playLbl.textContent = "Play Sing Along";
      playIcon.textContent = "▶️";
      pauseBtn.disabled = true;
    }
  }

  function startSingAlong() {
    const w = getWorld(state.worldNum);
    if (state.singState === "stopped") {
      state.singIndex = 1;
      buddySay("singStart", {}, false);
    }
    state.singState = "playing";
    updateSingButtons();
    audio.setLang(state.lang);
    audio.setRateMode(state.speed);
    audio.setBeatStyle(state.beat);
    audio.startBeat(pulseBeatDot);
    markActivity(w.num, "sung");
    singCurrentLine();
  }

  function singCurrentLine() {
    if (state.singState !== "playing") return;
    const w = getWorld(state.worldNum);
    if (state.singIndex > 10) {
      if (state.singRepeat) {
        state.singIndex = 1;
      } else {
        stopSingAlong();
        audio.playFanfare();
        showToast(`Awesome singing! Table of ${w.num} done!`);
        return;
      }
    }
    const m = state.singIndex;
    highlightSingRow(m);
    const phrase = getEquationSpeech(w.num, m, state.lang);
    const waitMs = state.speed === "slow" ? 2100 : 1450;

    let advanced = false;
    const next = () => {
      if (advanced || state.singState !== "playing") return;
      advanced = true;
      state.singIndex += 1;
      state.singTimer = setTimeout(singCurrentLine, state.speed === "slow" ? 420 : 260);
    };

    audio.speak(phrase, { lang: state.lang, onEnd: next, fallbackMs: waitMs });
  }

  function pauseSingAlong() {
    if (state.singState !== "playing") return;
    state.singState = "paused";
    clearTimeout(state.singTimer);
    audio.stopBeat();
    audio.stopSpeech();
    updateSingButtons();
  }

  function stopSingAlong() {
    state.singState = "stopped";
    state.singIndex = 1;
    clearTimeout(state.singTimer);
    audio.stopBeat();
    audio.stopSpeech();
    highlightSingRow(-1);
    pulseBeatDot(-1);
    updateSingButtons();
  }

  // ── 5. Magical Table Train ────────────────────────────────────
  function renderTrain(chug = false) {
    const w = getWorld(state.worldNum);
    const track = $("twTrainTrack");
    const prompt = $("twTrainPrompt");

    let html = `
      <div class="tw-engine">
        <span class="tw-engine-emoji" aria-hidden="true">${w.emoji}</span>
        <span class="tw-engine-label">×${w.num} Express</span>
      </div>`;

    for (let m = 1; m <= 10; m++) {
      const ans = w.num * m;
      const isFilled = m < state.trainIndex;
      const isCurrent = m === state.trainIndex && !state.trainDone;
      const cls = isFilled ? "is-filled" : isCurrent ? "is-missing" : "is-future";
      html += `
        <div class="tw-carriage ${cls}">
          <span class="tw-carriage-mul">×${m}</span>
          <span class="tw-carriage-val">${isFilled ? ans : isCurrent ? "?" : "—"}</span>
        </div>`;
    }
    track.innerHTML = html;
    if (chug) {
      track.classList.remove("is-chug");
      void track.offsetWidth;
      track.classList.add("is-chug");
    }

    if (state.trainDone) {
      prompt.innerHTML = `
        <div class="tw-win-box">
          <div class="tw-win-emoji" aria-hidden="true">🚂🎉</div>
          <h4 class="tw-win-title">All 10 Carriages Connected!</h4>
          <p>The ${w.name} Express finished the Table of ${w.num}!</p>
          <button type="button" class="tw-pill-btn tw-btn-gold" id="twTrainAgainBtn">Ride Again</button>
        </div>`;
      $("twTrainAgainBtn").addEventListener("click", () => {
        state.trainIndex = 1;
        state.trainDone = false;
        renderTrain();
      });
      return;
    }

    const m = state.trainIndex;
    const correct = w.num * m;
    const choices = makeChoices(w.num, m, 4);
    prompt.innerHTML = `
      <p class="tw-big-q">Carriage ×${m}: ${w.num} × ${m} = ?</p>
      <div class="tw-choices">
        ${choices.map((c) => `<button type="button" class="tw-choice-btn" data-train-choice="${c}">${c}</button>`).join("")}
      </div>`;

    prompt.querySelectorAll("[data-train-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = parseInt(btn.dataset.trainChoice, 10);
        if (picked === correct) {
          btn.classList.add("is-correct");
          recordFact(w.num, m, true);
          audio.playTrainWhistle();
          buddySay("correct", { ans: correct }, false);
          if (state.trainIndex >= 10) {
            state.trainDone = true;
            markActivity(w.num, "train");
            audio.playFanfare();
            setTimeout(() => renderTrain(true), 420);
          } else {
            state.trainIndex += 1;
            setTimeout(() => renderTrain(true), 420);
          }
        } else {
          btn.classList.add("is-wrong");
          recordFact(w.num, m, false);
          audio.playWrong();
          buddySay("wrong", {}, false);
        }
      });
    });
  }

  // ── 6. Memory Magic (5 Stages + Local Adaptive Learning) ──────
  function startMemoryStage(stageNum) {
    state.memStage = stageNum;
    state.memSolved = new Set();
    state.memActiveBlank = null;

    document.querySelectorAll("[data-mem-stage]").forEach((b) => {
      b.classList.toggle("is-active", parseInt(b.dataset.memStage, 10) === stageNum);
    });

    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    if (stageNum === 1) state.memHidden = new Set();
    if (stageNum === 2) state.memHidden = new Set(shuffle(all).slice(0, 3));
    if (stageNum === 3) state.memHidden = new Set(shuffle(all).slice(0, 5));
    if (stageNum === 4) state.memHidden = new Set(all);
    if (stageNum === 5) {
      state.memQuizQueue = buildWeightedMultipliers(state.worldNum, 10);
      state.memQuizPos = 0;
      state.memQuizScore = 0;
    }
    renderMemoryBody();
  }

  function renderMemoryBody() {
    const w = getWorld(state.worldNum);
    const body = $("twMemoryBody");

    if (state.memStage === 5) {
      if (state.memQuizPos >= state.memQuizQueue.length) {
        markActivity(w.num, "memory");
        audio.playFanfare();
        body.innerHTML = `
          <div class="tw-win-box">
            <div class="tw-win-emoji" aria-hidden="true">🧠⭐</div>
            <h4 class="tw-win-title">Memory Quiz Complete!</h4>
            <p>You got <strong>${state.memQuizScore} / ${state.memQuizQueue.length}</strong> right on Table of ${w.num}!</p>
            <button type="button" class="tw-pill-btn tw-btn-gold" id="twMemQuizAgainBtn">Play Random Quiz Again</button>
          </div>`;
        $("twMemQuizAgainBtn").addEventListener("click", () => startMemoryStage(5));
        return;
      }
      const m = state.memQuizQueue[state.memQuizPos];
      const correct = w.num * m;
      const choices = makeChoices(w.num, m, 4);
      body.innerHTML = `
        <p class="tw-helper-text" style="text-align:center">Question ${state.memQuizPos + 1} of ${state.memQuizQueue.length} (tricky facts repeat more often!)</p>
        <p class="tw-big-q" style="text-align:center">${w.num} × ${m} = ?</p>
        <div class="tw-choices">
          ${choices.map((c) => `<button type="button" class="tw-choice-btn" data-mem-q="${c}">${c}</button>`).join("")}
        </div>`;
      body.querySelectorAll("[data-mem-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = parseInt(btn.dataset.memQ, 10);
          if (picked === correct) {
            btn.classList.add("is-correct");
            state.memQuizScore += 1;
            recordFact(w.num, m, true);
            audio.playCorrect();
            buddySay("correct", { ans: correct }, false);
            state.memQuizPos += 1;
            setTimeout(renderMemoryBody, 450);
          } else {
            btn.classList.add("is-wrong");
            recordFact(w.num, m, false);
            audio.playWrong();
            buddySay("wrong", {}, false);
          }
        });
      });
      return;
    }

    // Stages 1..4
    const remaining = Array.from(state.memHidden).filter((m) => !state.memSolved.has(m));
    if (state.memStage > 1 && remaining.length === 0) {
      markActivity(w.num, "memory");
      audio.playFanfare();
      body.innerHTML = `
        <div class="tw-win-box">
          <div class="tw-win-emoji" aria-hidden="true">🌟</div>
          <h4 class="tw-win-title">Stage ${state.memStage} Mastered!</h4>
          <p>Ready for the next hiding stage?</p>
          <button type="button" class="tw-pill-btn tw-btn-gold" id="twMemNextBtn">Go to Stage ${state.memStage + 1}</button>
        </div>`;
      $("twMemNextBtn").addEventListener("click", () => startMemoryStage(state.memStage + 1));
      return;
    }

    if (state.memStage > 1 && (state.memActiveBlank === null || state.memSolved.has(state.memActiveBlank))) {
      state.memActiveBlank = remaining[0];
    }

    let gridHtml = '<div class="tw-mem-grid">';
    for (let m = 1; m <= 10; m++) {
      const ans = w.num * m;
      const isHidden = state.memHidden.has(m) && !state.memSolved.has(m);
      const isSolved = state.memSolved.has(m);
      if (isHidden) {
        const isSel = state.memActiveBlank === m;
        gridHtml += `
          <div class="tw-mem-row is-hidden">
            <span>${w.num} × ${m} =</span>
            <button type="button" class="tw-blank-btn ${isSel ? "is-selected" : ""}" data-mem-blank="${m}">?</button>
          </div>`;
      } else {
        gridHtml += `
          <div class="tw-mem-row ${isSolved ? "is-solved" : ""}">
            <span>${w.num} × ${m} =</span>
            <span>${ans}</span>
          </div>`;
      }
    }
    gridHtml += "</div>";

    let promptHtml = "";
    if (state.memStage === 1) {
      promptHtml = `<p class="tw-helper-text" style="text-align:center">Study every answer carefully, then tap <strong>Stage 2: Hide 3</strong>!</p>
        <div class="tw-btn-row tw-center"><button type="button" class="tw-pill-btn tw-btn-gold" id="twMemGo2">Ready for Stage 2 →</button></div>`;
    } else {
      const m = state.memActiveBlank;
      const choices = makeChoices(w.num, m, 4);
      promptHtml = `
        <p class="tw-big-q" style="text-align:center">${w.num} × ${m} = ?</p>
        <div class="tw-choices">
          ${choices.map((c) => `<button type="button" class="tw-choice-btn" data-mem-pick="${c}">${c}</button>`).join("")}
        </div>`;
    }

    body.innerHTML = gridHtml + promptHtml;

    if (state.memStage === 1) {
      $("twMemGo2").addEventListener("click", () => startMemoryStage(2));
      return;
    }

    body.querySelectorAll("[data-mem-blank]").forEach((b) => {
      b.addEventListener("click", () => {
        state.memActiveBlank = parseInt(b.dataset.memBlank, 10);
        renderMemoryBody();
      });
    });

    body.querySelectorAll("[data-mem-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = state.memActiveBlank;
        const correct = w.num * m;
        const picked = parseInt(btn.dataset.memPick, 10);
        if (picked === correct) {
          state.memSolved.add(m);
          recordFact(w.num, m, true);
          audio.playCorrect();
          buddySay("correct", { ans: correct }, false);
          renderMemoryBody();
        } else {
          btn.classList.add("is-wrong");
          recordFact(w.num, m, false);
          audio.playWrong();
          buddySay("wrong", {}, false);
        }
      });
    });
  }

  // ── 7. Build Your Table (Drag OR Tap → Achievement Poster) ────
  function renderBuildTable(reshuffle = false) {
    const w = getWorld(state.worldNum);
    if (reshuffle || !state.buildTiles.length) {
      state.buildFilled = new Set();
      state.buildPickedVal = null;
      state.buildTiles = shuffle(Array.from({ length: 10 }, (_, i) => w.num * (i + 1)));
    }

    const done = state.buildFilled.size >= 10;
    $("twBuildArea").hidden = done;
    $("twPosterWrap").hidden = !done;

    if (done) {
      renderPoster(w);
      return;
    }

    const slotsEl = $("twBuildSlots");
    let slotsHtml = "";
    for (let m = 1; m <= 10; m++) {
      const ans = w.num * m;
      const filled = state.buildFilled.has(m);
      slotsHtml += `
        <div class="tw-slot-row ${filled ? "is-filled" : ""}">
          <span>${w.num} × ${m} =</span>
          <button type="button" class="tw-drop-zone" data-slot-m="${m}" aria-label="Drop or tap answer for ${w.num} times ${m}">
            ${filled ? ans : "?"}
          </button>
        </div>`;
    }
    slotsEl.innerHTML = slotsHtml;

    const trayEl = $("twBuildTray");
    trayEl.innerHTML = state.buildTiles.map((val) => {
      const mMatch = val / w.num;
      const used = state.buildFilled.has(mMatch);
      const picked = state.buildPickedVal === val;
      return `<button type="button" class="tw-tile ${used ? "is-used" : ""} ${picked ? "is-picked" : ""}"
        draggable="${used ? "false" : "true"}" data-tile-val="${val}">${val}</button>`;
    }).join("");

    // Tap & Drag support
    trayEl.querySelectorAll("[data-tile-val]").forEach((tile) => {
      const val = parseInt(tile.dataset.tileVal, 10);
      tile.addEventListener("click", () => {
        audio.playTap();
        state.buildPickedVal = state.buildPickedVal === val ? null : val;
        renderBuildTable(false);
      });
      tile.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", String(val));
        state.buildPickedVal = val;
      });
    });

    const tryPlace = (m, val) => {
      const wNow = getWorld(state.worldNum);
      if (state.buildFilled.has(m)) return;
      if (val === wNow.num * m) {
        state.buildFilled.add(m);
        state.buildPickedVal = null;
        recordFact(wNow.num, m, true);
        audio.playCorrect();
        if (state.buildFilled.size >= 10) {
          markActivity(wNow.num, "built");
          audio.playFanfare();
          buddySay("posterWin", {}, false);
        }
        renderBuildTable(false);
      } else {
        recordFact(wNow.num, m, false);
        audio.playWrong();
        showToast(`Oops! ${wNow.num} × ${m} isn't ${val}. Try again!`);
      }
    };

    slotsEl.querySelectorAll("[data-slot-m]").forEach((slot) => {
      const m = parseInt(slot.dataset.slotM, 10);
      slot.addEventListener("click", () => {
        if (state.buildPickedVal === null) {
          showToast("First tap a number tile below!");
          return;
        }
        tryPlace(m, state.buildPickedVal);
      });
      slot.addEventListener("dragover", (e) => {
        e.preventDefault();
        slot.classList.add("is-dragover");
      });
      slot.addEventListener("dragleave", () => slot.classList.remove("is-dragover"));
      slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.classList.remove("is-dragover");
        const val = parseInt(e.dataTransfer.getData("text/plain"), 10);
        if (!Number.isNaN(val)) tryPlace(m, val);
      });
    });
  }

  function renderPoster(w) {
    $("twPosterEmoji").textContent = w.emoji;
    $("twPosterTitle").textContent = `I Built the Table of ${w.num}!`;
    $("twPosterWorld").textContent = `${w.name} Champion • ${w.buddy}`;
    $("twPosterGrid").innerHTML = Array.from({ length: 10 }, (_, i) => {
      const m = i + 1;
      return `<div class="tw-poster-item">${w.num} × ${m} = ${w.num * m}</div>`;
    }).join("");
    $("twPosterDate").textContent = `KiddoPlay.in • Table World • Earned ${new Date().toLocaleDateString()}`;
  }

  // ── 8. Table Boss Challenge (Friendly Treasure Chest!) ────────
  function renderBossChallenge(fresh = false) {
    const w = getWorld(state.worldNum);
    if (fresh || !state.bossQueue.length) {
      state.bossQueue = buildWeightedMultipliers(w.num, 10);
      state.bossIndex = 0;
      state.bossEnergy = 0;
      state.bossDone = false;
    }

    const pct = Math.round((state.bossEnergy / 10) * 100);
    $("twBossEnergyText").textContent = `${state.bossEnergy} / 10`;
    $("twBossEnergyFill").style.width = `${pct}%`;
    $("twBossProgressBar").setAttribute("aria-valuenow", String(state.bossEnergy));
    const chest = $("twBossChest");
    chest.textContent = state.bossDone ? "💎" : "🎁";
    chest.classList.toggle("is-open", state.bossDone);

    const body = $("twBossBody");
    if (state.bossDone) {
      body.innerHTML = `
        <div class="tw-win-box">
          <div class="tw-win-emoji" aria-hidden="true">👑💎🎉</div>
          <h4 class="tw-win-title">Treasure Chest Unlocked!</h4>
          <p>Amazing work! You completed <strong>${w.name}</strong> (Table of ${w.num}) and earned 3 shiny stars!</p>
          <div class="tw-btn-row tw-center">
            <button type="button" class="tw-pill-btn tw-btn-gold" id="twBossNextWorldBtn">Explore Next World →</button>
            <button type="button" class="tw-pill-btn tw-btn-white" id="twBossReplayBtn">Play Challenge Again</button>
          </div>
        </div>`;
      $("twBossReplayBtn").addEventListener("click", () => renderBossChallenge(true));
      $("twBossNextWorldBtn").addEventListener("click", () => {
        const nextNum = state.worldNum >= 20 ? 1 : state.worldNum + 1;
        openWorld(nextNum, "learn");
      });
      return;
    }

    const m = state.bossQueue[state.bossIndex];
    const correct = w.num * m;
    const choices = makeChoices(w.num, m, 4);
    body.innerHTML = `
      <p class="tw-helper-text">Question ${state.bossIndex + 1} of 10 • Take your time, no timer!</p>
      <p class="tw-big-q">${w.num} × ${m} = ?</p>
      <div class="tw-choices">
        ${choices.map((c) => `<button type="button" class="tw-choice-btn" data-boss-pick="${c}">${c}</button>`).join("")}
      </div>`;

    body.querySelectorAll("[data-boss-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = parseInt(btn.dataset.bossPick, 10);
        if (picked === correct) {
          btn.classList.add("is-correct");
          state.bossEnergy += 1;
          state.bossIndex += 1;
          recordFact(w.num, m, true);
          audio.playCorrect();
          if (state.bossEnergy >= 10) {
            state.bossDone = true;
            markActivity(w.num, "boss");
            audio.playFanfare();
            buddySay("bossWin", {}, false);
          } else {
            buddySay("correct", { ans: correct }, false);
          }
          setTimeout(() => renderBossChallenge(false), 420);
        } else {
          btn.classList.add("is-wrong");
          recordFact(w.num, m, false);
          audio.playWrong();
          buddySay("wrong", {}, false);
        }
      });
    });
  }

  // ── 9. Learning Passport ──────────────────────────────────────
  function renderPassport() {
    const doneCount = WORLDS.filter((w) => getTableStatus(w.num) === "done").length;
    const learningCount = WORLDS.filter((w) => getTableStatus(w.num) === "learning").length;
    const totalAttempts = save.totalOk + save.totalMiss;
    const acc = totalAttempts > 0 ? `${Math.round((save.totalOk / totalAttempts) * 100)}%` : "—";

    $("twPassStars").textContent = String(getTotalStars());
    $("twPassDone").textContent = `${doneCount} / 20`;
    $("twPassLearning").textContent = String(learningCount);
    $("twPassAccuracy").textContent = acc;

    // Weak facts (missed >= 1)
    const weakEntries = Object.entries(save.facts)
      .filter(([, f]) => f.miss > 0)
      .sort((a, b) => b[1].miss - a[1].miss)
      .slice(0, 12);

    const weakEl = $("twWeakList");
    if (!weakEntries.length) {
      weakEl.innerHTML = `<p class="tw-helper-text" style="margin:0">No tricky questions yet! Play any table game to see personalized practice tips here.</p>`;
    } else {
      weakEl.innerHTML = weakEntries.map(([key, f]) => {
        const [n, m] = key.split("x");
        return `<button type="button" class="tw-weak-chip" data-weak-n="${n}">${n} × ${m} = ${Number(n) * Number(m)} (${f.miss} ${f.miss === 1 ? "retry" : "retries"})</button>`;
      }).join("");
      weakEl.querySelectorAll("[data-weak-n]").forEach((btn) => {
        btn.addEventListener("click", () => openWorld(btn.dataset.weakN, "practice"));
      });
    }

    const pGrid = $("twPassportGrid");
    pGrid.innerHTML = WORLDS.map((w) => {
      const status = getTableStatus(w.num);
      const stars = (save.tables[String(w.num)] || {}).stars || 0;
      const cls = status === "done" ? "is-done" : status === "learning" ? "is-learning" : "";
      return `
        <button type="button" class="tw-stamp ${cls}" data-stamp-n="${w.num}">
          <span class="tw-stamp-emoji" aria-hidden="true">${w.emoji}</span>
          <span class="tw-stamp-num">Table of ${w.num}</span>
          <span class="tw-stamp-name">${w.name}</span>
          <span class="tw-stamp-stars">${renderStarString(stars)}</span>
        </button>`;
    }).join("");

    pGrid.querySelectorAll("[data-stamp-n]").forEach((btn) => {
      btn.addEventListener("click", () => openWorld(btn.dataset.stampN, "learn"));
    });
  }

  // ── Event Wiring & Initialization ─────────────────────────────
  function init() {
    try {
      state.reducedMotion = localStorage.getItem(MOTION_KEY) === "true";
    } catch (e) {}

    updateTopStars();
    updateMuteUI();
    updateMotionUI();
    updateLangUI();

    // Header actions
    $("twMuteBtn").addEventListener("click", () => {
      audio.toggleMute();
      updateMuteUI();
      if (!audio.muted) audio.playTap();
    });

    $("twMotionBtn").addEventListener("click", () => {
      state.reducedMotion = !state.reducedMotion;
      try { localStorage.setItem(MOTION_KEY, String(state.reducedMotion)); } catch (e) {}
      updateMotionUI();
    });

    $("twPassportTopBtn").addEventListener("click", () => {
      audio.playTap();
      showView("passport");
    });

    $("twPassportBackBtn").addEventListener("click", () => showView("worlds"));
    $("twBackToWorldsBtn").addEventListener("click", () => showView("worlds"));

    $("twResetProgressBtn").addEventListener("click", () => {
      if (!window.confirm("Reset all Table World stars, stamps, and practice history on this device?")) return;
      save = defaultSave();
      persistSave();
      renderPassport();
      showToast("Progress reset on this device.");
    });

    // Hero quick-mode buttons
    document.querySelectorAll("[data-quick-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        openWorld(state.worldNum, btn.dataset.quickMode);
      });
    });

    // Filter pills
    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderWorldsGrid();
      });
    });

    // Prev / Next world switcher
    $("twPrevWorldBtn").addEventListener("click", () => {
      const prev = state.worldNum <= 1 ? 20 : state.worldNum - 1;
      openWorld(prev, state.tab);
    });
    $("twNextWorldBtn").addEventListener("click", () => {
      const next = state.worldNum >= 20 ? 1 : state.worldNum + 1;
      openWorld(next, state.tab);
    });

    // Buddy interactions
    const giveTip = () => {
      const w = getWorld(state.worldNum);
      $("twBuddyMsg").textContent = w.patternTip;
      audio.playTap();
      audio.speak(w.patternTip, { lang: "en" });
    };
    $("twBuddyAvatarBtn").addEventListener("click", giveTip);
    $("twBuddyTipBtn").addEventListener("click", giveTip);
    $("twLangToggleBtn").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "hi" : "en";
      audio.setLang(state.lang);
      updateLangUI();
      if (state.tab === "sing") renderSingList();
      buddySay("welcome", {}, false);
    });

    // Primary tabs
    document.querySelectorAll(".tw-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        switchTab(btn.dataset.tab);
      });
    });

    // Learn sub-tabs
    document.querySelectorAll("[data-learn-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        switchLearnSub(btn.dataset.learnSub);
      });
    });

    $("twAutoPlayTableBtn").addEventListener("click", toggleAutoReadTable);
    $("twStairClimbBtn").addEventListener("click", () => climbToStep(state.stairStep >= 10 ? 1 : state.stairStep + 1));
    $("twStairAutoBtn").addEventListener("click", toggleAutoClimb);
    $("twStairResetBtn").addEventListener("click", () => {
      clearInterval(state.stairAutoTimer);
      state.stairAutoTimer = null;
      $("twStairAutoBtn").textContent = "▶️ Auto Climb";
      state.stairStep = 1;
      renderStaircase();
    });

    // Sing Along controls
    document.querySelectorAll("[data-sing-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.singLang;
        audio.setLang(state.lang);
        updateLangUI();
        renderSingList();
      });
    });
    document.querySelectorAll("[data-sing-speed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.speed = btn.dataset.singSpeed;
        audio.setRateMode(state.speed);
        document.querySelectorAll("[data-sing-speed]").forEach((b) => b.classList.toggle("is-active", b === btn));
        if (state.singState === "playing") {
          audio.startBeat(pulseBeatDot);
        }
      });
    });
    document.querySelectorAll("[data-sing-beat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.beat = btn.dataset.singBeat;
        audio.setBeatStyle(state.beat);
        document.querySelectorAll("[data-sing-beat]").forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });
    $("twSingPlayBtn").addEventListener("click", startSingAlong);
    $("twSingPauseBtn").addEventListener("click", pauseSingAlong);
    $("twSingStopBtn").addEventListener("click", stopSingAlong);
    $("twSingRepeatBtn").addEventListener("click", () => {
      state.singRepeat = !state.singRepeat;
      const btn = $("twSingRepeatBtn");
      btn.setAttribute("aria-pressed", state.singRepeat ? "true" : "false");
      btn.textContent = `🔁 Repeat: ${state.singRepeat ? "On" : "Off"}`;
    });

    // Practice sub-tabs
    document.querySelectorAll("[data-prac-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        switchPracticeSub(btn.dataset.pracSub);
      });
    });

    $("twTrainResetBtn").addEventListener("click", () => {
      state.trainIndex = 1;
      state.trainDone = false;
      renderTrain();
    });

    document.querySelectorAll("[data-mem-stage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playTap();
        startMemoryStage(parseInt(btn.dataset.memStage, 10));
      });
    });
    $("twMemRestartBtn").addEventListener("click", () => startMemoryStage(state.memStage));

    $("twBuildResetBtn").addEventListener("click", () => renderBuildTable(true));
    $("twRebuildBtn").addEventListener("click", () => renderBuildTable(true));
    $("twPrintPosterBtn").addEventListener("click", () => window.print());

    $("twBossRestartBtn").addEventListener("click", () => renderBossChallenge(true));

    // Check URL params (?mode=learn|sing|practice&table=3)
    const params = new URLSearchParams(window.location.search);
    const reqTable = parseInt(params.get("table"), 10);
    const reqMode = params.get("mode");
    renderWorldsGrid();
    if (reqTable >= 1 && reqTable <= 20) {
      openWorld(reqTable, ["learn", "sing", "practice"].includes(reqMode) ? reqMode : "learn");
    } else if (["learn", "sing", "practice"].includes(reqMode)) {
      openWorld(2, reqMode);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
