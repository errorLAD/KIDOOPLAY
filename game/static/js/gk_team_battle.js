/**
 * GK Team Battle – Two-Team General Knowledge Challenge (Ages 2–12)
 * - Immediate cartoon punch animation on EVERY correct answer (Blue→Red / Red→Blue)
 * - Strict 5-second answer timer with auto-timeout & turn switching
 * - Duplicate-click & late-answer protection via questionToken + locked flag
 * - Zero duplicate questions per match + sudden-death Tie-Breaker round
 */
(function () {
  "use strict";

  const BANK = window.GK_TEAM_BATTLE_DATA || { easy: [], medium: [], advanced: [] };
  const POINTS_PER_CORRECT = 10;
  const QUESTION_SECONDS = 5;
  const PUNCH_DURATION_MS = 1150;
  const WRONG_ADVANCE_MS = 1600;
  const TIMEOUT_ADVANCE_MS = 1400;

  const state = {
    level: "medium", // easy | medium | advanced
    totalQuestions: 10,
    redName: "Team Red",
    blueName: "Team Blue",
    scores: { red: 0, blue: 0 },
    correct: { red: 0, blue: 0 },
    wrong: { red: 0, blue: 0 },
    deck: [],
    usedSet: new Set(),
    qIndex: 0,
    activeTeam: "red",
    locked: false,
    questionToken: 0,
    timeLeft: QUESTION_SECONDS,
    timerInterval: null,
    timerDeadline: 0,
    pausedRemainingMs: null,
    pausedByOrientation: false,
    advanceTimeout: null,
    punchRunning: false,
    tieBreaker: false,
    tbAnswers: { red: null, blue: null },
    matchId: "",
  };

  const el = {};
  const qs = (id) => document.getElementById(id);

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function isSoundOn() {
    if (window.soundEngine && typeof window.soundEngine.enabled === "boolean") {
      return window.soundEngine.enabled;
    }
    return true;
  }

  function syncSoundUi() {
    const on = isSoundOn();
    el.soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    el.soundIco.textContent = on ? "🔊" : "🔇";
    el.soundLbl.textContent = on ? "Sound On" : "Sound Off";
  }

  function playCorrectSfx() {
    if (!isSoundOn() || !window.soundEngine) return;
    window.soundEngine.playCorrect();
  }

  function playWrongSfx() {
    if (!isSoundOn() || !window.soundEngine) return;
    window.soundEngine.playWrong();
  }

  function playTickSfx() {
    if (!isSoundOn() || !window.soundEngine) return;
    window.soundEngine.playTick();
  }

  function playTapSfx() {
    if (!isSoundOn() || !window.soundEngine) return;
    window.soundEngine.playKeyTap();
  }

  function clearQuestionTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function clearAdvanceTimer() {
    if (state.advanceTimeout) {
      clearTimeout(state.advanceTimeout);
      state.advanceTimeout = null;
    }
  }

  function clearAllTimers() {
    clearQuestionTimer();
    clearAdvanceTimer();
  }

  function showScreen(name) {
    clearAllTimers();
    el.screenSetup.classList.toggle("active", name === "setup");
    el.screenPlay.classList.toggle("active", name === "play");
    el.screenResult.classList.toggle("active", name === "result");
    el.setupBtn.hidden = name === "setup";
    const playing = name === "play";
    document.body.classList.toggle("kp-gk-playing", playing);
    if (window.KiddoLandscape) {
      if (!playing && window.KiddoLandscape.active) {
        window.KiddoLandscape.endSession({ exitFullscreen: name === "setup" });
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildDeck() {
    const pool = BANK[state.level] || BANK.medium;
    const shuffled = shuffle(pool);
    const chosen = shuffled.slice(0, Math.min(state.totalQuestions, shuffled.length));
    state.deck = chosen;
    state.usedSet = new Set(chosen.map((q) => q.q));
  }

  function pickFreshTieBreakerQ() {
    const pool = BANK[state.level] || BANK.medium;
    const unused = pool.filter((q) => !state.usedSet.has(q.q));
    const chosen = unused.length
      ? unused[Math.floor(Math.random() * unused.length)]
      : pool[Math.floor(Math.random() * pool.length)];
    state.usedSet.add(chosen.q);
    return chosen;
  }

  function updateScoreboards() {
    el.redLabel.textContent = state.redName;
    el.blueLabel.textContent = state.blueName;
    el.redScore.textContent = String(state.scores.red);
    el.blueScore.textContent = String(state.scores.blue);
    el.redCorrect.textContent = String(state.correct.red);
    el.redWrong.textContent = String(state.wrong.red);
    el.blueCorrect.textContent = String(state.correct.blue);
    el.blueWrong.textContent = String(state.wrong.blue);

    const isRed = state.activeTeam === "red";
    el.redPanel.classList.toggle("active-turn", isRed);
    el.bluePanel.classList.toggle("active-turn", !isRed);
    el.redTurnTag.textContent = isRed ? "YOUR TURN" : "WAITING";
    el.blueTurnTag.textContent = !isRed ? "YOUR TURN" : "WAITING";

    el.turnBanner.className = `gk-turn-banner ${isRed ? "is-red" : "is-blue"}`;
    const activeName = isRed ? state.redName : state.blueName;
    el.turnText.textContent = `${state.tieBreaker ? "⚡ TIE-BREAKER • " : ""}${isRed ? "🔴" : "🔵"} ${activeName}'s Turn!`;
  }

  function updateCountdownUi(secondsFloat) {
    const shown = Math.max(0, Math.ceil(secondsFloat));
    el.countdownNum.textContent = String(shown);
    const pct = Math.max(0, Math.min(100, (secondsFloat / QUESTION_SECONDS) * 100));
    el.timerBar.style.width = `${pct}%`;
    const urgent = shown <= 2 && shown > 0;
    el.countdown.classList.toggle("urgent", urgent || shown === 0);
    el.timerBar.classList.toggle("urgent", urgent || shown === 0);
  }

  function startQuestionTimer(token, resumeMs) {
    clearQuestionTimer();
    const durationMs = (typeof resumeMs === "number" && resumeMs > 0)
      ? Math.min(QUESTION_SECONDS * 1000, resumeMs)
      : QUESTION_SECONDS * 1000;
    state.timeLeft = durationMs / 1000;
    state.pausedRemainingMs = null;
    state.timerDeadline = Date.now() + durationMs;
    let lastTickedSecond = Math.ceil(state.timeLeft);
    updateCountdownUi(state.timeLeft);

    if (state.pausedByOrientation) {
      state.pausedRemainingMs = durationMs;
      return;
    }

    state.timerInterval = setInterval(() => {
      if (token !== state.questionToken || state.locked || state.pausedByOrientation) {
        clearQuestionTimer();
        return;
      }
      const remainingMs = state.timerDeadline - Date.now();
      const remainingSec = remainingMs / 1000;

      if (remainingMs <= 0) {
        clearQuestionTimer();
        updateCountdownUi(0);
        handleTimeout(token);
        return;
      }

      const whole = Math.ceil(remainingSec);
      if (whole < lastTickedSecond) {
        lastTickedSecond = whole;
        if (whole <= 3 && whole >= 1) playTickSfx();
      }
      updateCountdownUi(remainingSec);
    }, 60);
  }

  function pauseForOrientation() {
    if (!el.screenPlay || !el.screenPlay.classList.contains("active")) return;
    state.pausedByOrientation = true;
    if (!state.locked && state.timerInterval) {
      state.pausedRemainingMs = Math.max(200, state.timerDeadline - Date.now());
      clearQuestionTimer();
    }
    clearAdvanceTimer();
  }

  function resumeFromOrientation() {
    if (!state.pausedByOrientation) return;
    state.pausedByOrientation = false;
    if (!el.screenPlay || !el.screenPlay.classList.contains("active")) return;
    if (!state.locked) {
      const rem = state.pausedRemainingMs;
      state.pausedRemainingMs = null;
      startQuestionTimer(state.questionToken, rem);
    } else if (!state.punchRunning && el.feedbackBox && !el.feedbackBox.hidden) {
      const token = state.questionToken;
      state.advanceTimeout = setTimeout(() => {
        if (token === state.questionToken) advanceTurn();
      }, 900);
    }
  }

  function lockOptionButtons(highlightCorrect) {
    const buttons = Array.from(el.optionsGrid.querySelectorAll(".gk-opt-btn"));
    buttons.forEach((b) => {
      b.disabled = true;
      if (highlightCorrect && b.dataset.correct === "true") {
        b.classList.add("is-correct");
      }
    });
  }

  function startMatch() {
    clearAllTimers();
    state.redName = (el.redNameInput.value || "").trim() || "Team Red";
    state.blueName = (el.blueNameInput.value || "").trim() || "Team Blue";
    state.scores = { red: 0, blue: 0 };
    state.correct = { red: 0, blue: 0 };
    state.wrong = { red: 0, blue: 0 };
    state.qIndex = 0;
    state.activeTeam = "red";
    state.locked = false;
    state.punchRunning = false;
    state.tieBreaker = false;
    state.tbAnswers = { red: null, blue: null };
    state.matchId = window.KiddoRewards ? window.KiddoRewards.generateMatchId("gk") : `gk_${Date.now()}`;

    buildDeck();
    updateScoreboards();
    showScreen("play");
    renderQuestion();
  }

  function startTieBreaker() {
    clearAllTimers();
    state.tieBreaker = true;
    state.activeTeam = "red";
    state.tbAnswers = { red: null, blue: null };
    state.currentTbQ = pickFreshTieBreakerQ();
    state.locked = false;
    state.punchRunning = false;
    updateScoreboards();
    showScreen("play");
    renderQuestion();
  }

  function getCurrentQuestion() {
    if (state.tieBreaker) return state.currentTbQ;
    return state.deck[state.qIndex];
  }

  function renderQuestion() {
    clearAllTimers();
    state.questionToken += 1;
    const token = state.questionToken;
    const q = getCurrentQuestion();
    if (!q) {
      finishMatch();
      return;
    }

    state.locked = false;
    state.punchRunning = false;
    el.feedbackBox.hidden = true;
    el.feedbackBox.className = "gk-feedback";

    if (state.tieBreaker) {
      el.progressText.textContent = "⚡ Tie-Breaker!";
      el.progressFill.style.width = "100%";
    } else {
      el.progressText.textContent = `Question ${state.qIndex + 1} of ${state.deck.length}`;
      el.progressFill.style.width = `${Math.round(((state.qIndex + 1) / state.deck.length) * 100)}%`;
    }
    el.categoryPill.textContent = q.c || "General";
    el.questionText.textContent = q.q;

    const wrapped = q.o.map((label, idx) => ({ label, isCorrect: idx === q.a }));
    const shuffledOpts = shuffle(wrapped);
    const letters = ["A", "B", "C", "D"];

    el.optionsGrid.innerHTML = "";
    shuffledOpts.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gk-opt-btn";
      btn.dataset.correct = opt.isCorrect ? "true" : "false";
      btn.innerHTML = `<span class="gk-opt-letter">${letters[i]}</span><span class="gk-opt-text"></span>`;
      btn.querySelector(".gk-opt-text").textContent = opt.label;
      btn.addEventListener("click", () => handleAnswer(btn, opt.isCorrect, q, token));
      el.optionsGrid.appendChild(btn);
    });

    // Start the strict 5-second timer immediately
    startQuestionTimer(token);
  }

  function setNextButtonLabel() {
    if (state.tieBreaker) {
      el.nextBtn.textContent = state.activeTeam === "red"
        ? `🔵 ${state.blueName}'s Tie-Breaker →`
        : "See Tie-Breaker Result 🏆";
    } else if (state.qIndex + 1 >= state.deck.length) {
      el.nextBtn.textContent = "See Winner! 🏆";
    } else {
      const nextTeamName = state.activeTeam === "red" ? state.blueName : state.redName;
      el.nextBtn.textContent = `Next: ${nextTeamName} →`;
    }
  }

  function handleAnswer(clickedBtn, isCorrect, q, token) {
    // Reject duplicate clicks or late answers after timer expiration
    if (state.locked || token !== state.questionToken || Date.now() > state.timerDeadline) {
      return;
    }
    state.locked = true;
    clearQuestionTimer();
    lockOptionButtons(true);

    const team = state.activeTeam;
    const teamName = team === "red" ? state.redName : state.blueName;
    const opponent = team === "red" ? "blue" : "red";

    el.feedbackExplain.textContent = q.e || "";
    setNextButtonLabel();

    if (isCorrect) {
      // Award +10 points once
      state.scores[team] += POINTS_PER_CORRECT;
      state.correct[team] += 1;
      if (state.tieBreaker) state.tbAnswers[team] = true;
      updateScoreboards();

      el.feedbackBox.className = "gk-feedback good";
      el.feedbackTitle.textContent = `🥊 ${teamName} got it right! +${POINTS_PER_CORRECT} pts!`;
      el.feedbackBox.hidden = false;
      el.nextBtn.disabled = true;
      if (window.KiddoVoice) {
        setTimeout(() => window.KiddoVoice.encourage("correct"), 240);
      }

      // Immediately punch the opposing team!
      const attackerEl = team === "red" ? el.redPanel : el.bluePanel;
      const targetEl = opponent === "red" ? el.redPanel : el.bluePanel;
      state.punchRunning = true;

      if (window.victoryPunch && typeof window.victoryPunch.playPunchHit === "function") {
        window.victoryPunch.playPunchHit({
          attacker: team,
          attackerEl: attackerEl,
          targetEl: targetEl,
          word: team === "blue" ? "POW!" : "BOOM!",
          duration: PUNCH_DURATION_MS,
          onComplete: () => {
            if (token !== state.questionToken) return;
            state.punchRunning = false;
            el.nextBtn.disabled = false;
            // Short settle after punch finishes before moving to next question
            state.advanceTimeout = setTimeout(() => {
              if (token === state.questionToken) advanceTurn();
            }, 450);
          },
        });
      } else {
        playCorrectSfx();
        state.punchRunning = false;
        el.nextBtn.disabled = false;
        state.advanceTimeout = setTimeout(() => {
          if (token === state.questionToken) advanceTurn();
        }, 1200);
      }
    } else {
      // Wrong answer: 0 points, NO punch, show correct answer & pass turn
      clickedBtn.classList.add("is-wrong");
      state.wrong[team] += 1;
      if (state.tieBreaker) state.tbAnswers[team] = false;
      playWrongSfx();
      if (window.KiddoVoice) {
        setTimeout(() => window.KiddoVoice.encourage("tryAgain"), 240);
      }
      updateScoreboards();

      el.feedbackBox.className = "gk-feedback bad";
      el.feedbackTitle.textContent = `❌ Oops! 0 pts. Correct answer: "${q.o[q.a]}"`;
      el.feedbackBox.hidden = false;
      el.nextBtn.disabled = false;

      state.advanceTimeout = setTimeout(() => {
        if (token === state.questionToken) advanceTurn();
      }, WRONG_ADVANCE_MS);
    }
  }

  function handleTimeout(token) {
    if (state.locked || token !== state.questionToken) return;
    state.locked = true;
    clearQuestionTimer();
    lockOptionButtons(true);

    const team = state.activeTeam;
    const q = getCurrentQuestion();
    // Award 0 points, mark unanswered (counted in wrong column), NO punch!
    state.wrong[team] += 1;
    if (state.tieBreaker) state.tbAnswers[team] = false;
    playWrongSfx();
    updateScoreboards();

    el.feedbackBox.className = "gk-feedback bad";
    el.feedbackTitle.textContent = `⏰ Time's Up! 0 pts. Answer: "${q ? q.o[q.a] : ""}"`;
    el.feedbackExplain.textContent = q ? (q.e || "") : "";
    setNextButtonLabel();
    el.feedbackBox.hidden = false;
    el.nextBtn.disabled = false;

    state.advanceTimeout = setTimeout(() => {
      if (token === state.questionToken) advanceTurn();
    }, TIMEOUT_ADVANCE_MS);
  }

  function advanceTurn() {
    if (!state.locked || state.punchRunning) return;
    clearAllTimers();
    playTapSfx();

    if (state.tieBreaker) {
      if (state.activeTeam === "red") {
        state.activeTeam = "blue";
        state.currentTbQ = pickFreshTieBreakerQ();
        updateScoreboards();
        renderQuestion();
        return;
      }
      if (state.tbAnswers.red && !state.tbAnswers.blue) {
        finishMatch("red");
      } else if (state.tbAnswers.blue && !state.tbAnswers.red) {
        finishMatch("blue");
      } else {
        finishMatch("tie");
      }
      return;
    }

    state.qIndex += 1;
    if (state.qIndex >= state.deck.length) {
      finishMatch();
      return;
    }
    state.activeTeam = state.activeTeam === "red" ? "blue" : "red";
    updateScoreboards();
    renderQuestion();
  }

  function finishMatch(forcedWinner) {
    clearAllTimers();
    let winner = forcedWinner || "tie";
    if (!forcedWinner) {
      if (state.scores.red > state.scores.blue) winner = "red";
      else if (state.scores.blue > state.scores.red) winner = "blue";
      else winner = "tie";
    }

    const revealResults = () => {
      const isTie = winner === "tie";
      el.resRedName.textContent = state.redName;
      el.resBlueName.textContent = state.blueName;
      el.resRedScore.textContent = `${state.scores.red} pts`;
      el.resBlueScore.textContent = `${state.scores.blue} pts`;
      el.resRedCorrect.textContent = String(state.correct.red);
      el.resRedWrong.textContent = String(state.wrong.red);
      el.resBlueCorrect.textContent = String(state.correct.blue);
      el.resBlueWrong.textContent = String(state.wrong.blue);

      el.resRedCard.classList.toggle("is-winner", winner === "red");
      el.resBlueCard.classList.toggle("is-winner", winner === "blue");

      if (isTie) {
        el.resTrophy.textContent = "🤝";
        el.resTitle.textContent = "It's a Tie!";
        el.resSub.textContent = "Both teams played brilliantly! Ready for a sudden-death tie-breaker?";
        el.tieBreakerBtn.hidden = false;
      } else {
        const winName = winner === "red" ? state.redName : state.blueName;
        el.resTrophy.textContent = "🏆";
        el.resTitle.textContent = `${winName} Wins!`;
        el.resSub.textContent = `Congratulations ${winName}! What an awesome GK battle!`;
        el.tieBreakerBtn.hidden = true;
      }
      showScreen("result");
      if (window.KiddoRewards && typeof window.KiddoRewards.recordVictory === "function") {
        window.KiddoRewards.recordVictory({
          matchId: state.matchId,
          winner: winner,
          blueName: state.blueName,
          redName: state.redName,
          blueScore: state.scores.blue,
          redScore: state.scores.red,
          gameType: "gk",
          onPlayAgain: () => {
            if (window.KiddoLandscape) window.KiddoLandscape.startSession();
            startMatch();
          },
        });
      }
    };

    if (window.victoryPunch && typeof window.victoryPunch.play === "function") {
      const losingPanel = winner === "blue"
        ? el.redPanel
        : winner === "red"
          ? el.bluePanel
          : null;
      window.victoryPunch.play({
        winner: winner,
        blueTeamName: state.blueName,
        redTeamName: state.redName,
        losingPanelEl: losingPanel,
        duration: 1650,
        onComplete: revealResults,
      });
    } else {
      revealResults();
    }
  }

  function init() {
    [
      "screenSetup", "screenPlay", "screenResult", "setupBtn",
      "soundBtn", "soundIco", "soundLbl",
      "redNameInput", "blueNameInput", "startBtn",
      "turnBanner", "turnText",
      "redPanel", "redLabel", "redScore", "redCorrect", "redWrong", "redTurnTag",
      "bluePanel", "blueLabel", "blueScore", "blueCorrect", "blueWrong", "blueTurnTag",
      "progressText", "categoryPill", "progressFill", "countdown", "countdownNum", "timerBar",
      "questionText", "optionsGrid", "feedbackBox", "feedbackTitle", "feedbackExplain", "nextBtn",
      "resTrophy", "resTitle", "resSub", "resRedCard", "resBlueCard",
      "resRedName", "resBlueName", "resRedScore", "resBlueScore",
      "resRedCorrect", "resRedWrong", "resBlueCorrect", "resBlueWrong",
      "tieBreakerBtn", "playAgainBtn", "changeSetupBtn",
    ].forEach((k) => { el[k] = qs("gk" + k.charAt(0).toUpperCase() + k.slice(1)); });

    syncSoundUi();

    el.soundBtn.addEventListener("click", () => {
      if (window.soundEngine) window.soundEngine.toggle();
      syncSoundUi();
      playTapSfx();
    });

    el.setupBtn.addEventListener("click", () => { playTapSfx(); showScreen("setup"); });
    el.changeSetupBtn.addEventListener("click", () => { playTapSfx(); showScreen("setup"); });

    document.querySelectorAll("#gkLevelGroup .gk-opt-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        playTapSfx();
        state.level = btn.dataset.level;
        document.querySelectorAll("#gkLevelGroup .gk-opt-card").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-checked", on ? "true" : "false");
        });
      });
    });

    document.querySelectorAll("#gkModeGroup .gk-opt-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        playTapSfx();
        state.totalQuestions = parseInt(btn.dataset.count, 10) || 10;
        document.querySelectorAll("#gkModeGroup .gk-opt-card").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-checked", on ? "true" : "false");
        });
      });
    });

    el.startBtn.addEventListener("click", () => {
      playTapSfx();
      if (window.KiddoLandscape) window.KiddoLandscape.startSession();
      startMatch();
    });
    el.nextBtn.addEventListener("click", advanceTurn);
    el.playAgainBtn.addEventListener("click", () => {
      playTapSfx();
      if (window.KiddoLandscape) window.KiddoLandscape.startSession();
      startMatch();
    });
    el.tieBreakerBtn.addEventListener("click", () => {
      playTapSfx();
      if (window.KiddoLandscape) window.KiddoLandscape.startSession();
      startTieBreaker();
    });

    const fsBtn = qs("gkFullscreenBtn");
    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        if (window.KiddoLandscape) window.KiddoLandscape.toggleFullscreen();
      });
    }

    if (window.KiddoLandscape) {
      window.KiddoLandscape.init({
        gameTitle: "GK Team Battle",
        exitUrl: "/#more-games",
        requireLandscape: true,
        autoStart: false,
        onPause: pauseForOrientation,
        onResume: resumeFromOrientation,
        onOrientationChange: ({ fullscreen }) => {
          const lbl = qs("gkFsLbl");
          if (lbl) lbl.textContent = fullscreen ? "Exit Full" : "Full Screen";
        },
      });
    }

    document.addEventListener("keydown", (e) => {
      if (
        el.screenPlay.classList.contains("active") &&
        !el.feedbackBox.hidden &&
        !state.punchRunning &&
        (e.key === "Enter" || e.key === " ")
      ) {
        e.preventDefault();
        advanceTurn();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
