/* ═══════════════════════════════════════════════════════════════════
   Treasure Hunt – Maths Edition  |  Game Engine (JavaScript)
   A premium pirate adventure math game for kids
   ═══════════════════════════════════════════════════════════════════ */

class TreasureHuntGame {
  constructor(config) {
    this.mode = config.mode || 'single'; // 'single' or 'team'
    this.difficulty = config.difficulty || 'easy';
    this.islands = config.islands || [];
    this.timerEnabled = true;
    this.timerDuration = 30; // seconds per question

    // Single-player state
    this.currentIslandIndex = 0;
    this.islandProgress = {}; // { beach: {solved: 3, required: 5}, ... }
    this.totalCoins = 0;
    this.totalGems = 0;
    this.totalCorrect = 0;
    this.totalWrong = 0;
    this.currentQuestion = null;
    this.hintUsed = false;
    this.hintCost = 5;

    // Team-mode state
    this.redScore = 0;
    this.blueScore = 0;
    this.redShipPos = 0;
    this.blueShipPos = 0;
    this.stepsToWin = 8;
    this.activeTeam = 'red';
    this.redQuestion = null;
    this.blueQuestion = null;

    // Timer
    this.timerInterval = null;
    this.timeLeft = 0;

    // Sound
    this.soundEnabled = true;
    this.audioCtx = null;

    // Init island progress
    this.islands.forEach(island => {
      this.islandProgress[island.id] = { solved: 0, required: island.challenges_required };
    });

    // Load saved progress
    this._loadProgress();
  }

  // ── Sound Engine ─────────────────────────────────────────────────
  _getAudioCtx() {
    if (!this.audioCtx) {
      try { this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
    }
    return this.audioCtx;
  }

  playSound(type) {
    if (!this.soundEnabled) return;
    const ctx = this._getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = 0.15;

    switch(type) {
      case 'correct':
        osc.frequency.value = 523.25; // C5
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
        // Second note
        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.connect(g2); g2.connect(ctx.destination);
        osc2.frequency.value = 659.25; // E5
        osc2.type = 'sine';
        g2.gain.setValueAtTime(0.2, ctx.currentTime + 0.15);
        g2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.55);
        osc2.start(ctx.currentTime + 0.15);
        osc2.stop(ctx.currentTime + 0.55);
        break;
      case 'wrong':
        osc.frequency.value = 200;
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
        break;
      case 'coin':
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
        break;
      case 'victory':
        [523, 659, 784, 1047].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = f;
          o.type = 'sine';
          g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.2);
          g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.2 + 0.4);
          o.start(ctx.currentTime + i * 0.2);
          o.stop(ctx.currentTime + i * 0.2 + 0.4);
        });
        break;
      case 'click':
        osc.frequency.value = 600;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);
        break;
      case 'unlock':
        [440, 554, 659].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = f;
          o.type = 'triangle';
          g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.15);
          g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.3);
          o.start(ctx.currentTime + i * 0.15);
          o.stop(ctx.currentTime + i * 0.15 + 0.3);
        });
        break;
    }
  }

  // ── Fetch Questions from API ─────────────────────────────────────
  async fetchQuestion(islandId) {
    try {
      const res = await fetch(`/api/treasure/question/?island=${islandId}&difficulty=${this.difficulty}`);
      const data = await res.json();
      if (data.success) return data.question;
    } catch(e) {
      console.error('Failed to fetch question:', e);
    }
    return null;
  }

  async checkAnswer(userAnswer, correctAnswer, islandId) {
    try {
      const res = await fetch('/api/treasure/answer/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: userAnswer,
          correct_answer: correctAnswer,
          island: islandId,
        })
      });
      return await res.json();
    } catch(e) {
      console.error('Failed to check answer:', e);
      return { correct: false, coins_earned: 0, gems_earned: 0 };
    }
  }

  // ── Single Player Logic ──────────────────────────────────────────
  getCurrentIsland() {
    return this.islands[this.currentIslandIndex] || this.islands[0];
  }

  isIslandUnlocked(index) {
    if (index === 0) return true;
    const prevIsland = this.islands[index - 1];
    if (!prevIsland) return false;
    const prog = this.islandProgress[prevIsland.id];
    return prog && prog.solved >= prog.required;
  }

  isIslandCompleted(index) {
    const island = this.islands[index];
    if (!island) return false;
    const prog = this.islandProgress[island.id];
    return prog && prog.solved >= prog.required;
  }

  async startIslandChallenge(islandIndex) {
    if (!this.isIslandUnlocked(islandIndex)) return false;
    this.currentIslandIndex = islandIndex;
    const island = this.getCurrentIsland();
    this.currentQuestion = await this.fetchQuestion(island.id);
    this.hintUsed = false;
    return true;
  }

  async submitSingleAnswer(userAnswer) {
    if (!this.currentQuestion) return null;
    const island = this.getCurrentIsland();
    const result = await this.checkAnswer(
      userAnswer,
      this.currentQuestion.answer,
      island.id
    );

    if (result.correct) {
      this.totalCorrect++;
      this.totalCoins += result.coins_earned || 0;
      this.totalGems += result.gems_earned || 0;
      this.islandProgress[island.id].solved++;

      // Check if island complete
      const prog = this.islandProgress[island.id];
      if (prog.solved >= prog.required) {
        result.islandComplete = true;
        // Check if all islands complete
        if (this.currentIslandIndex >= this.islands.length - 1) {
          result.gameWon = true;
        }
      }
    } else {
      this.totalWrong++;
    }

    result.explanation = this.currentQuestion.explanation;
    this._saveProgress();
    return result;
  }

  async nextQuestion() {
    const island = this.getCurrentIsland();
    this.currentQuestion = await this.fetchQuestion(island.id);
    this.hintUsed = false;
    return this.currentQuestion;
  }

  useHint() {
    if (this.hintUsed || this.totalCoins < this.hintCost) return null;
    this.hintUsed = true;
    this.totalCoins -= this.hintCost;
    this._saveProgress();
    return this.currentQuestion ? this.currentQuestion.hint : null;
  }

  // ── Team Mode Logic ──────────────────────────────────────────────
  async startTeamRace() {
    this.redScore = 0;
    this.blueScore = 0;
    this.redShipPos = 0;
    this.blueShipPos = 0;
    this.activeTeam = 'red';
    // Fetch questions for both teams
    this.redQuestion = await this.fetchQuestion('beach');
    this.blueQuestion = await this.fetchQuestion('beach');
    return { red: this.redQuestion, blue: this.blueQuestion };
  }

  _getTeamIsland() {
    // Progress through islands based on ship position
    const maxPos = Math.max(this.redShipPos, this.blueShipPos);
    if (maxPos < 2) return 'beach';
    if (maxPos < 4) return 'jungle';
    if (maxPos < 6) return 'cave';
    return 'golden';
  }

  async submitTeamAnswer(team, userAnswer) {
    const question = team === 'red' ? this.redQuestion : this.blueQuestion;
    if (!question) return null;

    const result = await this.checkAnswer(userAnswer, question.answer, this._getTeamIsland());
    result.team = team;

    if (result.correct) {
      if (team === 'red') {
        this.redScore++;
        this.redShipPos++;
      } else {
        this.blueScore++;
        this.blueShipPos++;
      }

      // Check win
      if (this.redShipPos >= this.stepsToWin) {
        result.gameOver = true;
        result.winner = 'red';
      } else if (this.blueShipPos >= this.stepsToWin) {
        result.gameOver = true;
        result.winner = 'blue';
      }
    }

    // Switch turn
    this.activeTeam = this.activeTeam === 'red' ? 'blue' : 'red';

    // Fetch next question for the team that just answered
    const islandId = this._getTeamIsland();
    if (team === 'red') {
      this.redQuestion = await this.fetchQuestion(islandId);
    } else {
      this.blueQuestion = await this.fetchQuestion(islandId);
    }

    result.activeTeam = this.activeTeam;
    result.redShipPos = this.redShipPos;
    result.blueShipPos = this.blueShipPos;
    result.redScore = this.redScore;
    result.blueScore = this.blueScore;
    result.nextQuestion = team === 'red' ? this.redQuestion : this.blueQuestion;

    return result;
  }

  // ── Timer ────────────────────────────────────────────────────────
  startTimer(duration, onTick, onTimeout) {
    this.stopTimer();
    this.timeLeft = duration || this.timerDuration;
    onTick(this.timeLeft, this.timerDuration);

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      onTick(this.timeLeft, this.timerDuration);
      if (this.timeLeft <= 0) {
        this.stopTimer();
        onTimeout();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // ── Persistence ──────────────────────────────────────────────────
  _saveProgress() {
    try {
      localStorage.setItem('treasureHunt_progress', JSON.stringify({
        islandProgress: this.islandProgress,
        totalCoins: this.totalCoins,
        totalGems: this.totalGems,
        totalCorrect: this.totalCorrect,
        totalWrong: this.totalWrong,
        currentIslandIndex: this.currentIslandIndex,
        difficulty: this.difficulty,
      }));
    } catch(e) {}
  }

  _loadProgress() {
    try {
      const saved = localStorage.getItem('treasureHunt_progress');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.difficulty === this.difficulty) {
          this.islandProgress = data.islandProgress || this.islandProgress;
          this.totalCoins = data.totalCoins || 0;
          this.totalGems = data.totalGems || 0;
          this.totalCorrect = data.totalCorrect || 0;
          this.totalWrong = data.totalWrong || 0;
          this.currentIslandIndex = data.currentIslandIndex || 0;
        }
      }
    } catch(e) {}
  }

  resetProgress() {
    this.islands.forEach(island => {
      this.islandProgress[island.id] = { solved: 0, required: island.challenges_required };
    });
    this.totalCoins = 0;
    this.totalGems = 0;
    this.totalCorrect = 0;
    this.totalWrong = 0;
    this.currentIslandIndex = 0;
    localStorage.removeItem('treasureHunt_progress');
  }
}


/* ═══════════════════════════════════════════════════════════════════
   UI Controller – wires the game engine to the DOM
   ═══════════════════════════════════════════════════════════════════ */

class TreasureHuntUI {
  constructor(game) {
    this.game = game;
    this.answering = false;
    this._bindEvents();
  }

  // ── Event Bindings ───────────────────────────────────────────────
  _bindEvents() {
    // Mode selection
    document.querySelectorAll('[data-mode-select]').forEach(btn => {
      btn.addEventListener('click', () => this.selectMode(btn.dataset.modeSelect));
    });

    const handleKeypadPress = (val) => {
      this.game.playSound('click');
      const input = document.getElementById('thAnswerInput');
      if (input) {
        input.value += val;
        this.highlightButton(val);
      }
    };

    const handleClearPress = () => {
      this.game.playSound('click');
      const input = document.getElementById('thAnswerInput');
      if (input) {
        input.value = input.value.slice(0, -1);
        this.highlightButton('clear');
      }
    };

    // Numpad buttons (single player) with pointerdown & click support
    document.querySelectorAll('.th-numpad .th-numpad-btn[data-val]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleKeypadPress(btn.dataset.val);
      });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
      });
    });

    // Clear button
    const clearBtn = document.getElementById('thClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleClearPress();
      });
      clearBtn.addEventListener('click', (e) => e.preventDefault());
    }

    // Submit button
    const submitBtn = document.getElementById('thSubmitBtn');
    if (submitBtn) {
      submitBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.highlightButton('submit');
        this.submitCurrentAnswer();
      });
      submitBtn.addEventListener('click', (e) => e.preventDefault());
    }

    // Hint button
    const hintBtn = document.getElementById('thHintBtn');
    if (hintBtn) {
      hintBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.highlightButton('hint');
        this.showHint();
      });
      hintBtn.addEventListener('click', (e) => e.preventDefault());
    }

    // Direct input on field (typing or mobile keyboard)
    const ansInput = document.getElementById('thAnswerInput');
    if (ansInput) {
      ansInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.submitCurrentAnswer();
        }
      });
    }

    // Global physical keyboard support for laptop / desktop / classroom keyboards
    window.addEventListener('keydown', (e) => {
      if (this.game.mode === 'single') {
        const qa = document.getElementById('thQuestionArea');
        if (!qa || !qa.classList.contains('active')) return;
        if (this.answering) return;

        const input = document.getElementById('thAnswerInput');
        if (!input) return;

        // Enter key -> Submit
        if (e.key === 'Enter' || e.code === 'NumpadEnter') {
          e.preventDefault();
          this.highlightButton('submit');
          this.submitCurrentAnswer();
          return;
        }

        // Backspace / Delete
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          handleClearPress();
          return;
        }

        // Digits 0 - 9 (standard row or Numpad)
        let digit = null;
        if (/^[0-9]$/.test(e.key)) {
          digit = e.key;
        } else if (e.code && e.code.startsWith('Numpad')) {
          const cd = e.code.replace('Numpad', '');
          if (/^[0-9]$/.test(cd)) digit = cd;
        }

        if (digit !== null) {
          e.preventDefault();
          handleKeypadPress(digit);
          return;
        }
      } else if (this.game.mode === 'team') {
        const team = this.game.activeTeam;
        const capTeam = team.charAt(0).toUpperCase() + team.slice(1);
        const input = document.getElementById(`th${capTeam}Input`);
        if (!input) return;

        if (e.key === 'Enter' || e.code === 'NumpadEnter') {
          e.preventDefault();
          this.submitTeamAnswer(team);
          return;
        }

        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          input.value = input.value.slice(0, -1);
          return;
        }

        let digit = null;
        if (/^[0-9]$/.test(e.key)) {
          digit = e.key;
        } else if (e.code && e.code.startsWith('Numpad')) {
          const cd = e.code.replace('Numpad', '');
          if (/^[0-9]$/.test(cd)) digit = cd;
        }

        if (digit !== null) {
          e.preventDefault();
          input.value += digit;
          this.game.playSound('click');
          return;
        }
      }
    });

    // Team mode numpads
    ['red', 'blue'].forEach(team => {
      const capTeam = team.charAt(0).toUpperCase() + team.slice(1);
      document.querySelectorAll(`.th-team-numpad.${team} .th-numpad-btn[data-val]`).forEach(btn => {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.game.playSound('click');
          const input = document.getElementById(`th${capTeam}Input`);
          if (input) input.value += btn.dataset.val;
        });
        btn.addEventListener('click', (e) => e.preventDefault());
      });
      const clearB = document.getElementById(`th${capTeam}Clear`);
      if (clearB) {
        clearB.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const input = document.getElementById(`th${capTeam}Input`);
          if (input) input.value = input.value.slice(0, -1);
        });
        clearB.addEventListener('click', (e) => e.preventDefault());
      }
      const subB = document.getElementById(`th${capTeam}Submit`);
      if (subB) {
        subB.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.submitTeamAnswer(team);
        });
        subB.addEventListener('click', (e) => e.preventDefault());
      }
      const inp = document.getElementById(`th${capTeam}Input`);
      if (inp) {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.submitTeamAnswer(team);
          }
        });
      }
    });
  }

  highlightButton(val) {
    let selector = null;
    if (val === 'clear') selector = '#thClearBtn';
    else if (val === 'submit') selector = '#thSubmitBtn';
    else if (val === 'hint') selector = '#thHintBtn';
    else selector = `.th-numpad .th-numpad-btn[data-val="${val}"]`;

    if (selector) {
      const btn = document.querySelector(selector);
      if (btn) {
        btn.classList.add('key-pressed');
        setTimeout(() => btn.classList.remove('key-pressed'), 120);
      }
    }
  }

  // ── Mode Selection ───────────────────────────────────────────────
  selectMode(mode) {
    this.game.mode = mode;
    document.getElementById('thModeScreen').style.display = 'none';

    if (mode === 'single') {
      document.getElementById('thSingleGame').classList.add('active');
      document.getElementById('thTeamRace').classList.remove('active');
      this.renderMap();
      this.renderStats();
      // Show first island prompt
      this.showIslandStart(0);
    } else {
      document.getElementById('thSingleGame').classList.remove('active');
      document.getElementById('thTeamRace').classList.add('active');
      this.startTeamMode();
    }
  }

  // ── Render Treasure Map ──────────────────────────────────────────
  renderMap() {
    const track = document.getElementById('thIslandsTrack');
    if (!track) return;
    track.innerHTML = '';

    this.game.islands.forEach((island, i) => {
      const unlocked = this.game.isIslandUnlocked(i);
      const completed = this.game.isIslandCompleted(i);
      const isCurrent = i === this.game.currentIslandIndex;
      const prog = this.game.islandProgress[island.id];

      const node = document.createElement('div');
      node.className = `th-island-node ${completed ? 'completed' : ''} ${isCurrent && unlocked && !completed ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      node.innerHTML = `
        <div class="th-island-circle">${island.emoji}</div>
        <div class="th-island-label">${island.name}</div>
        <div class="th-island-progress">${unlocked ? `${prog.solved}/${prog.required}` : '🔒'}</div>
      `;
      if (unlocked) {
        node.addEventListener('click', () => this.showIslandStart(i));
      }
      track.appendChild(node);

      // Connector line
      if (i < this.game.islands.length - 1) {
        const conn = document.createElement('div');
        conn.className = `th-island-connector ${completed ? 'active' : ''}`;
        track.appendChild(conn);
      }
    });
  }

  renderStats() {
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('thCoins', this.game.totalCoins);
    el('thGems', this.game.totalGems);
    el('thCorrectCount', this.game.totalCorrect);
    el('thWrongCount', this.game.totalWrong);
  }

  // ── Island Start Prompt ──────────────────────────────────────────
  showIslandStart(index) {
    if (!this.game.isIslandUnlocked(index)) return;
    this.game.currentIslandIndex = index;
    const island = this.game.islands[index];
    const prog = this.game.islandProgress[island.id];

    // Hide question area
    const qa = document.getElementById('thQuestionArea');
    if (qa) qa.classList.remove('active');

    const el = document.getElementById('thIslandStart');
    if (!el) return;

    if (this.game.isIslandCompleted(index)) {
      el.innerHTML = `
        <div class="island-big-emoji">${island.emoji} ⭐</div>
        <h2>${island.name} – Complete!</h2>
        <p>You've conquered this island! ${prog.solved}/${prog.required} challenges solved.</p>
        <button class="th-btn th-btn-gold" onclick="treasureUI.replayIsland(${index})">🔄 Replay</button>
      `;
    } else {
      el.innerHTML = `
        <div class="island-big-emoji">${island.emoji}</div>
        <h2>Welcome to ${island.name}!</h2>
        <p>${island.description}</p>
        <p style="font-weight:700; color:#475569;">Progress: ${prog.solved} / ${prog.required} challenges</p>
        <button class="th-btn th-btn-green" onclick="treasureUI.startIsland(${index})">⚔️ Start Challenge!</button>
      `;
    }

    el.classList.add('active');
    this.renderMap();
  }

  async replayIsland(index) {
    const island = this.game.islands[index];
    this.game.islandProgress[island.id].solved = 0;
    this.game._saveProgress();
    this.showIslandStart(index);
  }

  async startIsland(index) {
    const success = await this.game.startIslandChallenge(index);
    if (!success || !this.game.currentQuestion) return;

    // Hide island start
    const el = document.getElementById('thIslandStart');
    if (el) el.classList.remove('active');

    this.showQuestion();
  }

  // ── Show Question (Single Player) ────────────────────────────────
  showQuestion() {
    const q = this.game.currentQuestion;
    if (!q) return;

    const island = this.game.getCurrentIsland();
    const prog = this.game.islandProgress[island.id];
    const qa = document.getElementById('thQuestionArea');
    if (!qa) return;

    // Set content
    document.getElementById('thQIslandBadge').textContent = `${island.emoji} ${island.name}`;
    document.getElementById('thQCounter').textContent = `Challenge ${prog.solved + 1} of ${prog.required}`;
    document.getElementById('thQPrompt').textContent = q.prompt;

    // Reset input
    const input = document.getElementById('thAnswerInput');
    if (input) { input.value = ''; input.focus(); }

    // Reset hint
    const hintBox = document.getElementById('thHintBox');
    if (hintBox) hintBox.classList.remove('visible');
    this.game.hintUsed = false;

    // Clear feedback
    const fb = document.getElementById('thFeedback');
    if (fb) { fb.className = 'th-feedback'; }

    qa.classList.add('active');
    this.answering = false;

    // Start timer
    if (this.game.timerEnabled) {
      this.game.startTimer(
        this.game.timerDuration,
        (left, total) => this.updateTimer(left, total),
        () => this.handleTimeout()
      );
    }

    this.renderStats();
    this.renderMap();
  }

  updateTimer(left, total) {
    const fill = document.getElementById('thTimerFill');
    const text = document.getElementById('thTimerText');
    if (fill) {
      fill.style.width = `${(left / total) * 100}%`;
      fill.className = `th-q-timer-fill ${left <= 5 ? 'warning' : ''}`;
    }
    if (text) text.textContent = `${left}s`;
  }

  handleTimeout() {
    if (this.answering) return;
    this.answering = true;
    this.game.totalWrong++;
    this.game.playSound('wrong');
    const ans = this.game.currentQuestion ? this.game.currentQuestion.answer : '';
    const expl = this.game.currentQuestion ? this.game.currentQuestion.explanation : '';
    this.showFeedback(false, ans, expl);
    setTimeout(() => this.loadNextQuestion(), 2500);
  }

  // ── Submit Answer (Single Player) ────────────────────────────────
  async submitCurrentAnswer() {
    if (this.answering) return;
    const input = document.getElementById('thAnswerInput');
    if (!input || !input.value.trim()) return;
    this.answering = true;
    this.game.stopTimer();

    const result = await this.game.submitSingleAnswer(input.value.trim());
    if (!result) { this.answering = false; return; }

    if (result.correct) {
      this.game.playSound('correct');
      this.spawnCoinSplash();
      this.showFeedback(true, null, result.explanation);

      if (result.gameWon) {
        setTimeout(() => this.showVictory('single'), 1800);
      } else if (result.islandComplete) {
        this.game.playSound('unlock');
        setTimeout(() => {
          this.hideQuestion();
          // Auto-advance to next island
          if (this.game.currentIslandIndex < this.game.islands.length - 1) {
            this.showIslandStart(this.game.currentIslandIndex + 1);
          }
        }, 2000);
      } else {
        setTimeout(() => this.loadNextQuestion(), 1800);
      }
    } else {
      this.game.playSound('wrong');
      this.showFeedback(false, result.correct_answer, result.explanation);
      setTimeout(() => this.loadNextQuestion(), 2500);
    }
  }

  showFeedback(correct, correctAnswer, explanation) {
    const fb = document.getElementById('thFeedback');
    if (!fb) return;

    if (correct) {
      fb.innerHTML = `
        <div class="th-feedback-emoji">🎉</div>
        <div class="th-feedback-text">Correct! +${this.game.getCurrentIsland().coin_reward} 🪙</div>
        <div class="th-feedback-sub">${explanation || 'Great job!'}</div>
      `;
      fb.className = 'th-feedback correct';
    } else {
      fb.innerHTML = `
        <div class="th-feedback-emoji">😢</div>
        <div class="th-feedback-text">Not quite!</div>
        <div class="th-feedback-sub">Answer: ${correctAnswer}${explanation ? ' — ' + explanation : ''}</div>
      `;
      fb.className = 'th-feedback wrong';
    }
  }

  async loadNextQuestion() {
    const q = await this.game.nextQuestion();
    if (q) this.showQuestion();
  }

  hideQuestion() {
    const qa = document.getElementById('thQuestionArea');
    if (qa) qa.classList.remove('active');
  }

  showHint() {
    const hint = this.game.useHint();
    if (!hint) return;
    const box = document.getElementById('thHintBox');
    if (box) {
      box.textContent = `💡 Hint: ${hint}`;
      box.classList.add('visible');
    }
    this.renderStats();
    this.game.playSound('click');
  }

  spawnCoinSplash() {
    const splash = document.createElement('div');
    splash.className = 'coin-splash';
    splash.textContent = '🪙';
    splash.style.left = `${50 + Math.random() * 30 - 15}%`;
    splash.style.top = `${40 + Math.random() * 20}%`;
    document.body.appendChild(splash);
    setTimeout(() => splash.remove(), 1000);
  }

  // ── Team Mode UI ─────────────────────────────────────────────────
  async startTeamMode() {
    const qs = await this.game.startTeamRace();
    this.renderTeamUI();
    this.showTeamQuestion('red', qs.red);
    this.showTeamQuestion('blue', qs.blue);
    this.updateTeamTurn();

    // Start timer for active team
    this.startTeamTimer();
  }

  renderTeamUI() {
    this.updateShipPosition('red', this.game.redShipPos);
    this.updateShipPosition('blue', this.game.blueShipPos);

    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('thRedScore', this.game.redScore);
    el('thBlueScore', this.game.blueScore);
    el('thRedProgress', `${this.game.redShipPos}/${this.game.stepsToWin}`);
    el('thBlueProgress', `${this.game.blueShipPos}/${this.game.stepsToWin}`);
  }

  showTeamQuestion(team, question) {
    if (!question) return;
    const prompt = document.getElementById(`th${team.charAt(0).toUpperCase() + team.slice(1)}QPrompt`);
    if (prompt) prompt.textContent = question.prompt;
    const input = document.getElementById(`th${team.charAt(0).toUpperCase() + team.slice(1)}Input`);
    if (input) input.value = '';
  }

  updateTeamTurn() {
    const active = this.game.activeTeam;
    document.getElementById('thRedPanel').classList.toggle('active-turn', active === 'red');
    document.getElementById('thBluePanel').classList.toggle('active-turn', active === 'blue');

    // Enable/disable inputs
    const redInput = document.getElementById('thRedInput');
    const blueInput = document.getElementById('thBlueInput');
    if (redInput) redInput.disabled = active !== 'red';
    if (blueInput) blueInput.disabled = active !== 'blue';

    // Focus active input
    const activeInput = document.getElementById(`th${active.charAt(0).toUpperCase() + active.slice(1)}Input`);
    if (activeInput) activeInput.focus();
  }

  startTeamTimer() {
    this.game.startTimer(
      15, // 15 seconds per team turn
      (left, total) => {
        const fill = document.getElementById('thTeamTimerFill');
        const text = document.getElementById('thTeamTimerText');
        if (fill) {
          fill.style.width = `${(left / total) * 100}%`;
          fill.className = `th-q-timer-fill ${left <= 3 ? 'warning' : ''}`;
        }
        if (text) text.textContent = `${left}s`;
      },
      () => this.handleTeamTimeout()
    );
  }

  handleTeamTimeout() {
    // Switch team on timeout
    this.game.activeTeam = this.game.activeTeam === 'red' ? 'blue' : 'red';
    this.updateTeamTurn();
    this.startTeamTimer();
    this.game.playSound('wrong');
  }

  async submitTeamAnswer(team) {
    if (this.answering) return;
    if (team !== this.game.activeTeam) return; // Not your turn

    const input = document.getElementById(`th${team.charAt(0).toUpperCase() + team.slice(1)}Input`);
    if (!input || !input.value.trim()) return;
    this.answering = true;
    this.game.stopTimer();

    const result = await this.game.submitTeamAnswer(team, input.value.trim());
    if (!result) { this.answering = false; return; }

    if (result.correct) {
      this.game.playSound('correct');
      this.spawnCoinSplash();
    } else {
      this.game.playSound('wrong');
    }

    // Flash feedback on team panel
    const panel = document.getElementById(`th${team.charAt(0).toUpperCase() + team.slice(1)}Panel`);
    if (panel) {
      panel.style.transition = 'background 0.3s';
      panel.style.background = result.correct ? 'rgba(22, 163, 74, 0.15)' : 'rgba(220, 38, 38, 0.15)';
      setTimeout(() => { panel.style.background = ''; }, 800);
    }

    this.renderTeamUI();
    this.updateShipPosition(team, team === 'red' ? this.game.redShipPos : this.game.blueShipPos);

    if (result.gameOver) {
      setTimeout(() => this.showVictory('team', result.winner), 1200);
    } else {
      // Show new question for the answering team
      const newQ = team === 'red' ? this.game.redQuestion : this.game.blueQuestion;
      this.showTeamQuestion(team, newQ);
      this.updateTeamTurn();
      this.startTeamTimer();
    }

    this.answering = false;
  }

  updateShipPosition(team, pos) {
    const ship = document.getElementById(`th${team.charAt(0).toUpperCase() + team.slice(1)}Ship`);
    if (!ship) return;
    const pct = Math.min(pos / this.game.stepsToWin * 85, 85) + 2;
    ship.style.left = `${pct}%`;
  }

  // ── Victory Screen ───────────────────────────────────────────────
  showVictory(mode, winner) {
    this.game.playSound('victory');
    this.game.stopTimer();

    const overlay = document.getElementById('thVictoryOverlay');
    if (!overlay) return;

    const title = document.getElementById('thVictoryTitle');
    const sub = document.getElementById('thVictorySub');

    if (mode === 'single') {
      title.textContent = '🏴‍☠️ Treasure Found!';
      sub.textContent = 'You conquered all the islands and found the legendary treasure!';
    } else {
      const teamName = winner === 'red' ? '🔴 Red Team' : '🔵 Blue Team';
      title.textContent = `${teamName} Wins!`;
      sub.textContent = `${teamName} reached the treasure island first!`;
    }

    // Stats
    document.getElementById('thVCoins').textContent = this.game.totalCoins;
    document.getElementById('thVCorrect').textContent = mode === 'team'
      ? `R:${this.game.redScore} B:${this.game.blueScore}`
      : this.game.totalCorrect;
    document.getElementById('thVGems').textContent = this.game.totalGems;

    overlay.classList.add('active');
  }

  hideVictory() {
    const overlay = document.getElementById('thVictoryOverlay');
    if (overlay) overlay.classList.remove('active');
  }

  // ── Reset / Replay ───────────────────────────────────────────────
  resetGame() {
    this.game.stopTimer();
    this.game.resetProgress();
    this.hideVictory();
    this.hideQuestion();

    const islandStart = document.getElementById('thIslandStart');
    if (islandStart) islandStart.classList.remove('active');

    document.getElementById('thSingleGame').classList.remove('active');
    document.getElementById('thTeamRace').classList.remove('active');
    document.getElementById('thModeScreen').style.display = '';

    this.renderStats();
  }

  playAgain() {
    this.hideVictory();
    if (this.game.mode === 'team') {
      this.startTeamMode();
    } else {
      this.game.resetProgress();
      this.renderMap();
      this.renderStats();
      this.showIslandStart(0);
    }
  }
}

// ── Global references (set in template) ────────────────────────────
let treasureGame = null;
let treasureUI = null;
