/**
 * Little Learners (Ages 2–5) – Interactive Early Learning Controller
 * Zero timers, zero stressful scoring, zero tracking, zero external links.
 */
(function () {
  "use strict";

  const D = window.LittleLearnersData;
  const A = window.llAudio;

  const STICKER_KEY = "little_learners_stickers_v1";
  const ROUNDS_PER_CELEBRATION = 5;

  const state = {
    screen: "hub", // hub | learn | game
    activeCategory: null,
    activeGame: null,
    ageFilter: "all", // all | 2-3 | 4-5
    abcIndex: 0,
    abcView: "card", // card | wall
    numIndex: 0,
    num20Index: 0,
    countedSet: new Set(),
    fruitFilter: "all", // all | fruit | veggie
    calendarTab: "days", // days | seasons
    activeBodyPart: "head",
    stickers: 0,
    roundProgress: 0,
    roundLocked: false,
    autoAdvanceTimer: null,
    countTimers: [],
    praiseTimer: null,
    matchState: null,
    matchPairs: 3,
    lastTargetId: null,
    gateAnswer: null,
  };

  // DOM refs
  const el = {};

  function qs(id) {
    return document.getElementById(id);
  }

  function loadStickers() {
    try {
      const n = parseInt(localStorage.getItem(STICKER_KEY) || "0", 10);
      state.stickers = Number.isFinite(n) && n >= 0 ? n : 0;
    } catch (e) {
      state.stickers = 0;
    }
  }

  function saveStickers() {
    try {
      localStorage.setItem(STICKER_KEY, String(state.stickers));
    } catch (e) {}
    if (el.stickerCount) el.stickerCount.textContent = String(state.stickers);
  }

  function awardSticker() {
    state.stickers += 1;
    saveStickers();
    if (el.stickerCount && el.stickerCount.parentElement) {
      bounceEl(el.stickerCount.parentElement);
    }
  }

  function bounceEl(node) {
    if (!node) return;
    node.classList.remove("ll-pop");
    void node.offsetWidth;
    node.classList.add("ll-pop");
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickTargetAvoidingLast(pool, getId) {
    const candidates = pool.filter((item) => getId(item) !== state.lastTargetId);
    const chosen = pickRandom(candidates.length ? candidates : pool);
    state.lastTargetId = getId(chosen);
    return chosen;
  }

  function renderArt(item) {
    if (item.svg) return item.svg;
    return item.emoji || "⭐";
  }

  function clearTimers() {
    if (state.autoAdvanceTimer) {
      clearTimeout(state.autoAdvanceTimer);
      state.autoAdvanceTimer = null;
    }
    if (state.countTimers.length) {
      state.countTimers.forEach((t) => clearTimeout(t));
      state.countTimers = [];
    }
  }

  /* ── Confetti Particle Burst ──────────────────────────────────── */
  const confetti = {
    canvas: null,
    ctx: null,
    particles: [],
    rafId: null,
    init() {
      this.canvas = qs("llConfetti");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },
    burst(count = 42) {
      if (!this.ctx || !this.canvas) return;
      const colors = ["#ff6b6b", "#facc15", "#4ade80", "#38bdf8", "#a78bfa", "#f472b6", "#fb923c"];
      const cx = this.canvas.width / 2;
      const cy = Math.min(this.canvas.height * 0.36, 300);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.5,
          size: 7 + Math.random() * 8,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.28,
          life: 1,
          shape: Math.random() > 0.45 ? "rect" : "circle",
        });
      }
      if (!this.rafId) this.tick();
    },
    tick() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles = this.particles.filter((p) => p.life > 0.02);
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.19;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.015;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (this.particles.length) {
        this.rafId = requestAnimationFrame(() => this.tick());
      } else {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.rafId = null;
      }
    },
  };

  /* ── Praise Toast & Gentle Celebration ────────────────────────── */
  function showPraise(customText, customEmoji) {
    const p = customText ? { text: customText, emoji: customEmoji || "🌟" } : pickRandom(D.PRAISES);
    el.praiseEmoji.textContent = p.emoji;
    el.praiseText.textContent = p.text;
    el.praiseToast.hidden = false;
    bounceEl(el.praiseToast);
    if (state.praiseTimer) clearTimeout(state.praiseTimer);
    state.praiseTimer = setTimeout(() => {
      el.praiseToast.hidden = true;
    }, 1500);
    return p;
  }

  function openCelebration(title, sub) {
    A.playCelebrate();
    confetti.burst(80);
    const sticker = pickRandom(D.STICKERS);
    el.celebrateTitle.textContent = title || "Hooray!";
    el.celebrateSub.textContent = sub || "You earned a shiny sticker!";
    el.celebrateSticker.textContent = sticker;
    el.celebrateModal.hidden = false;
    A.speak(`${title || "Hooray!"} ${sub || "You earned a shiny sticker!"}`);
  }

  /* ── Navigation ───────────────────────────────────────────────── */
  function showScreen(name) {
    clearTimers();
    A.stopSpeech();
    state.screen = name;
    el.screenHub.classList.toggle("active", name === "hub");
    el.screenLearn.classList.toggle("active", name === "learn");
    el.screenGame.classList.toggle("active", name === "game");
    el.backBtn.hidden = name === "hub";
    el.siteHomeLink.hidden = name !== "hub";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHub() {
    A.playPop();
    state.activeCategory = null;
    state.activeGame = null;
    state.lastTargetId = null;
    el.celebrateModal.hidden = true;
    showScreen("hub");
  }

  function syncQuickSoundIcon() {
    const on = A.isAnySoundOn();
    el.soundQuickBtn.setAttribute("aria-pressed", on ? "true" : "false");
    el.soundQuickIco.textContent = on ? "🔊" : "🔇";
  }

  function syncParentToggles() {
    el.optVoice.setAttribute("aria-pressed", A.voiceEnabled ? "true" : "false");
    el.optVoice.textContent = A.voiceEnabled ? "On" : "Off";
    el.optSfx.setAttribute("aria-pressed", A.sfxEnabled ? "true" : "false");
    el.optSfx.textContent = A.sfxEnabled ? "On" : "Off";
    el.optRate.value = A.rate < 0.85 ? "0.78" : "0.92";
    syncQuickSoundIcon();
  }

  /* ── Hub Rendering ────────────────────────────────────────────── */
  function matchesAgeFilter(item) {
    if (state.ageFilter === "all") return true;
    return item.age === "2-5" || item.age === state.ageFilter;
  }

  function renderHub() {
    el.categoryGrid.innerHTML = "";
    D.CATEGORIES.filter(matchesAgeFilter).forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-hub-card";
      btn.style.background = cat.bg;
      btn.setAttribute("data-category", cat.id);
      const tagClass = cat.age === "4-5" ? "ll-hub-tag is-45" : "ll-hub-tag";
      btn.innerHTML = `
        <span class="ll-hub-emoji" aria-hidden="true">${cat.emoji}</span>
        <span class="ll-hub-label">${cat.title}</span>
        <span class="${tagClass}">${cat.tag}</span>
      `;
      btn.addEventListener("click", () => {
        A.playPop();
        openCategory(cat.id);
      });
      el.categoryGrid.appendChild(btn);
    });

    el.miniGameGrid.innerHTML = "";
    D.MINI_GAMES.filter(matchesAgeFilter).forEach((game) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-hub-card";
      btn.style.background = game.bg;
      btn.setAttribute("data-game", game.id);
      const tagClass = game.age === "4-5" ? "ll-hub-tag is-45" : "ll-hub-tag";
      btn.innerHTML = `
        <span class="ll-hub-emoji" aria-hidden="true">${game.emoji}</span>
        <span class="ll-hub-label">${game.title}</span>
        <span class="${tagClass}">${game.tag}</span>
      `;
      btn.addEventListener("click", () => {
        A.playPop();
        openMiniGame(game.id);
      });
      el.miniGameGrid.appendChild(btn);
    });
  }

  /* ── Category Dispatcher ──────────────────────────────────────── */
  function openCategory(catId) {
    const meta = D.CATEGORIES.find((c) => c.id === catId);
    if (!meta) return;
    state.activeCategory = catId;
    state.activeGame = null;
    el.learnIcon.textContent = meta.emoji;
    el.learnTitle.textContent = meta.title;
    el.learnActions.innerHTML = "";
    el.learnBody.innerHTML = "";
    showScreen("learn");

    switch (catId) {
      case "abc":
        renderAbc();
        break;
      case "numbers":
        renderNumbers();
        break;
      case "animals":
        renderAnimals();
        break;
      case "fruits":
        renderFruits();
        break;
      case "colours":
        renderColours();
        break;
      case "shapes":
        renderShapes();
        break;
      case "body":
        renderBodyParts();
        break;
      case "vehicles":
        renderVehicles();
        break;
      case "feelings":
        renderFeelings();
        break;
      case "phonics":
        renderPhonics();
        break;
      case "words":
        renderSimpleWords();
        break;
      case "numbers20":
        renderNumbers20();
        break;
      case "opposites":
        renderOpposites();
        break;
      case "calendar":
        renderCalendar();
        break;
    }
  }

  function addLearnAction(label, className, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `ll-pill-btn ${className || ""}`;
    btn.innerHTML = label;
    btn.addEventListener("click", onClick);
    el.learnActions.appendChild(btn);
    return btn;
  }

  /* ── 1. ABC Alphabet Learning ─────────────────────────────────── */
  function renderAbc() {
    el.learnActions.innerHTML = "";
    const toggleBtn = addLearnAction(
      state.abcView === "card" ? "📋 All Letters" : "🃏 Big Card",
      "ll-pill-sky",
      () => {
        A.playPop();
        state.abcView = state.abcView === "card" ? "wall" : "card";
        renderAbc();
      }
    );
    toggleBtn.setAttribute("aria-pressed", state.abcView === "wall" ? "true" : "false");
    addLearnAction("🎮 Play Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_letter");
    });

    if (state.abcView === "wall") {
      renderAbcWall();
      return;
    }

    const item = D.ALPHABET[state.abcIndex];
    const lower = item.letter.toLowerCase();

    el.learnBody.innerHTML = `
      <div class="ll-abc-stage">
        <button type="button" class="ll-nav-arrow" id="abcPrev" aria-label="Previous letter">⬅</button>
        <div class="ll-spotlight-card" id="abcCard" style="background: ${item.bg}">
          <button type="button" class="ll-letter-tile" id="abcLetterBtn" style="background: ${item.color}" aria-label="Hear letter ${item.letter}">
            <span class="ll-letter-big">${item.letter}</span>
            <span class="ll-letter-small">${lower}</span>
          </button>
          <div class="ll-spotlight-right">
            <div class="ll-spotlight-art" id="abcArt">${renderArt(item)}</div>
            <div class="ll-spotlight-word">${item.word}</div>
            <div class="ll-spotlight-phrase">${item.letter} for ${item.word}</div>
            <div class="ll-speak-row">
              <button type="button" class="ll-pill-btn ll-pill-yellow" id="abcSayLetter">🔊 Letter ${item.letter}</button>
              <button type="button" class="ll-pill-btn ll-pill-pink" id="abcSayWord">🔊 ${item.word}</button>
            </div>
          </div>
        </div>
        <button type="button" class="ll-nav-arrow" id="abcNext" aria-label="Next letter">➡</button>
      </div>
      <div class="ll-abc-strip" id="abcStrip"></div>
    `;

    const sayLetter = () => {
      A.playPop();
      bounceEl(qs("abcLetterBtn"));
      A.speak(item.letter);
    };
    const sayWord = () => {
      A.playPop();
      bounceEl(qs("abcArt"));
      A.speak(`${item.letter} for ${item.word}`);
    };

    qs("abcLetterBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      sayLetter();
    });
    qs("abcSayLetter").addEventListener("click", (e) => {
      e.stopPropagation();
      sayLetter();
    });
    qs("abcSayWord").addEventListener("click", (e) => {
      e.stopPropagation();
      sayWord();
    });
    qs("abcCard").addEventListener("click", sayWord);

    qs("abcPrev").addEventListener("click", () => {
      A.playPop();
      state.abcIndex = (state.abcIndex - 1 + D.ALPHABET.length) % D.ALPHABET.length;
      renderAbc();
      const cur = D.ALPHABET[state.abcIndex];
      A.speak(`${cur.letter} for ${cur.word}`);
    });
    qs("abcNext").addEventListener("click", () => {
      A.playPop();
      state.abcIndex = (state.abcIndex + 1) % D.ALPHABET.length;
      renderAbc();
      const cur = D.ALPHABET[state.abcIndex];
      A.speak(`${cur.letter} for ${cur.word}`);
    });

    const strip = qs("abcStrip");
    D.ALPHABET.forEach((entry, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ll-abc-chip" + (idx === state.abcIndex ? " active" : "");
      chip.textContent = entry.letter;
      chip.addEventListener("click", () => {
        A.playPop();
        state.abcIndex = idx;
        renderAbc();
        A.speak(`${entry.letter} for ${entry.word}`);
      });
      strip.appendChild(chip);
    });
  }

  function renderAbcWall() {
    const grid = document.createElement("div");
    grid.className = "ll-item-grid cols-5";
    D.ALPHABET.forEach((entry, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = entry.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${renderArt(entry)}</div>
        <div class="ll-item-name">${entry.letter} ${entry.letter.toLowerCase()}</div>
        <div class="ll-item-sub">${entry.word}</div>
      `;
      card.addEventListener("click", () => {
        state.abcIndex = idx;
        A.playPop();
        bounceEl(card);
        A.speak(`${entry.letter} for ${entry.word}`);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 2. 123 Number Learning ───────────────────────────────────── */
  function renderNumbers() {
    clearTimers();
    el.learnActions.innerHTML = "";
    addLearnAction("🔊 Count Together", "ll-pill-yellow", countAllCurrentNumber);
    addLearnAction("🎮 Count Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("count_objects");
    });

    const item = D.NUMBERS[state.numIndex];
    state.countedSet = new Set();

    el.learnBody.innerHTML = `
      <div class="ll-num-strip" id="numStrip"></div>
      <div class="ll-num-card" style="background: ${item.bg}">
        <button type="button" class="ll-num-badge" id="numBadge" style="background: ${item.color}" aria-label="Hear number ${item.num}">
          <span class="ll-num-digit">${item.num}</span>
          <span class="ll-num-word">${item.word}</span>
        </button>
        <div>
          <div class="ll-count-tray" id="countTray" aria-label="${item.num} ${item.itemName}"></div>
          <div class="ll-speak-row" style="margin-top: 14px;">
            <button type="button" class="ll-pill-btn ll-pill-sky" id="numPrev">⬅ Back</button>
            <button type="button" class="ll-pill-btn ll-pill-yellow" id="numSpeak">🔊 ${item.word} ${item.itemName}!</button>
            <button type="button" class="ll-pill-btn ll-pill-sky" id="numNext">Next ➡</button>
          </div>
        </div>
      </div>
    `;

    const strip = qs("numStrip");
    D.NUMBERS.forEach((n, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ll-num-chip" + (idx === state.numIndex ? " active" : "");
      chip.textContent = String(n.num);
      chip.addEventListener("click", () => {
        A.playPop();
        state.numIndex = idx;
        renderNumbers();
        A.speak(`${n.num}! ${n.word} ${n.itemName}!`);
      });
      strip.appendChild(chip);
    });

    const tray = qs("countTray");
    for (let i = 1; i <= item.num; i++) {
      const obj = document.createElement("button");
      obj.type = "button";
      obj.className = "ll-count-obj";
      obj.setAttribute("data-idx", String(i));
      obj.setAttribute("aria-label", `${item.itemName} ${i}`);
      obj.innerHTML = `<span aria-hidden="true">${item.emoji}</span>`;
      obj.addEventListener("click", () => {
        A.playPop();
        bounceEl(obj);
        if (!state.countedSet.has(i)) {
          state.countedSet.add(i);
          obj.classList.add("counted");
          const tag = document.createElement("span");
          tag.className = "ll-count-num-tag";
          tag.textContent = String(state.countedSet.size);
          obj.appendChild(tag);
          const count = state.countedSet.size;
          A.speak(String(count));
          if (count === item.num) {
            setTimeout(() => {
              A.playSuccess();
              confetti.burst(34);
              const p = showPraise();
              A.speakSequence([`${item.num}! ${item.word} ${item.itemName}!`, p.text]);
            }, 350);
          }
        } else {
          A.speak(String(i));
        }
      });
      tray.appendChild(obj);
    }

    qs("numBadge").addEventListener("click", () => {
      A.playPop();
      bounceEl(qs("numBadge"));
      A.speak(`${item.num}! ${item.word} ${item.itemName}!`);
    });
    qs("numSpeak").addEventListener("click", () => {
      A.playPop();
      A.speak(`${item.num}! ${item.word} ${item.itemName}!`);
    });
    qs("numPrev").addEventListener("click", () => {
      A.playPop();
      state.numIndex = (state.numIndex - 1 + D.NUMBERS.length) % D.NUMBERS.length;
      renderNumbers();
      const cur = D.NUMBERS[state.numIndex];
      A.speak(`${cur.num}`);
    });
    qs("numNext").addEventListener("click", () => {
      A.playPop();
      state.numIndex = (state.numIndex + 1) % D.NUMBERS.length;
      renderNumbers();
      const cur = D.NUMBERS[state.numIndex];
      A.speak(`${cur.num}`);
    });
  }

  function countAllCurrentNumber() {
    clearTimers();
    const item = D.NUMBERS[state.numIndex];
    const objs = Array.from(document.querySelectorAll("#countTray .ll-count-obj"));
    state.countedSet = new Set();
    objs.forEach((o) => {
      o.classList.remove("counted");
      const t = o.querySelector(".ll-count-num-tag");
      if (t) t.remove();
    });

    objs.forEach((o, i) => {
      const timer = setTimeout(() => {
        const n = i + 1;
        state.countedSet.add(n);
        o.classList.add("counted");
        const tag = document.createElement("span");
        tag.className = "ll-count-num-tag";
        tag.textContent = String(n);
        o.appendChild(tag);
        A.playPop();
        bounceEl(o);
        A.speak(String(n));
        if (n === item.num) {
          const doneTimer = setTimeout(() => {
            A.playSuccess();
            showPraise(`${item.num} ${item.itemName}!`, "🎉");
          }, 550);
          state.countTimers.push(doneTimer);
        }
      }, i * 680);
      state.countTimers.push(timer);
    });
  }

  /* ── 3. Animal Learning ───────────────────────────────────────── */
  function renderAnimals() {
    el.learnActions.innerHTML = "";
    addLearnAction("🎮 Guess Animal", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_animal");
    });

    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    D.ANIMALS.forEach((a) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = a.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${a.emoji}</div>
        <div class="ll-item-name">${a.name}</div>
        <div class="ll-item-sub">${a.soundText}</div>
      `;
      card.addEventListener("click", () => {
        bounceEl(card);
        A.playAnimalSound(a.id);
        setTimeout(() => A.speak(`${a.name}! ${a.soundText}`), 420);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 4. Fruits and Vegetables Learning ────────────────────────── */
  function renderFruits() {
    el.learnActions.innerHTML = "";
    addLearnAction("🎮 Choose Fruit", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_fruit");
    });

    const filterRow = document.createElement("div");
    filterRow.className = "ll-filter-row";
    [
      { id: "all", label: "🍎🥦 All" },
      { id: "fruit", label: "🍓 Fruits" },
      { id: "veggie", label: "🥕 Veggies" },
    ].forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ll-pill-btn" + (state.fruitFilter === f.id ? " active" : "");
      b.textContent = f.label;
      b.addEventListener("click", () => {
        A.playPop();
        state.fruitFilter = f.id;
        renderFruits();
      });
      filterRow.appendChild(b);
    });

    const items = D.FRUITS_VEGGIES.filter((x) => state.fruitFilter === "all" || x.kind === state.fruitFilter);
    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    items.forEach((it) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = it.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${renderArt(it)}</div>
        <div class="ll-item-name">${it.name}</div>
        <div class="ll-item-sub">${it.kind === "fruit" ? "Fruit" : "Veggie"}</div>
      `;
      card.addEventListener("click", () => {
        A.playPop();
        bounceEl(card);
        A.speak(`${it.name}! ${it.say}`);
      });
      grid.appendChild(card);
    });

    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(filterRow);
    el.learnBody.appendChild(grid);
  }

  /* ── 5. Colours Learning ──────────────────────────────────────── */
  function renderColours() {
    el.learnActions.innerHTML = "";
    addLearnAction("🎮 Find Colour", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_colour");
    });

    const grid = document.createElement("div");
    grid.className = "ll-item-grid cols-3";
    D.COLOURS.forEach((c) => {
      const card = document.createElement("div");
      card.className = "ll-item-card";
      card.style.background = c.bg;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${D.makeSplashSvg(c.hex)}</div>
        <div class="ll-item-name">${c.name}</div>
        <div class="ll-colour-objs"></div>
      `;
      const objsWrap = card.querySelector(".ll-colour-objs");
      c.objects.forEach((obj) => {
        const ob = document.createElement("button");
        ob.type = "button";
        ob.className = "ll-colour-obj-btn";
        ob.setAttribute("aria-label", obj.label);
        ob.innerHTML = obj.svg ? `<span style="display:inline-flex;width:36px;height:36px">${obj.svg}</span>` : obj.emoji;
        ob.addEventListener("click", (e) => {
          e.stopPropagation();
          A.playPop();
          bounceEl(ob);
          A.speak(obj.label);
        });
        objsWrap.appendChild(ob);
      });
      const speakColour = () => {
        A.playPop();
        bounceEl(card);
        A.speak(`${c.name}!`);
      };
      card.addEventListener("click", speakColour);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          speakColour();
        }
      });
      grid.appendChild(card);
    });

    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 6. Shapes Learning ───────────────────────────────────────── */
  function renderShapes() {
    el.learnActions.innerHTML = "";
    addLearnAction("🎮 Find Shape", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_shape");
    });

    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    D.SHAPES.forEach((s) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = s.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${D.makeShapeSvg(s.id, s.color)}</div>
        <div class="ll-item-name">${s.name}</div>
        <div class="ll-item-sub">${s.examples}</div>
      `;
      card.addEventListener("click", () => {
        A.playPop();
        bounceEl(card);
        A.speak(`${s.name}! ${s.say}`);
      });
      grid.appendChild(card);
    });

    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 7. Body Parts Learning ───────────────────────────────────── */
  function renderBodyParts() {
    el.learnActions.innerHTML = "";
    el.learnBody.innerHTML = `
      <div class="ll-body-layout">
        <div class="ll-body-stage">
          ${D.makeBodyKidSvg()}
          <div class="ll-body-callout" id="bodyCallout">
            <div class="ll-body-callout-name" id="bodyCalloutName">Tap a body part!</div>
            <div class="ll-body-callout-say" id="bodyCalloutSay">Eyes, nose, ears, hands, and more!</div>
          </div>
        </div>
        <div class="ll-body-cards" id="bodyCards"></div>
      </div>
    `;

    const selectPart = (partId) => {
      const part = D.BODY_PARTS.find((p) => p.id === partId);
      if (!part) return;
      state.activeBodyPart = partId;
      A.playPop();
      qs("bodyCalloutName").textContent = `${part.emoji} ${part.name}`;
      qs("bodyCalloutSay").textContent = part.say;
      bounceEl(qs("bodyCallout"));

      document.querySelectorAll(".bp-hit").forEach((g) => {
        g.classList.toggle("bp-active", g.getAttribute("data-part") === partId);
      });
      document.querySelectorAll(".ll-body-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-part") === partId);
      });
      A.speak(`${part.name}! ${part.say}`);
    };

    document.querySelectorAll(".bp-hit").forEach((g) => {
      g.addEventListener("click", () => selectPart(g.getAttribute("data-part")));
    });

    const cards = qs("bodyCards");
    D.BODY_PARTS.forEach((part) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-body-btn";
      btn.setAttribute("data-part", part.id);
      btn.innerHTML = `<span class="ll-body-btn-ico" aria-hidden="true">${part.emoji}</span><span>${part.name}</span>`;
      btn.addEventListener("click", () => selectPart(part.id));
      cards.appendChild(btn);
    });
  }

  /* ── 8. Vehicles Learning ─────────────────────────────────────── */
  function renderVehicles() {
    el.learnActions.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    D.VEHICLES.forEach((v) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = v.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${v.emoji}</div>
        <div class="ll-item-name">${v.name}</div>
        <div class="ll-item-sub">${v.soundText}</div>
      `;
      card.addEventListener("click", () => {
        bounceEl(card);
        A.playVehicleSound(v.id);
        setTimeout(() => A.speak(`${v.name}! ${v.soundText}`), 480);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 9. Emotions & Feelings ───────────────────────────────────── */
  function renderFeelings() {
    el.learnActions.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    D.FEELINGS.forEach((f) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = f.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${f.emoji}</div>
        <div class="ll-item-name">${f.name}</div>
      `;
      card.addEventListener("click", () => {
        A.playPop();
        bounceEl(card);
        A.speak(f.say);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 10. Letter Sounds (Phonics – Ages 4–5) ───────────────────── */
  function renderPhonics() {
    el.learnActions.innerHTML = "";
    addLearnAction("🎮 Starting Letter Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_phonics");
    });

    const grid = document.createElement("div");
    grid.className = "ll-item-grid cols-5";
    D.PHONICS.forEach((p) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = p.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${p.emoji}</div>
        <div class="ll-item-name" style="color:${p.color}">${p.letter} ${p.letter.toLowerCase()}</div>
        <div class="ll-item-sub">/${p.sound}/ • ${p.word}</div>
      `;
      card.addEventListener("click", () => {
        A.playPop();
        bounceEl(card);
        A.speak(p.say);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 11. Simple Words (CVC – Ages 4–5) ────────────────────────── */
  function renderSimpleWords() {
    el.learnActions.innerHTML = "";
    addLearnAction("✏️ Spell Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("spell_word");
    });

    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    D.CVC_WORDS.forEach((w) => {
      const card = document.createElement("div");
      card.className = "ll-item-card";
      card.style.background = w.bg;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${w.emoji}</div>
        <div class="ll-cvc-letters"></div>
      `;
      const row = card.querySelector(".ll-cvc-letters");
      w.word.split("").forEach((ch) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "ll-cvc-tile";
        tile.textContent = ch;
        tile.addEventListener("click", (e) => {
          e.stopPropagation();
          A.playPop();
          bounceEl(tile);
          A.speak(ch);
        });
        row.appendChild(tile);
      });
      const speakWord = () => {
        A.playPop();
        bounceEl(card);
        A.speak(w.say);
      };
      card.addEventListener("click", speakWord);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          speakWord();
        }
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 12. Big Numbers 11–20 (Ages 4–5) ─────────────────────────── */
  function renderNumbers20() {
    clearTimers();
    el.learnActions.innerHTML = "";
    addLearnAction("🔊 Count Together", "ll-pill-yellow", () => {
      clearTimers();
      const item = D.NUMBERS_20[state.num20Index];
      const objs = Array.from(document.querySelectorAll("#countTray20 .ll-count-obj"));
      state.countedSet = new Set();
      objs.forEach((o) => {
        o.classList.remove("counted");
        const t = o.querySelector(".ll-count-num-tag");
        if (t) t.remove();
      });
      objs.forEach((o, i) => {
        const timer = setTimeout(() => {
          const n = i + 1;
          state.countedSet.add(n);
          o.classList.add("counted");
          const tag = document.createElement("span");
          tag.className = "ll-count-num-tag";
          tag.textContent = String(n);
          o.appendChild(tag);
          A.playPop();
          bounceEl(o);
          A.speak(String(n));
          if (n === item.num) {
            const doneTimer = setTimeout(() => {
              A.playSuccess();
              showPraise(`${item.num} ${item.itemName}!`, "🎉");
            }, 500);
            state.countTimers.push(doneTimer);
          }
        }, i * 520);
        state.countTimers.push(timer);
      });
    });
    addLearnAction("➕ Add Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("simple_add");
    });

    const item = D.NUMBERS_20[state.num20Index];
    state.countedSet = new Set();

    el.learnBody.innerHTML = `
      <div class="ll-num-strip" id="num20Strip"></div>
      <div class="ll-num-card" style="background: ${item.bg}">
        <button type="button" class="ll-num-badge" id="num20Badge" style="background: ${item.color}" aria-label="Hear number ${item.num}">
          <span class="ll-num-digit">${item.num}</span>
          <span class="ll-num-word">${item.word}</span>
        </button>
        <div>
          <div class="ll-count-tray" id="countTray20" aria-label="${item.num} ${item.itemName}"></div>
          <div class="ll-speak-row" style="margin-top: 14px;">
            <button type="button" class="ll-pill-btn ll-pill-sky" id="num20Prev">⬅ Back</button>
            <button type="button" class="ll-pill-btn ll-pill-yellow" id="num20Speak">🔊 ${item.word} ${item.itemName}!</button>
            <button type="button" class="ll-pill-btn ll-pill-sky" id="num20Next">Next ➡</button>
          </div>
        </div>
      </div>
    `;

    const strip = qs("num20Strip");
    D.NUMBERS_20.forEach((n, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ll-num-chip" + (idx === state.num20Index ? " active" : "");
      chip.textContent = String(n.num);
      chip.addEventListener("click", () => {
        A.playPop();
        state.num20Index = idx;
        renderNumbers20();
        A.speak(`${n.num}! ${n.word} ${n.itemName}!`);
      });
      strip.appendChild(chip);
    });

    const tray = qs("countTray20");
    for (let i = 1; i <= item.num; i++) {
      const obj = document.createElement("button");
      obj.type = "button";
      obj.className = "ll-count-obj";
      obj.style.width = "64px";
      obj.style.height = "64px";
      obj.style.fontSize = "2.2rem";
      obj.innerHTML = `<span aria-hidden="true">${item.emoji}</span>`;
      obj.addEventListener("click", () => {
        A.playPop();
        bounceEl(obj);
        if (!state.countedSet.has(i)) {
          const nextNum = state.countedSet.size + 1;
          state.countedSet.add(i);
          obj.dataset.assignedNum = String(nextNum);
          obj.classList.add("counted");
          const tag = document.createElement("span");
          tag.className = "ll-count-num-tag";
          tag.textContent = String(nextNum);
          obj.appendChild(tag);
          A.speak(String(nextNum));
          if (nextNum === item.num) {
            setTimeout(() => {
              A.playSuccess();
              confetti.burst(38);
              const p = showPraise();
              A.speakSequence([`${item.num}! ${item.word} ${item.itemName}!`, p.text]);
            }, 350);
          }
        } else {
          A.speak(obj.dataset.assignedNum || String(i));
        }
      });
      tray.appendChild(obj);
    }

    qs("num20Badge").addEventListener("click", () => {
      A.playPop();
      bounceEl(qs("num20Badge"));
      A.speak(`${item.num}! ${item.word} ${item.itemName}!`);
    });
    qs("num20Speak").addEventListener("click", () => {
      A.playPop();
      A.speak(`${item.num}! ${item.word} ${item.itemName}!`);
    });
    qs("num20Prev").addEventListener("click", () => {
      A.playPop();
      state.num20Index = (state.num20Index - 1 + D.NUMBERS_20.length) % D.NUMBERS_20.length;
      renderNumbers20();
      A.speak(String(D.NUMBERS_20[state.num20Index].num));
    });
    qs("num20Next").addEventListener("click", () => {
      A.playPop();
      state.num20Index = (state.num20Index + 1) % D.NUMBERS_20.length;
      renderNumbers20();
      A.speak(String(D.NUMBERS_20[state.num20Index].num));
    });
  }

  /* ── 13. Opposites (Ages 4–5) ─────────────────────────────────── */
  function renderOpposites() {
    el.learnActions.innerHTML = "";
    addLearnAction("↔️ Opposite Game", "ll-pill-green", () => {
      A.playPop();
      openMiniGame("find_opposite");
    });

    const grid = document.createElement("div");
    grid.className = "ll-opp-grid";
    D.OPPOSITES.forEach((op) => {
      const card = document.createElement("div");
      card.className = "ll-opp-card";
      card.style.background = op.bg;
      card.innerHTML = `
        <button type="button" class="ll-opp-side" data-side="a">
          <span class="ll-opp-emoji">${op.a.emoji}</span>
          <span class="ll-opp-word">${op.a.word}</span>
        </button>
        <span class="ll-opp-vs" aria-hidden="true">↔</span>
        <button type="button" class="ll-opp-side" data-side="b">
          <span class="ll-opp-emoji">${op.b.emoji}</span>
          <span class="ll-opp-word">${op.b.word}</span>
        </button>
      `;
      const btnA = card.querySelector('[data-side="a"]');
      const btnB = card.querySelector('[data-side="b"]');
      btnA.addEventListener("click", () => {
        A.playPop();
        bounceEl(btnA);
        A.speak(op.a.say);
      });
      btnB.addEventListener("click", () => {
        A.playPop();
        bounceEl(btnB);
        A.speak(op.b.say);
      });
      grid.appendChild(card);
    });
    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(grid);
  }

  /* ── 14. Days & Seasons (Ages 4–5) ────────────────────────────── */
  function renderCalendar() {
    el.learnActions.innerHTML = "";
    const tabs = document.createElement("div");
    tabs.className = "ll-filter-row";
    [
      { id: "days", label: "📅 7 Days" },
      { id: "seasons", label: "🌸 4 Seasons" },
    ].forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ll-pill-btn" + (state.calendarTab === t.id ? " active" : "");
      b.textContent = t.label;
      b.addEventListener("click", () => {
        A.playPop();
        state.calendarTab = t.id;
        renderCalendar();
      });
      tabs.appendChild(b);
    });

    const list = state.calendarTab === "days" ? D.DAYS : D.SEASONS;
    const grid = document.createElement("div");
    grid.className = "ll-item-grid";
    list.forEach((it, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ll-item-card";
      card.style.background = it.bg;
      card.innerHTML = `
        <span class="ll-sound-badge" aria-hidden="true">🔊</span>
        <div class="ll-item-art">${it.emoji}</div>
        <div class="ll-item-name">${it.name}</div>
        ${state.calendarTab === "days" ? `<div class="ll-item-sub">Day ${idx + 1}</div>` : ""}
      `;
      card.addEventListener("click", () => {
        A.playPop();
        bounceEl(card);
        A.speak(it.say);
      });
      grid.appendChild(card);
    });

    el.learnBody.innerHTML = "";
    el.learnBody.appendChild(tabs);
    el.learnBody.appendChild(grid);
  }

  /* ── Mini-Games Controller ────────────────────────────────────── */
  function updateRoundStars() {
    let html = "";
    for (let i = 0; i < ROUNDS_PER_CELEBRATION; i++) {
      html += i < state.roundProgress ? "⭐" : "☆";
    }
    el.roundStars.textContent = html;
  }

  function openMiniGame(gameId, keepProgress) {
    const meta = D.MINI_GAMES.find((g) => g.id === gameId);
    if (!meta) return;
    state.activeGame = gameId;
    state.activeCategory = null;
    if (!keepProgress) state.roundProgress = 0;
    state.roundLocked = false;
    el.gameIcon.textContent = meta.emoji;
    el.gameTitle.textContent = meta.title;
    updateRoundStars();
    showScreen("game");
    startGameRound();
  }

  function startGameRound() {
    clearTimers();
    state.roundLocked = false;
    el.gameBody.innerHTML = "";

    switch (state.activeGame) {
      case "find_letter":
        renderFindLetterGame();
        break;
      case "match_pictures":
        renderMatchPicturesGame();
        break;
      case "count_objects":
        renderCountObjectsGame();
        break;
      case "find_colour":
        renderFindColourGame();
        break;
      case "find_shape":
        renderFindShapeGame();
        break;
      case "find_animal":
        renderFindAnimalGame();
        break;
      case "find_fruit":
        renderFindFruitGame();
        break;
      case "find_phonics":
        renderFindPhonicsGame();
        break;
      case "spell_word":
        renderSpellWordGame();
        break;
      case "find_pattern":
        renderFindPatternGame();
        break;
      case "simple_add":
        renderSimpleAddGame();
        break;
      case "compare_size":
        renderCompareSizeGame();
        break;
      case "find_opposite":
        renderFindOppositeGame();
        break;
    }
  }

  function handleRoundSuccess(btnEl, spokenWrap) {
    if (state.roundLocked) return;
    state.roundLocked = true;
    if (btnEl) btnEl.classList.add("is-correct");
    A.playSuccess();
    confetti.burst(46);
    awardSticker();
    state.roundProgress += 1;
    updateRoundStars();

    const praise = showPraise();
    A.speakSequence(spokenWrap ? [praise.text, spokenWrap] : [praise.text]);

    const nextWrap = el.gameBody.querySelector(".ll-next-wrap");
    if (nextWrap) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "ll-big-btn ll-btn-green";
      nextBtn.textContent = state.roundProgress >= ROUNDS_PER_CELEBRATION ? "🎉 Surprise!" : "Next! ➡";
      nextBtn.addEventListener("click", advanceAfterRound);
      nextWrap.innerHTML = "";
      nextWrap.appendChild(nextBtn);
    }

    state.autoAdvanceTimer = setTimeout(advanceAfterRound, 1950);
  }

  function advanceAfterRound() {
    clearTimers();
    if (state.roundProgress >= ROUNDS_PER_CELEBRATION) {
      state.roundProgress = 0;
      updateRoundStars();
      openCelebration("Well Done!", "You collected a special sticker!");
    } else {
      startGameRound();
    }
  }

  function handleGentleTry(btnEl) {
    if (state.roundLocked) return;
    A.playGentleRetry();
    btnEl.classList.remove("is-try");
    void btnEl.offsetWidth;
    btnEl.classList.add("is-try");
    A.speak("Almost! Try again!");
  }

  function buildChoiceRound({ promptText, spokenPrompt, onHear, choices, isCorrectFn, renderChoiceInner, bgFn }) {
    const promptBar = document.createElement("div");
    promptBar.className = "ll-prompt-bar";
    promptBar.innerHTML = `
      <button type="button" class="ll-hear-btn" id="llHearPrompt" aria-label="Listen again">🔊</button>
      <div class="ll-prompt-text">${promptText}</div>
    `;
    el.gameBody.appendChild(promptBar);
    qs("llHearPrompt").addEventListener("click", () => {
      bounceEl(qs("llHearPrompt"));
      if (onHear) onHear();
      else A.speak(spokenPrompt);
    });

    const grid = document.createElement("div");
    grid.className = "ll-choices-grid";
    choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-choice-btn";
      if (bgFn) btn.style.background = bgFn(choice);
      btn.innerHTML = renderChoiceInner(choice);
      btn.addEventListener("click", () => {
        if (isCorrectFn(choice)) {
          handleRoundSuccess(btn, choice.praiseDetail || "");
        } else {
          handleGentleTry(btn);
        }
      });
      grid.appendChild(btn);
    });
    el.gameBody.appendChild(grid);

    const nextWrap = document.createElement("div");
    nextWrap.className = "ll-next-wrap";
    el.gameBody.appendChild(nextWrap);

    if (onHear) onHear();
    else setTimeout(() => A.speak(spokenPrompt), 180);
  }

  /* Mini-Game 1: Find the Letter */
  function renderFindLetterGame() {
    const target = pickTargetAvoidingLast(D.ALPHABET, (x) => x.letter);
    const others = shuffle(D.ALPHABET.filter((x) => x.letter !== target.letter)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `${c.letter} for ${c.word}!`,
    }));

    buildChoiceRound({
      promptText: `Find the letter <span style="color:var(--ll-berry)">${target.letter}</span>`,
      spokenPrompt: `Can you find the letter ${target.letter}?`,
      choices,
      isCorrectFn: (c) => c.letter === target.letter,
      bgFn: (c) => c.bg,
      renderChoiceInner: (c) => `
        <span class="ll-choice-letter" style="color:${c.color}; -webkit-text-stroke: 2.5px #0f1c38; text-shadow: 0 4px 0 #0f1c38;">${c.letter}</span>
        <span class="ll-choice-label">${c.letter.toLowerCase()}</span>
      `,
    });
  }

  /* Mini-Game 2: Match Pictures (Toddler Memory) */
  function renderMatchPicturesGame() {
    const pairsRow = document.createElement("div");
    pairsRow.className = "ll-filter-row";
    [
      { p: 3, label: "🌟 3 Pairs" },
      { p: 4, label: "🌈 4 Pairs" },
    ].forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ll-pill-btn" + (state.matchPairs === opt.p ? " active" : "");
      b.textContent = opt.label;
      b.addEventListener("click", () => {
        A.playPop();
        state.matchPairs = opt.p;
        renderMatchPicturesGame();
      });
      pairsRow.appendChild(b);
    });

    const promptBar = document.createElement("div");
    promptBar.className = "ll-prompt-bar";
    promptBar.innerHTML = `<div class="ll-prompt-text">Match the pictures!</div>`;

    const chosen = shuffle(D.MATCH_POOL).slice(0, state.matchPairs);
    const deck = shuffle([...chosen, ...chosen]).map((item, idx) => ({
      ...item,
      uid: idx,
      flipped: false,
      matched: false,
    }));

    const board = document.createElement("div");
    board.className = "ll-match-grid" + (state.matchPairs === 3 ? " pairs-3" : "");

    state.matchState = { deck, firstIdx: null, lock: false, matchedPairs: 0 };

    const paintCard = (btn, card) => {
      btn.classList.toggle("flipped", card.flipped || card.matched);
      btn.classList.toggle("matched", card.matched);
      if (card.flipped || card.matched) {
        btn.innerHTML = `<span class="ll-match-art">${card.emoji}</span><span class="ll-match-word">${card.word}</span>`;
        btn.setAttribute("aria-label", card.word);
      } else {
        btn.innerHTML = `<span class="ll-match-back" aria-hidden="true">❓</span>`;
        btn.setAttribute("aria-label", "Hidden picture card");
      }
    };

    const cardBtns = [];
    deck.forEach((card, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-match-card";
      paintCard(btn, card);
      btn.addEventListener("click", () => {
        const ms = state.matchState;
        if (ms.lock || card.flipped || card.matched) return;
        A.playPop();
        card.flipped = true;
        paintCard(btn, card);
        A.speak(card.word);

        if (ms.firstIdx === null) {
          ms.firstIdx = i;
          return;
        }

        const firstIdx = ms.firstIdx;
        const firstCard = ms.deck[firstIdx];
        ms.firstIdx = null;

        if (firstCard.id === card.id) {
          firstCard.matched = true;
          card.matched = true;
          paintCard(cardBtns[firstIdx], firstCard);
          paintCard(btn, card);
          ms.matchedPairs += 1;
          A.playSuccess();
          confetti.burst(28);
          showPraise("Match!", "✨");

          if (ms.matchedPairs === state.matchPairs) {
            awardSticker();
            state.roundProgress += 1;
            updateRoundStars();
            setTimeout(() => {
              if (state.roundProgress >= ROUNDS_PER_CELEBRATION) {
                state.roundProgress = 0;
                updateRoundStars();
                openCelebration("Amazing!", "You matched them all!");
              } else {
                const p = showPraise("Well Done!", "🎉");
                A.speak(p.text);
                confetti.burst(55);
                const nextWrap = el.gameBody.querySelector(".ll-next-wrap");
                if (nextWrap) {
                  const nb = document.createElement("button");
                  nb.type = "button";
                  nb.className = "ll-big-btn ll-btn-green";
                  nb.textContent = "Play Again! ➡";
                  nb.addEventListener("click", startGameRound);
                  nextWrap.innerHTML = "";
                  nextWrap.appendChild(nb);
                }
              }
            }, 550);
          }
        } else {
          ms.lock = true;
          setTimeout(() => {
            firstCard.flipped = false;
            card.flipped = false;
            paintCard(cardBtns[firstIdx], firstCard);
            paintCard(btn, card);
            ms.lock = false;
          }, 900);
        }
      });
      cardBtns.push(btn);
      board.appendChild(btn);
    });

    const nextWrap = document.createElement("div");
    nextWrap.className = "ll-next-wrap";

    el.gameBody.innerHTML = "";
    el.gameBody.appendChild(pairsRow);
    el.gameBody.appendChild(promptBar);
    el.gameBody.appendChild(board);
    el.gameBody.appendChild(nextWrap);
    A.speak("Tap two cards to match the pictures!");
  }

  /* Mini-Game 3: Count the Objects */
  function renderCountObjectsGame() {
    const target = pickTargetAvoidingLast(D.NUMBERS, (x) => x.num);
    const others = shuffle(D.NUMBERS.filter((x) => x.num !== target.num)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `${c.num} ${c.itemName}!`,
    }));

    const promptBar = document.createElement("div");
    promptBar.className = "ll-prompt-bar";
    promptBar.innerHTML = `
      <button type="button" class="ll-hear-btn" id="llCountHear" aria-label="Listen again">🔊</button>
      <div class="ll-prompt-text">How many ${target.itemName}?</div>
    `;
    el.gameBody.appendChild(promptBar);
    qs("llCountHear").addEventListener("click", () => {
      A.speak(`How many ${target.itemName} do you see? Tap each one to count!`);
    });

    const tray = document.createElement("div");
    tray.className = "ll-count-tray";
    tray.style.width = "100%";
    tray.style.maxWidth = "780px";
    const tapped = new Set();
    for (let i = 1; i <= target.num; i++) {
      const obj = document.createElement("button");
      obj.type = "button";
      obj.className = "ll-count-obj";
      obj.innerHTML = `<span aria-hidden="true">${target.emoji}</span>`;
      obj.addEventListener("click", () => {
        A.playPop();
        bounceEl(obj);
        if (!tapped.has(i)) {
          const nextNum = tapped.size + 1;
          tapped.add(i);
          obj.dataset.assignedNum = String(nextNum);
          obj.classList.add("counted");
          const tag = document.createElement("span");
          tag.className = "ll-count-num-tag";
          tag.textContent = String(nextNum);
          obj.appendChild(tag);
          A.speak(String(nextNum));
        } else {
          A.speak(obj.dataset.assignedNum || String(i));
        }
      });
      tray.appendChild(obj);
    }
    el.gameBody.appendChild(tray);

    const grid = document.createElement("div");
    grid.className = "ll-choices-grid";
    choices.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-choice-btn";
      btn.style.background = c.bg;
      btn.style.minHeight = "116px";
      btn.innerHTML = `
        <span class="ll-choice-letter" style="color:${c.color}; -webkit-text-stroke: 2.5px #0f1c38; text-shadow: 0 4px 0 #0f1c38;">${c.num}</span>
        <span class="ll-choice-label">${c.word}</span>
      `;
      btn.addEventListener("click", () => {
        if (c.num === target.num) handleRoundSuccess(btn, c.praiseDetail);
        else handleGentleTry(btn);
      });
      grid.appendChild(btn);
    });
    el.gameBody.appendChild(grid);

    const nextWrap = document.createElement("div");
    nextWrap.className = "ll-next-wrap";
    el.gameBody.appendChild(nextWrap);

    setTimeout(() => A.speak(`How many ${target.itemName} do you see?`), 180);
  }

  /* Mini-Game 4: Identify the Colour */
  function renderFindColourGame() {
    const target = pickTargetAvoidingLast(D.COLOURS, (x) => x.id);
    const others = shuffle(D.COLOURS.filter((x) => x.id !== target.id)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `That is ${c.name}!`,
    }));

    buildChoiceRound({
      promptText: `Tap the colour <span style="color:var(--ll-berry)">${target.name}</span>`,
      spokenPrompt: `Can you find the colour ${target.name}?`,
      choices,
      isCorrectFn: (c) => c.id === target.id,
      bgFn: () => "#ffffff",
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${D.makeSplashSvg(c.hex)}</span>
        <span class="ll-choice-label">${c.name}</span>
      `,
    });
  }

  /* Mini-Game 5: Find the Shape */
  function renderFindShapeGame() {
    const target = pickTargetAvoidingLast(D.SHAPES, (x) => x.id);
    const others = shuffle(D.SHAPES.filter((x) => x.id !== target.id)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `That is a ${c.name}!`,
    }));

    buildChoiceRound({
      promptText: `Find the <span style="color:var(--ll-berry)">${target.name}</span>`,
      spokenPrompt: `Can you find the ${target.name}?`,
      choices,
      isCorrectFn: (c) => c.id === target.id,
      bgFn: (c) => c.bg,
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${D.makeShapeSvg(c.id, c.color)}</span>
        <span class="ll-choice-label">${c.name}</span>
      `,
    });
  }

  /* Mini-Game 6: Guess the Animal (by sound!) */
  function renderFindAnimalGame() {
    const target = pickTargetAvoidingLast(D.ANIMALS, (x) => x.id);
    const others = shuffle(D.ANIMALS.filter((x) => x.id !== target.id)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `${c.name} says ${c.soundText}`,
    }));

    const playPrompt = () => {
      A.playAnimalSound(target.id);
      setTimeout(() => A.speak(`Who says ${target.soundText}?`), 450);
    };

    const hero = document.createElement("button");
    hero.type = "button";
    hero.className = "ll-sound-hero-btn";
    hero.innerHTML = `<span aria-hidden="true">🔊</span><span>Play Sound: "${target.soundText}"</span>`;
    hero.addEventListener("click", () => {
      bounceEl(hero);
      playPrompt();
    });
    el.gameBody.appendChild(hero);

    buildChoiceRound({
      promptText: `Who makes this sound?`,
      spokenPrompt: `Who says ${target.soundText}?`,
      onHear: playPrompt,
      choices,
      isCorrectFn: (c) => c.id === target.id,
      bgFn: (c) => c.bg,
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${c.emoji}</span>
        <span class="ll-choice-label">${c.name}</span>
      `,
    });
  }

  /* Mini-Game 7: Choose the Fruit */
  function renderFindFruitGame() {
    const fruitsOnly = D.FRUITS_VEGGIES.filter((x) => x.kind === "fruit");
    const target = pickTargetAvoidingLast(fruitsOnly, (x) => x.id);
    const others = shuffle(D.FRUITS_VEGGIES.filter((x) => x.id !== target.id)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `Yummy ${c.name}!`,
    }));

    buildChoiceRound({
      promptText: `Where is the <span style="color:var(--ll-berry)">${target.name}</span>?`,
      spokenPrompt: `Can you find the ${target.name}?`,
      choices,
      isCorrectFn: (c) => c.id === target.id,
      bgFn: (c) => c.bg,
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${renderArt(c)}</span>
        <span class="ll-choice-label">${c.name}</span>
      `,
    });
  }

  /* Mini-Game 8: Starting Letter (Phonics – Ages 4–5) */
  function renderFindPhonicsGame() {
    const pool = D.PHONICS.filter((p) => p.letter !== "X"); // X uses ending sound "Box"
    const target = pickTargetAvoidingLast(pool, (x) => x.letter);
    const others = shuffle(pool.filter((x) => x.letter !== target.letter)).slice(0, 3);
    const choices = shuffle([target, ...others]).map((c) => ({
      ...c,
      praiseDetail: `${c.letter} for ${c.word}!`,
    }));

    const hero = document.createElement("div");
    hero.className = "ll-spotlight-art";
    hero.style.minHeight = "96px";
    hero.textContent = target.emoji;
    el.gameBody.appendChild(hero);

    buildChoiceRound({
      promptText: `What letter starts <span style="color:var(--ll-berry)">${target.word}</span>?`,
      spokenPrompt: `What letter does ${target.word} start with?`,
      choices,
      isCorrectFn: (c) => c.letter === target.letter,
      bgFn: (c) => c.bg,
      renderChoiceInner: (c) => `
        <span class="ll-choice-letter" style="color:${c.color}; -webkit-text-stroke: 2.5px #0f1c38; text-shadow: 0 4px 0 #0f1c38;">${c.letter}</span>
        <span class="ll-choice-label">${c.letter.toLowerCase()}</span>
      `,
    });
  }

  /* Mini-Game 9: Spell the Word (CVC Builder – Ages 4–5) */
  function renderSpellWordGame() {
    const target = pickTargetAvoidingLast(D.CVC_WORDS, (x) => x.word);
    const letters = target.word.split("");
    let pos = 0;

    const promptBar = document.createElement("div");
    promptBar.className = "ll-prompt-bar";
    promptBar.innerHTML = `
      <button type="button" class="ll-hear-btn" id="llSpellHear" aria-label="Listen again">🔊</button>
      <div class="ll-prompt-text">Spell <span style="color:var(--ll-berry)">${target.word}</span></div>
    `;
    el.gameBody.appendChild(promptBar);
    qs("llSpellHear").addEventListener("click", () => A.speak(target.say));

    const art = document.createElement("div");
    art.className = "ll-spotlight-art";
    art.style.minHeight = "96px";
    art.textContent = target.emoji;
    el.gameBody.appendChild(art);

    const slotsRow = document.createElement("div");
    slotsRow.className = "ll-spell-slots";
    const slotEls = letters.map(() => {
      const s = document.createElement("div");
      s.className = "ll-spell-slot";
      s.textContent = "_";
      slotsRow.appendChild(s);
      return s;
    });
    el.gameBody.appendChild(slotsRow);

    const extraLetter = pickRandom("AEIOUBCDFGHJKLMNPRSTW".split("").filter((ch) => !letters.includes(ch)));
    const tilePool = shuffle([...letters, extraLetter]);

    const grid = document.createElement("div");
    grid.className = "ll-choices-grid";
    tilePool.forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-choice-btn";
      btn.style.minHeight = "112px";
      btn.style.background = target.bg;
      btn.innerHTML = `<span class="ll-choice-letter" style="color:var(--ll-berry)">${ch}</span>`;
      btn.addEventListener("click", () => {
        if (state.roundLocked || btn.disabled) return;
        if (ch === letters[pos]) {
          A.playPop();
          slotEls[pos].textContent = ch;
          slotEls[pos].classList.add("filled");
          btn.disabled = true;
          btn.style.opacity = "0.45";
          A.speak(ch);
          pos += 1;
          if (pos === letters.length) {
            setTimeout(() => handleRoundSuccess(btn, target.say), 280);
          }
        } else {
          handleGentleTry(btn);
        }
      });
      grid.appendChild(btn);
    });
    el.gameBody.appendChild(grid);

    const nextWrap = document.createElement("div");
    nextWrap.className = "ll-next-wrap";
    el.gameBody.appendChild(nextWrap);

    setTimeout(() => A.speak(target.say), 180);
  }

  /* Mini-Game 10: Pattern Magic (Ages 4–5) */
  function renderFindPatternGame() {
    const target = pickTargetAvoidingLast(D.PATTERNS, (x) => x.id);
    const seqRow = document.createElement("div");
    seqRow.className = "ll-pattern-row";
    target.seq.forEach((em) => {
      const cell = document.createElement("span");
      cell.className = "ll-pattern-cell";
      cell.textContent = em;
      seqRow.appendChild(cell);
    });
    const mys = document.createElement("span");
    mys.className = "ll-pattern-cell mystery";
    mys.textContent = "?";
    seqRow.appendChild(mys);
    el.gameBody.appendChild(seqRow);

    const choices = shuffle(target.pool).map((c) => ({
      ...c,
      praiseDetail: `${c.label}!`,
    }));

    buildChoiceRound({
      promptText: "What comes next?",
      spokenPrompt: "What comes next in the pattern?",
      choices,
      isCorrectFn: (c) => c.emoji === target.answer.emoji,
      bgFn: () => "#ffffff",
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${c.emoji}</span>
        <span class="ll-choice-label">${c.label}</span>
      `,
    });
  }

  /* Mini-Game 11: Add It Up! (Visual Addition – Ages 4–5) */
  function renderSimpleAddGame() {
    const target = pickTargetAvoidingLast(D.ADD_POOL, (x) => x.id);
    const sum = target.x + target.y;

    const stage = document.createElement("div");
    stage.className = "ll-add-stage";
    stage.innerHTML = `
      <div class="ll-add-group">${target.emoji.repeat(target.x)}</div>
      <span class="ll-add-op">+</span>
      <div class="ll-add-group">${target.emoji.repeat(target.y)}</div>
      <span class="ll-add-op">=</span>
      <span class="ll-add-op">?</span>
    `;
    el.gameBody.appendChild(stage);

    const wrongNums = new Set();
    while (wrongNums.size < 3) {
      const delta = pickRandom([-2, -1, 1, 2, 3]);
      const cand = sum + delta;
      if (cand >= 1 && cand <= 10 && cand !== sum) wrongNums.add(cand);
    }
    const choices = shuffle([sum, ...Array.from(wrongNums)]).map((n) => ({
      num: n,
      praiseDetail: `${target.x} plus ${target.y} is ${sum}!`,
    }));

    buildChoiceRound({
      promptText: `${target.x} + ${target.y} = ?`,
      spokenPrompt: `What is ${target.x} plus ${target.y}?`,
      choices,
      isCorrectFn: (c) => c.num === sum,
      bgFn: () => "#f0fdf4",
      renderChoiceInner: (c) => `
        <span class="ll-choice-letter" style="color:var(--ll-berry)">${c.num}</span>
      `,
    });
  }

  /* Mini-Game 12: Which Has More? (Ages 4–5) */
  function renderCompareSizeGame() {
    const target = pickTargetAvoidingLast(D.COMPARE_POOL, (x) => x.id);
    const biggerSide = target.left > target.right ? "left" : "right";

    const promptBar = document.createElement("div");
    promptBar.className = "ll-prompt-bar";
    promptBar.innerHTML = `
      <button type="button" class="ll-hear-btn" id="llCmpHear" aria-label="Listen again">🔊</button>
      <div class="ll-prompt-text">Which group has MORE ${target.item}?</div>
    `;
    el.gameBody.appendChild(promptBar);
    qs("llCmpHear").addEventListener("click", () => A.speak(`Which group has more ${target.item}?`));

    const grid = document.createElement("div");
    grid.className = "ll-compare-grid";
    [
      { side: "left", count: target.left, bg: "#e0f2fe" },
      { side: "right", count: target.right, bg: "#fce7f3" },
    ].forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-compare-card";
      btn.style.background = g.bg;
      btn.innerHTML = `
        <div class="ll-compare-items">${target.emoji.repeat(g.count)}</div>
        <span class="ll-choice-label">${g.count} ${target.item}</span>
      `;
      btn.addEventListener("click", () => {
        if (g.side === biggerSide) {
          handleRoundSuccess(btn, `${Math.max(target.left, target.right)} is more than ${Math.min(target.left, target.right)}!`);
        } else {
          handleGentleTry(btn);
        }
      });
      grid.appendChild(btn);
    });
    el.gameBody.appendChild(grid);

    const nextWrap = document.createElement("div");
    nextWrap.className = "ll-next-wrap";
    el.gameBody.appendChild(nextWrap);

    setTimeout(() => A.speak(`Which group has more ${target.item}?`), 180);
  }

  /* Mini-Game 13: Find the Opposite (Ages 4–5) */
  function renderFindOppositeGame() {
    const pair = pickTargetAvoidingLast(D.OPPOSITES, (x) => x.id);
    const flip = Math.random() > 0.5;
    const promptItem = flip ? pair.b : pair.a;
    const answerItem = flip ? pair.a : pair.b;
    const otherWords = D.OPPOSITES.filter((x) => x.id !== pair.id).map((x) => (Math.random() > 0.5 ? x.a : x.b));
    const choices = shuffle([answerItem, ...shuffle(otherWords).slice(0, 3)]).map((c) => ({
      ...c,
      praiseDetail: `The opposite of ${promptItem.word} is ${answerItem.word}!`,
    }));

    buildChoiceRound({
      promptText: `Opposite of ${promptItem.emoji} <span style="color:var(--ll-berry)">${promptItem.word}</span>?`,
      spokenPrompt: `What is the opposite of ${promptItem.word}?`,
      choices,
      isCorrectFn: (c) => c.word === answerItem.word,
      bgFn: () => "#ffffff",
      renderChoiceInner: (c) => `
        <span class="ll-choice-art">${c.emoji}</span>
        <span class="ll-choice-label">${c.word}</span>
      `,
    });
  }

  /* ── Grown-Ups Gate & Parent Controls ─────────────────────────── */
  function openParentGate() {
    const a = 2 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 4);
    const ans = a * b;
    state.gateAnswer = ans;
    el.gateQuestion.textContent = `${a} × ${b} = ?`;
    el.gateMsg.textContent = "";
    const opts = shuffle([ans, ans + 3, ans - 2, ans + 5]);
    el.gateOptions.innerHTML = "";
    opts.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ll-gate-opt";
      btn.textContent = String(val);
      btn.addEventListener("click", () => {
        if (val === state.gateAnswer) {
          el.parentGateModal.hidden = true;
          syncParentToggles();
          el.parentModal.hidden = false;
        } else {
          el.gateMsg.textContent = "Not quite — please try again.";
        }
      });
      el.gateOptions.appendChild(btn);
    });
    el.parentGateModal.hidden = false;
  }

  /* ── Initialization ───────────────────────────────────────────── */
  function init() {
    el.screenHub = qs("llScreenHub");
    el.screenLearn = qs("llScreenLearn");
    el.screenGame = qs("llScreenGame");
    el.categoryGrid = qs("llCategoryGrid");
    el.miniGameGrid = qs("llMiniGameGrid");
    el.learnIcon = qs("llLearnIcon");
    el.learnTitle = qs("llLearnTitle");
    el.learnActions = qs("llLearnActions");
    el.learnBody = qs("llLearnBody");
    el.gameIcon = qs("llGameIcon");
    el.gameTitle = qs("llGameTitle");
    el.gameBody = qs("llGameBody");
    el.roundStars = qs("llRoundStars");
    el.backBtn = qs("llBackBtn");
    el.siteHomeLink = qs("llSiteHomeLink");
    el.brandBtn = qs("llBrandBtn");
    el.stickerCount = qs("llStickerCount");
    el.soundQuickBtn = qs("llSoundQuickBtn");
    el.soundQuickIco = qs("llSoundQuickIco");
    el.praiseToast = qs("llPraiseToast");
    el.praiseEmoji = qs("llPraiseEmoji");
    el.praiseText = qs("llPraiseText");
    el.celebrateModal = qs("llCelebrateModal");
    el.celebrateTitle = qs("llCelebrateTitle");
    el.celebrateSub = qs("llCelebrateSub");
    el.celebrateSticker = qs("llCelebrateSticker");
    el.parentGateModal = qs("llParentGateModal");
    el.parentModal = qs("llParentModal");
    el.gateQuestion = qs("llGateQuestion");
    el.gateOptions = qs("llGateOptions");
    el.gateMsg = qs("llGateMsg");
    el.optVoice = qs("llOptVoice");
    el.optSfx = qs("llOptSfx");
    el.optRate = qs("llOptRate");

    loadStickers();
    saveStickers();
    syncParentToggles();
    confetti.init();
    renderHub();

    document.querySelectorAll(".ll-age-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        A.playPop();
        state.ageFilter = tab.getAttribute("data-age-filter") || "all";
        document.querySelectorAll(".ll-age-tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderHub();
      });
    });

    el.backBtn.addEventListener("click", goHub);
    el.brandBtn.addEventListener("click", goHub);
    qs("llGameSwitchBtn").addEventListener("click", () => {
      A.playPop();
      startGameRound();
    });

    el.soundQuickBtn.addEventListener("click", () => {
      const on = A.toggleAll();
      syncParentToggles();
      if (on) A.playPop();
    });

    qs("llCelebratePlayBtn").addEventListener("click", () => {
      el.celebrateModal.hidden = true;
      A.playPop();
      startGameRound();
    });
    qs("llCelebrateHomeBtn").addEventListener("click", goHub);

    qs("llParentsBtn").addEventListener("click", openParentGate);
    qs("llGateCloseBtn").addEventListener("click", () => {
      el.parentGateModal.hidden = true;
    });
    qs("llParentCloseBtn").addEventListener("click", () => {
      el.parentModal.hidden = true;
    });
    qs("llParentDoneBtn").addEventListener("click", () => {
      el.parentModal.hidden = true;
    });

    el.optVoice.addEventListener("click", () => {
      A.voiceEnabled = !A.voiceEnabled;
      if (!A.voiceEnabled) A.stopSpeech();
      A.saveSettings();
      syncParentToggles();
    });
    el.optSfx.addEventListener("click", () => {
      A.sfxEnabled = !A.sfxEnabled;
      A.saveSettings();
      syncParentToggles();
    });
    el.optRate.addEventListener("change", () => {
      A.rate = parseFloat(el.optRate.value) || 0.92;
      A.saveSettings();
    });
    qs("llResetStickersBtn").addEventListener("click", () => {
      state.stickers = 0;
      saveStickers();
      A.playPop();
    });

    // Keyboard friendly navigation for ABC / Numbers spotlight
    document.addEventListener("keydown", (e) => {
      if (state.screen === "learn" && state.activeCategory === "abc" && state.abcView === "card") {
        if (e.key === "ArrowRight") qs("abcNext") && qs("abcNext").click();
        if (e.key === "ArrowLeft") qs("abcPrev") && qs("abcPrev").click();
      } else if (state.screen === "learn" && state.activeCategory === "numbers") {
        if (e.key === "ArrowRight") qs("numNext") && qs("numNext").click();
        if (e.key === "ArrowLeft") qs("numPrev") && qs("numPrev").click();
      } else if (state.screen === "learn" && state.activeCategory === "numbers20") {
        if (e.key === "ArrowRight") qs("num20Next") && qs("num20Next").click();
        if (e.key === "ArrowLeft") qs("num20Prev") && qs("num20Prev").click();
      } else if (e.key === "Escape") {
        el.parentGateModal.hidden = true;
        el.parentModal.hidden = true;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
