/**
 * KiddoPlay – Victory Rewards, Virtual Toy Collection & Interactive Garage (window.KiddoRewards)
 * 42 predictable, colourful virtual toys unlocked through victories & learning achievements.
 * Zero paid APIs, zero loot boxes, zero personal data, 100% localStorage + static Vercel ready.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "kiddoplay_rewards_v1";
  const MODAL_ID = "kpVictoryRewardModal";

  // 42 Predictable Virtual Toys across 4 categories (10 Vehicles, 8 Flying, 12 Animals, 12 Other)
  const TOYS = [
    // ── Core Victory Milestones & Vehicles (10) ──
    { id: "racing_car", name: "Racing Car", category: "vehicles", garage: true, emoji: "🏎️", color: "#ef4444", anim: "drive", sound: "honk", type: "wins", need: 1, rule: "Win 1 game" },
    { id: "police_car", name: "Police Car", category: "vehicles", garage: true, emoji: "🚓", color: "#2563eb", anim: "drive", sound: "honk", type: "games", need: 2, rule: "Play 2 games" },
    { id: "fire_engine", name: "Fire Engine", category: "vehicles", garage: true, emoji: "🚒", color: "#dc2626", anim: "drive", sound: "honk", type: "mathWins", need: 1, rule: "Win 1 Math Battle" },
    { id: "school_bus", name: "School Bus", category: "vehicles", garage: true, emoji: "🚌", color: "#f59e0b", anim: "drive", sound: "honk", type: "games", need: 1, rule: "Finish 1 match" },
    { id: "tractor", name: "Tractor", category: "vehicles", garage: true, emoji: "🚜", color: "#16a34a", anim: "drive", sound: "chug", type: "practice", need: 5, rule: "Solve 5 practice sums" },
    { id: "ambulance", name: "Ambulance", category: "vehicles", garage: true, emoji: "🚑", color: "#0ea5e9", anim: "drive", sound: "honk", type: "gkWins", need: 1, rule: "Win 1 GK Battle" },
    { id: "motorcycle", name: "Motorcycle", category: "vehicles", garage: true, emoji: "🏍️", color: "#7c3aed", anim: "drive", sound: "whoosh", type: "wins", need: 4, rule: "Win 4 games" },
    { id: "taxi", name: "City Taxi", category: "vehicles", garage: true, emoji: "🚕", color: "#eab308", anim: "drive", sound: "honk", type: "games", need: 6, rule: "Play 6 games" },
    { id: "dump_truck", name: "Dump Truck", category: "vehicles", garage: true, emoji: "🚚", color: "#f97316", anim: "drive", sound: "chug", type: "mathWins", need: 5, rule: "Win 5 Math Battles" },
    { id: "monster_truck", name: "Monster Truck", category: "vehicles", garage: true, emoji: "🛻", color: "#b91c1c", anim: "bounce", sound: "whoosh", type: "wins", need: 20, rule: "Win 20 games" },

    // ── Flying Toys (8) ──
    { id: "helicopter", name: "Helicopter", category: "flying", garage: true, emoji: "🚁", color: "#0284c7", anim: "fly", sound: "whoosh", type: "wins", need: 3, rule: "Win 3 games" },
    { id: "aeroplane", name: "Aeroplane", category: "flying", garage: true, emoji: "✈️", color: "#3b82f6", anim: "fly", sound: "whoosh", type: "spellingWins", need: 1, rule: "Win 1 Spelling Race" },
    { id: "hot_air_balloon", name: "Hot Air Balloon", category: "flying", garage: true, emoji: "🎈", color: "#ec4899", anim: "fly", sound: "chime", type: "practice", need: 10, rule: "Solve 10 practice sums" },
    { id: "small_plane", name: "Sky Glider", category: "flying", garage: true, emoji: "🛩️", color: "#06b6d4", anim: "fly", sound: "whoosh", type: "games", need: 8, rule: "Play 8 games" },
    { id: "paraglider", name: "Rainbow Kite", category: "flying", garage: false, emoji: "🪁", color: "#a855f7", anim: "fly", sound: "chime", type: "spellingWins", need: 3, rule: "Win 3 Spelling Races" },
    { id: "ufo", name: "Friendly UFO", category: "flying", garage: true, emoji: "🛸", color: "#14b8a6", anim: "spin", sound: "chime", type: "gkWins", need: 3, rule: "Win 3 GK Battles" },
    { id: "space_rocket", name: "Space Rocket", category: "flying", garage: true, emoji: "🚀", color: "#6366f1", anim: "launch", sound: "whoosh", type: "wins", need: 15, rule: "Win 15 games" },
    { id: "space_shuttle", name: "Space Shuttle", category: "flying", garage: true, emoji: "🛰️", color: "#4f46e5", anim: "launch", sound: "whoosh", type: "wins", need: 30, rule: "Win 30 games" },

    // ── Animals (12) ──
    { id: "rabbit", name: "Speedy Rabbit", category: "animals", garage: false, emoji: "🐇", color: "#f43f5e", anim: "bounce", sound: "chime", type: "spellingWins", need: 2, rule: "Win 2 Spelling Races" },
    { id: "turtle", name: "Mighty Tortoise", category: "animals", garage: false, emoji: "🐢", color: "#16a34a", anim: "drive", sound: "chug", type: "games", need: 4, rule: "Play 4 games" },
    { id: "puppy", name: "Happy Puppy", category: "animals", garage: false, emoji: "🐶", color: "#d97706", anim: "bounce", sound: "chime", type: "wins", need: 2, rule: "Win 2 games" },
    { id: "panda", name: "Cute Panda", category: "animals", garage: false, emoji: "🐼", color: "#475569", anim: "rock", sound: "chime", type: "practice", need: 3, rule: "Solve 3 practice sums" },
    { id: "elephant", name: "Elephant", category: "animals", garage: false, emoji: "🐘", color: "#64748b", anim: "rock", sound: "chug", type: "mathWins", need: 3, rule: "Win 3 Math Battles" },
    { id: "tiger", name: "Brave Tiger", category: "animals", garage: false, emoji: "🐯", color: "#ea580c", anim: "bounce", sound: "roar", type: "wins", need: 6, rule: "Win 6 games" },
    { id: "lion", name: "Royal Lion", category: "animals", garage: false, emoji: "🦁", color: "#ca8a04", anim: "bounce", sound: "roar", type: "wins", need: 8, rule: "Win 8 games" },
    { id: "dinosaur", name: "Dinosaur", category: "animals", garage: false, emoji: "🦖", color: "#15803d", anim: "bounce", sound: "roar", type: "wins", need: 10, rule: "Win 10 games" },
    { id: "dolphin", name: "Dolphin", category: "animals", garage: false, emoji: "🐬", color: "#0284c7", anim: "fly", sound: "chime", type: "gkWins", need: 5, rule: "Win 5 GK Battles" },
    { id: "giraffe", name: "Tall Giraffe", category: "animals", garage: false, emoji: "🦒", color: "#d97706", anim: "rock", sound: "chime", type: "practice", need: 20, rule: "Solve 20 practice sums" },
    { id: "unicorn", name: "Magic Unicorn", category: "animals", garage: false, emoji: "🦄", color: "#c026d3", anim: "glow", sound: "chime", type: "wins", need: 12, rule: "Win 12 games" },
    { id: "dragon", name: "Star Dragon", category: "animals", garage: false, emoji: "🐉", color: "#dc2626", anim: "fly", sound: "roar", type: "wins", need: 40, rule: "Win 40 games" },

    // ── Other Toys & Achievements (12) ──
    { id: "teddy_bear", name: "Teddy Bear", category: "other", garage: false, emoji: "🧸", color: "#b45309", anim: "rock", sound: "chime", type: "games", need: 3, rule: "Play 3 games" },
    { id: "football", name: "Football", category: "other", garage: false, emoji: "⚽", color: "#0f172a", anim: "spin", sound: "chime", type: "games", need: 5, rule: "Play 5 games" },
    { id: "cricket_bat", name: "Cricket Bat", category: "other", garage: false, emoji: "🏏", color: "#0284c7", anim: "rock", sound: "chug", type: "mathWins", need: 2, rule: "Win 2 Math Battles" },
    { id: "bicycle", name: "Bicycle", category: "other", garage: true, emoji: "🚲", color: "#10b981", anim: "drive", sound: "chime", type: "practice", need: 8, rule: "Solve 8 practice sums" },
    { id: "robot", name: "Robot", category: "other", garage: false, emoji: "🤖", color: "#2563eb", anim: "bounce", sound: "whoosh", type: "wins", need: 5, rule: "Win 5 games" },
    { id: "toy_train", name: "Toy Train", category: "other", garage: true, emoji: "🚂", color: "#dc2626", anim: "drive", sound: "chug", type: "games", need: 10, rule: "Play 10 games" },
    { id: "pirate_ship", name: "Pirate Ship", category: "other", garage: true, emoji: "⛵", color: "#0369a1", anim: "rock", sound: "whoosh", type: "gkWins", need: 2, rule: "Win 2 GK Battles" },
    { id: "toy_submarine", name: "Toy Submarine", category: "other", garage: true, emoji: "🛥️", color: "#0891b2", anim: "drive", sound: "whoosh", type: "spellingWins", need: 5, rule: "Win 5 Spelling Races" },
    { id: "castle", name: "Magic Castle", category: "other", garage: false, emoji: "🏰", color: "#8b5cf6", anim: "glow", sound: "chime", type: "wins", need: 18, rule: "Win 18 games" },
    { id: "guitar", name: "Mini Guitar", category: "other", garage: false, emoji: "🎸", color: "#e11d48", anim: "rock", sound: "chime", type: "practice", need: 15, rule: "Solve 15 practice sums" },
    { id: "crown", name: "Champion Crown", category: "other", garage: false, emoji: "👑", color: "#eab308", anim: "glow", sound: "chime", type: "wins", need: 25, rule: "Win 25 games" },
    { id: "golden_trophy", name: "Golden Trophy", category: "other", garage: false, emoji: "🏆", color: "#f59e0b", anim: "glow", sound: "chime", type: "wins", need: 50, rule: "Win 50 games" },
  ];

  function createEmptyTeam() {
    return { wins: 0, games: 0, unlocked: [] };
  }

  function defaultState() {
    return {
      totalWins: 0,
      totalGames: 0,
      mathWins: 0,
      spellingWins: 0,
      gkWins: 0,
      practice: 0,
      unlocked: [],
      teams: {
        blue: createEmptyTeam(),
        red: createEmptyTeam(),
      },
      grantedMatchIds: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [],
        grantedMatchIds: Array.isArray(parsed.grantedMatchIds) ? parsed.grantedMatchIds : [],
        teams: {
          blue: { ...createEmptyTeam(), ...(parsed.teams && parsed.teams.blue) },
          red: { ...createEmptyTeam(), ...(parsed.teams && parsed.teams.red) },
        },
      };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function getMetric(st, type) {
    if (type === "wins") return st.totalWins || 0;
    if (type === "games") return st.totalGames || 0;
    if (type === "mathWins") return st.mathWins || 0;
    if (type === "spellingWins") return st.spellingWins || 0;
    if (type === "gkWins") return st.gkWins || 0;
    if (type === "practice") return st.practice || 0;
    return 0;
  }

  function playToySound(kind) {
    if (window.soundEngine && window.soundEngine.enabled === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = (window.soundEngine && window.soundEngine.ctx) || new AC();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const tone = (f1, f2, type, dur, delay, vol) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now + delay);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };
      if (kind === "honk") {
        tone(440, 440, "triangle", 0.12, 0, 0.12);
        tone(523, 523, "triangle", 0.14, 0.15, 0.12);
      } else if (kind === "whoosh") {
        tone(220, 780, "sine", 0.28, 0, 0.11);
      } else if (kind === "roar") {
        tone(180, 95, "sawtooth", 0.28, 0, 0.09);
      } else if (kind === "chug") {
        tone(240, 300, "triangle", 0.12, 0, 0.1);
        tone(280, 340, "triangle", 0.12, 0.14, 0.1);
      } else {
        tone(523.25, 523.25, "triangle", 0.14, 0, 0.11);
        tone(659.25, 659.25, "triangle", 0.14, 0.08, 0.11);
        tone(783.99, 783.99, "triangle", 0.22, 0.16, 0.12);
      }
    } catch (_) {}
  }

  function unlockCheck(st, winnerTeam) {
    const newlyUnlocked = [];
    for (const toy of TOYS) {
      const val = getMetric(st, toy.type);
      if (val >= toy.need && !st.unlocked.includes(toy.id)) {
        st.unlocked.push(toy.id);
        newlyUnlocked.push(toy);
      }
      if ((winnerTeam === "blue" || winnerTeam === "red") && !st.teams[winnerTeam].unlocked.includes(toy.id)) {
        const teamWinOk = toy.type === "wins" && st.teams[winnerTeam].wins >= toy.need;
        const teamGameOk = toy.type === "games" && st.teams[winnerTeam].games >= toy.need;
        if (teamWinOk || teamGameOk || st.unlocked.includes(toy.id)) {
          st.teams[winnerTeam].unlocked.push(toy.id);
        }
      }
    }
    return newlyUnlocked;
  }

  function getNextReward(st) {
    const lockedWins = TOYS.filter((t) => t.type === "wins" && !st.unlocked.includes(t.id))
      .sort((a, b) => a.need - b.need);
    if (lockedWins.length) return { toy: lockedWins[0], current: st.totalWins, need: lockedWins[0].need };
    const anyLocked = TOYS.find((t) => !st.unlocked.includes(t.id));
    if (!anyLocked) return null;
    return { toy: anyLocked, current: getMetric(st, anyLocked.type), need: anyLocked.need };
  }

  function triggerToyAnim(el, toy) {
    if (!el || !toy) return;
    el.classList.remove("kp-anim-drive", "kp-anim-fly", "kp-anim-bounce", "kp-anim-spin", "kp-anim-launch", "kp-anim-rock", "kp-anim-glow");
    void el.offsetWidth;
    el.classList.add(`kp-anim-${toy.anim}`);
    playToySound(toy.sound);
    if (window.KiddoVoice && typeof window.KiddoVoice.speak === "function") {
      window.KiddoVoice.speak(toy.name + "!", { lang: "en" });
    }
    setTimeout(() => {
      el.classList.remove(`kp-anim-${toy.anim}`);
    }, 950);
  }

  function spawnModalConfetti(host) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#fde047", "#3b82f6", "#ef4444", "#22c55e", "#ec4899", "#a855f7"];
    const box = document.createElement("div");
    box.className = "kp-vr-confetti";
    for (let i = 0; i < 34; i++) {
      const piece = document.createElement("span");
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.animationDuration = `${1.9 + Math.random() * 1.1}s`;
      box.appendChild(piece);
    }
    host.appendChild(box);
    setTimeout(() => box.remove(), 3400);
  }

  const api = {
    TOYS,
    getState: loadState,

    generateMatchId(prefix) {
      return `${prefix || "match"}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    },

    recordLearning(kind) {
      const st = loadState();
      if (kind === "practice") st.practice = (st.practice || 0) + 1;
      const fresh = unlockCheck(st, null);
      saveState(st);
      if (fresh.length) {
        this._showMiniToast(fresh[0]);
      }
      return fresh;
    },

    _showMiniToast(toy) {
      const existing = document.getElementById("kpToyMiniToast");
      if (existing) existing.remove();
      const el = document.createElement("button");
      el.type = "button";
      el.id = "kpToyMiniToast";
      el.className = "kp-toy-toast";
      el.innerHTML = `<span class="kp-toy-toast-ico">${toy.emoji}</span><span><strong>New Toy Unlocked!</strong><br>${toy.name}</span>`;
      el.addEventListener("click", () => { window.location.href = "/#my-toy-collection"; });
      document.body.appendChild(el);
      playToySound("chime");
      setTimeout(() => el.remove(), 4200);
    },

    recordVictory(opts = {}) {
      const matchId = opts.matchId || this.generateMatchId(opts.gameType || "game");
      const winner = opts.winner === "blue" || opts.winner === "red" ? opts.winner : "tie";
      const blueName = opts.blueName || "Blue Team";
      const redName = opts.redName || "Red Team";
      const st = loadState();

      let newlyUnlocked = [];
      const alreadyGranted = st.grantedMatchIds.includes(matchId);

      if (!alreadyGranted) {
        st.grantedMatchIds.push(matchId);
        if (st.grantedMatchIds.length > 60) st.grantedMatchIds.shift();

        st.totalGames += 1;
        st.teams.blue.games += 1;
        st.teams.red.games += 1;

        if (winner === "blue" || winner === "red") {
          st.totalWins += 1;
          st.teams[winner].wins += 1;
          if (opts.gameType === "math") st.mathWins += 1;
          if (opts.gameType === "spelling") st.spellingWins += 1;
          if (opts.gameType === "gk") st.gkWins += 1;
        }
        newlyUnlocked = unlockCheck(st, winner);
        saveState(st);
      }

      // Show joyful celebration modal even if refreshed (without granting duplicate rewards!)
      this.showVictoryCelebration({
        winner,
        blueName,
        redName,
        blueScore: opts.blueScore,
        redScore: opts.redScore,
        newlyUnlocked,
        state: st,
        onPlayAgain: opts.onPlayAgain,
      });

      return { state: st, newlyUnlocked, duplicate: alreadyGranted };
    },

    showVictoryCelebration(info) {
      const existing = document.getElementById(MODAL_ID);
      if (existing) existing.remove();

      const st = info.state || loadState();
      const winner = info.winner;
      const isTie = winner === "tie";
      const winName = winner === "blue" ? info.blueName : (winner === "red" ? info.redName : "Both Teams");
      const loserName = winner === "blue" ? info.redName : info.blueName;
      const themeClass = isTie ? "is-tie" : `is-${winner}`;
      const rewardToy = info.newlyUnlocked && info.newlyUnlocked.length ? info.newlyUnlocked[0] : null;
      const nextInfo = getNextReward(st);
      const pct = nextInfo ? Math.min(100, Math.round((nextInfo.current / nextInfo.need) * 100)) : 100;

      const modal = document.createElement("div");
      modal.id = MODAL_ID;
      modal.className = `kp-vr-overlay ${themeClass}`;
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "kpVrTitle");

      const scoreHtml = (typeof info.blueScore === "number" && typeof info.redScore === "number")
        ? `<div class="kp-vr-scores">
             <span class="kp-vr-sc is-blue">🔵 ${info.blueName}: <strong>${info.blueScore}</strong></span>
             <span class="kp-vr-sc is-red">🔴 ${info.redName}: <strong>${info.redScore}</strong></span>
           </div>`
        : "";

      const toyHtml = rewardToy
        ? `<div class="kp-vr-reward-box">
             <span class="kp-vr-new-tag">🎁 NEW TOY UNLOCKED!</span>
             <button type="button" class="kp-vr-toy-btn" id="kpVrToyBtn" aria-label="Tap ${rewardToy.name}">
               <span class="kp-vr-toy-emoji">${rewardToy.emoji}</span>
             </button>
             <strong class="kp-vr-toy-name">${rewardToy.name}</strong>
             <span class="kp-vr-tap-tip">Tap your toy to play!</span>
           </div>`
        : `<div class="kp-vr-reward-box is-progress">
             <span class="kp-vr-new-tag">⭐ VICTORY BADGE EARNED!</span>
             <div class="kp-vr-next-row">
               <span>Next toy: <strong>${nextInfo ? nextInfo.toy.emoji + " " + nextInfo.toy.name : "All 42 Collected! 🏆"}</strong></span>
               <span>${nextInfo ? `${nextInfo.current} / ${nextInfo.need}` : "100%"}</span>
             </div>
             <div class="kp-vr-bar"><i style="width:${pct}%"></i></div>
           </div>`;

      const cheerLine = isTie
        ? "Great teamwork! Both teams earned participation stars!"
        : `Great try, ${loserName}! You earned a Learning Star!`;

      modal.innerHTML = `
        <div class="kp-vr-card">
          <div class="kp-vr-trophy" aria-hidden="true">${isTie ? "🤝" : "🏆"}</div>
          <h2 id="kpVrTitle" class="kp-vr-title">${isTie ? "It's a Tie!" : `${winName} Wins!`}</h2>
          ${scoreHtml}
          ${toyHtml}
          <p class="kp-vr-encourage">${cheerLine}</p>
          <div class="kp-vr-actions">
            <button type="button" class="kp-vr-btn primary" id="kpVrPlayAgain">🔄 Play Again</button>
            <a href="/#my-toy-collection" class="kp-vr-btn gold" id="kpVrCollection">🎁 My Collection</a>
            <a href="/#more-games" class="kp-vr-btn light" id="kpVrGames">← Back to Games</a>
          </div>
        </div>
      `;

      document.body.appendChild(modal);
      spawnModalConfetti(modal);
      playToySound("chime");

      // Sweet congratulatory Indian Neural Voice (chains studio MP3 clips seamlessly)
      if (window.KiddoVoice && typeof window.KiddoVoice.speakSequence === "function") {
        let parts;
        if (isTie) {
          parts = rewardToy
            ? [
                { text: "It's a tie! Congratulations to both teams!", lang: "en", pauseMs: 140 },
                { text: "You unlocked a", lang: "en", pauseMs: 80 },
                { text: `${rewardToy.name}!`, lang: "en", pauseMs: 160 },
                { text: "Well done, little champions!", lang: "en", pauseMs: 0 },
              ]
            : [{ text: "It's a tie! Well done, both teams! You are doing really well!", lang: "en", pauseMs: 0 }];
        } else if (rewardToy) {
          parts = [
            { text: `Congratulations, ${winName}!`, lang: "en", pauseMs: 140 },
            { text: "You won a beautiful", lang: "en", pauseMs: 80 },
            { text: `${rewardToy.name}!`, lang: "en", pauseMs: 160 },
            { text: "Well done, little champions!", lang: "en", pauseMs: 0 },
          ];
        } else {
          parts = [
            { text: `Congratulations, ${winName}!`, lang: "en", pauseMs: 140 },
            { text: "You are the winner! Very good, keep going!", lang: "en", pauseMs: 0 },
          ];
        }
        setTimeout(() => window.KiddoVoice.speakSequence(parts, { lang: "en", chime: "happy" }), 260);
      } else if (window.KiddoVoice && typeof window.KiddoVoice.speak === "function") {
        const msg = isTie
          ? `It's a tie! Well done, both teams!`
          : `Congratulations, ${winName}! Well done, little champions!`;
        setTimeout(() => window.KiddoVoice.speak(msg, { lang: "en" }), 260);
      }

      const toyBtn = modal.querySelector("#kpVrToyBtn");
      if (toyBtn && rewardToy) {
        toyBtn.addEventListener("click", () => triggerToyAnim(toyBtn.querySelector(".kp-vr-toy-emoji"), rewardToy));
      }

      const playAgainBtn = modal.querySelector("#kpVrPlayAgain");
      if (playAgainBtn) {
        playAgainBtn.addEventListener("click", () => {
          modal.remove();
          if (typeof info.onPlayAgain === "function") info.onPlayAgain();
          else window.location.reload();
        });
      }

      const colLink = modal.querySelector("#kpVrCollection");
      const gamesLink = modal.querySelector("#kpVrGames");
      [colLink, gamesLink].forEach((a) => {
        if (!a) return;
        a.addEventListener("click", (e) => {
          if (window.KiddoLandscape) {
            e.preventDefault();
            window.KiddoLandscape.exit(a.getAttribute("href"));
          }
        });
      });
    },

    // ── Render Homepage "My Toy Collection" & "My Virtual Garage" ─────
    renderCollectionSection(mountId) {
      const mount = document.getElementById(mountId || "kpToyCollectionMount");
      if (!mount) return;

      let activeTab = "all"; // all | garage | vehicles | flying | animals | other
      let activeTeam = "all"; // all | blue | red
      let selectedGarageToyId = null;

      const draw = () => {
        const st = loadState();
        const unlockedSet = new Set(
          activeTeam === "blue"
            ? st.teams.blue.unlocked
            : (activeTeam === "red" ? st.teams.red.unlocked : st.unlocked)
        );
        const totalUnlocked = unlockedSet.size;
        const nextInfo = getNextReward(st);
        const pct = nextInfo ? Math.min(100, Math.round((nextInfo.current / nextInfo.need) * 100)) : 100;

        let list = TOYS;
        if (activeTab === "garage") list = TOYS.filter((t) => t.garage);
        else if (activeTab !== "all") list = TOYS.filter((t) => t.category === activeTab);

        const garageToys = TOYS.filter((t) => t.garage && unlockedSet.has(t.id));
        const activeVehicle = garageToys.find((t) => t.id === selectedGarageToyId) || garageToys[0] || null;

        const garageStageHtml = activeTab === "garage"
          ? `<div class="kp-garage-stage">
               <div class="kp-garage-bay">
                 <div class="kp-garage-sky"></div>
                 <div class="kp-garage-road"></div>
                 ${activeVehicle
                   ? `<button type="button" class="kp-garage-hero" id="kpGaragePlayBtn" aria-label="Play with ${activeVehicle.name}">
                        <span class="kp-garage-emoji" id="kpGarageEmoji">${activeVehicle.emoji}</span>
                        <span class="kp-garage-label">${activeVehicle.name}</span>
                        <span class="kp-garage-tap">Tap to ${activeVehicle.anim === "launch" ? "Launch!" : (activeVehicle.anim === "fly" ? "Fly!" : "Drive!")}</span>
                      </button>`
                   : `<div class="kp-garage-empty">Win 1 game to park your first <strong>🏎️ Racing Car</strong> in the garage!</div>`
                 }
               </div>
             </div>`
          : "";

        mount.innerHTML = `
          <div class="kp-tc-head">
            <div>
              <h2 class="lc-section-title" style="margin:0;">🎁 My Toy Collection</h2>
              <p class="kp-tc-sub">Win matches and solve sums to collect all ${TOYS.length} toys!</p>
            </div>
            <div class="kp-tc-team-pills" role="group" aria-label="View rewards by team">
              <button type="button" class="kp-tc-tpill ${activeTeam === "all" ? "is-active" : ""}" data-team="all">All</button>
              <button type="button" class="kp-tc-tpill is-blue ${activeTeam === "blue" ? "is-active" : ""}" data-team="blue">🔵 Blue (${st.teams.blue.wins})</button>
              <button type="button" class="kp-tc-tpill is-red ${activeTeam === "red" ? "is-active" : ""}" data-team="red">🔴 Red (${st.teams.red.wins})</button>
            </div>
          </div>

          <div class="kp-tc-stats">
            <div class="kp-tc-stat"><strong>${totalUnlocked} / ${TOYS.length}</strong><span>Toys Collected</span></div>
            <div class="kp-tc-stat"><strong>${st.totalWins}</strong><span>Total Victories</span></div>
            <div class="kp-tc-stat"><strong>${st.practice || 0}</strong><span>Practice Solved</span></div>
            <div class="kp-tc-stat is-next">
              <div class="kp-tc-next-line">
                <span>Next: <strong>${nextInfo ? `${nextInfo.toy.emoji} ${nextInfo.toy.name}` : "All Collected! 🏆"}</strong></span>
                <small>${nextInfo ? `${nextInfo.current}/${nextInfo.need}` : "100%"}</small>
              </div>
              <div class="kp-vr-bar"><i style="width:${pct}%"></i></div>
            </div>
          </div>

          <div class="kp-tc-tabs" role="tablist" aria-label="Toy categories">
            <button type="button" class="kp-tc-tab ${activeTab === "all" ? "is-active" : ""}" data-tab="all">🌟 All (${TOYS.length})</button>
            <button type="button" class="kp-tc-tab is-garage ${activeTab === "garage" ? "is-active" : ""}" data-tab="garage">🚗 My Garage</button>
            <button type="button" class="kp-tc-tab ${activeTab === "vehicles" ? "is-active" : ""}" data-tab="vehicles">🏎️ Vehicles</button>
            <button type="button" class="kp-tc-tab ${activeTab === "flying" ? "is-active" : ""}" data-tab="flying">🚀 Flying</button>
            <button type="button" class="kp-tc-tab ${activeTab === "animals" ? "is-active" : ""}" data-tab="animals">🦖 Animals</button>
            <button type="button" class="kp-tc-tab ${activeTab === "other" ? "is-active" : ""}" data-tab="other">🤖 Other Toys</button>
          </div>

          ${garageStageHtml}

          <div class="kp-tc-grid">
            ${list.map((toy) => {
              const unlocked = unlockedSet.has(toy.id);
              const selected = activeTab === "garage" && activeVehicle && activeVehicle.id === toy.id;
              return `
                <button type="button" class="kp-toy-card ${unlocked ? "is-unlocked" : "is-locked"} ${selected ? "is-selected" : ""}" data-toy-id="${toy.id}" style="--toy-accent:${toy.color}">
                  <span class="kp-toy-emoji">${toy.emoji}</span>
                  <strong class="kp-toy-name">${toy.name}</strong>
                  <span class="kp-toy-rule">${unlocked ? "Tap to play!" : `🔒 ${toy.rule}`}</span>
                </button>
              `;
            }).join("")}
          </div>
        `;

        mount.querySelectorAll("[data-team]").forEach((b) => {
          b.addEventListener("click", () => {
            activeTeam = b.dataset.team;
            draw();
          });
        });
        mount.querySelectorAll("[data-tab]").forEach((b) => {
          b.addEventListener("click", () => {
            activeTab = b.dataset.tab;
            draw();
          });
        });
        mount.querySelectorAll(".kp-toy-card").forEach((card) => {
          card.addEventListener("click", () => {
            const toy = TOYS.find((t) => t.id === card.dataset.toyId);
            if (!toy) return;
            if (!unlockedSet.has(toy.id)) {
              if (window.KiddoVoice) {
                window.KiddoVoice.speak(`${toy.name}. ${toy.rule} to unlock!`, { lang: "en" });
              }
              return;
            }
            if (activeTab === "garage") {
              selectedGarageToyId = toy.id;
              draw();
              const heroEmoji = document.getElementById("kpGarageEmoji");
              if (heroEmoji) triggerToyAnim(heroEmoji, toy);
            } else {
              triggerToyAnim(card.querySelector(".kp-toy-emoji"), toy);
            }
          });
        });
        const garagePlayBtn = document.getElementById("kpGaragePlayBtn");
        if (garagePlayBtn && activeVehicle) {
          garagePlayBtn.addEventListener("click", () => {
            triggerToyAnim(document.getElementById("kpGarageEmoji"), activeVehicle);
          });
        }
      };

      draw();
    },
  };

  window.KiddoRewards = api;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => api.renderCollectionSection("kpToyCollectionMount"));
  } else {
    api.renderCollectionSection("kpToyCollectionMount");
  }
})();
