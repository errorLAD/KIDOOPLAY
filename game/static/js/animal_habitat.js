/* ═══════════════════════════════════════════════════════════════════
   Animal Habitat Adventure | Game Engine (JavaScript)
   Full Interactive Multi-Mode Educational Game
   ═══════════════════════════════════════════════════════════════════ */

class AnimalHabitatGame {
  constructor(config) {
    this.habitats = config.habitats || [];
    this.animals = config.animals || [];
    this.mode = config.mode || 'sorting'; // 'sorting', 'explore', 'timed', 'memory', 'team'
    this.difficulty = config.difficulty || 'easy';

    // Player progress
    this.score = 0;
    this.stars = 0;
    this.streak = 0;
    this.completedAnimals = new Set();
    this.habitatResidentCounts = {};

    this.habitats.forEach(h => {
      this.habitatResidentCounts[h.id] = 0;
    });

    // Current active animal in sorting/timed mode
    this.currentAnimal = null;
    this.selectedAnimal = null; // for tap-tap selection

    // Timed challenge state
    this.timerSeconds = 60;
    this.timerInterval = null;
    this.timedScore = 0;

    // Red vs Blue team mode
    this.teamActive = 'red'; // 'red' or 'blue'
    this.teamRedScore = 0;
    this.teamBlueScore = 0;

    // Memory mode state
    this.memoryCards = [];
    this.flippedCards = [];
    this.memoryMatches = 0;

    // Sound engine
    this.soundEnabled = true;
    this.audioCtx = null;

    this._loadProgress();
  }

  // ── Web Audio Synthesizer ────────────────────────────────────────
  _getAudioCtx() {
    if (!this.audioCtx) {
      try {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {}
    }
    return this.audioCtx;
  }

  playSound(type) {
    if (!this.soundEnabled) return;
    const ctx = this._getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'correct') {
      // Happy major chord arpeggio C5 -> E5 -> G5 -> C6
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.18, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } else if (type === 'wrong') {
      // Gentle soft boing
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'pick') {
      // Cute pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'victory') {
      [440, 554, 659, 880, 1108].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.2, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.5);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.5);
      });
    }
  }

  playAnimalSound(soundType) {
    if (!this.soundEnabled) return;
    const ctx = this._getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Synthesize cute playful acoustic effects according to animal sound type
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (soundType === 'roar' || soundType === 'growl') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(75, now + 0.4);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (soundType === 'chirp' || soundType === 'whistle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.25);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (soundType === 'moo' || soundType === 'baa') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.5);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    } else if (soundType === 'oink' || soundType === 'grunt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(220, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (soundType === 'quack' || soundType === 'honk') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(220, now + 0.2);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (soundType === 'howl') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.3);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.7);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);
      osc.start(now);
      osc.stop(now + 0.75);
    } else {
      // Default cute bubble sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  }

  // ── Random Animal Fetcher ────────────────────────────────────────
  pickNextAnimal() {
    // Exclude animals already placed in this session if any left
    let available = this.animals.filter(a => !this.completedAnimals.has(a.id));
    if (available.length === 0) {
      // All animals matched! Reset set for infinite fun
      this.completedAnimals.clear();
      available = this.animals;
    }

    if (this.difficulty === 'easy') {
      const easyPool = available.filter(a => a.difficulty === 'easy');
      if (easyPool.length > 0) available = easyPool;
    }

    const picked = available[Math.floor(Math.random() * available.length)];
    this.currentAnimal = picked;
    return picked;
  }

  // ── Answer Validation ────────────────────────────────────────────
  checkPlacement(habitatId) {
    if (!this.currentAnimal) return { correct: false };

    const isCorrect = (this.currentAnimal.habitat === habitatId);
    const correctHabitat = this.habitats.find(h => h.id === this.currentAnimal.habitat);

    if (isCorrect) {
      this.score += 20;
      this.streak += 1;
      if (this.streak % 3 === 0) this.stars += 1;
      this.completedAnimals.add(this.currentAnimal.id);
      this.habitatResidentCounts[habitatId] = (this.habitatResidentCounts[habitatId] || 0) + 1;
      this._saveProgress();
    } else {
      this.streak = 0;
    }

    return {
      correct: isCorrect,
      animal: this.currentAnimal,
      correctHabitat: correctHabitat,
      hint: this.currentAnimal.hint,
      funFact: this.currentAnimal.fun_fact,
    };
  }

  // ── Habitat Completion Percentage ────────────────────────────────
  getHabitatPercentage(habitatId) {
    const totalInHab = this.animals.filter(a => a.habitat === habitatId).length;
    const placed = this.animals.filter(a => a.habitat === habitatId && this.completedAnimals.has(a.id)).length;
    return totalInHab > 0 ? Math.round((placed / totalInHab) * 100) : 0;
  }

  // ── Persistence ──────────────────────────────────────────────────
  _saveProgress() {
    try {
      localStorage.setItem('aha_progress', JSON.stringify({
        score: this.score,
        stars: this.stars,
        completed: Array.from(this.completedAnimals),
        residents: this.habitatResidentCounts,
      }));
    } catch (e) {}
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem('aha_progress');
      if (raw) {
        const d = JSON.parse(raw);
        this.score = d.score || 0;
        this.stars = d.stars || 0;
        if (Array.isArray(d.completed)) {
          this.completedAnimals = new Set(d.completed);
        }
        if (d.residents) {
          this.habitatResidentCounts = d.residents;
        }
      }
    } catch (e) {}
  }

  resetProgress() {
    this.score = 0;
    this.stars = 0;
    this.streak = 0;
    this.completedAnimals.clear();
    this.habitats.forEach(h => {
      this.habitatResidentCounts[h.id] = 0;
    });
    localStorage.removeItem('aha_progress');
  }
}


/* ═══════════════════════════════════════════════════════════════════
   UI Controller & Multi-Mode Interactions
   ═══════════════════════════════════════════════════════════════════ */

class AnimalHabitatUI {
  constructor(game) {
    this.game = game;
    this.draggedAnimal = null;
    this.selectedAnimalId = null;

    this._bindModeButtons();
    this._bindDropzones();
    this._bindExploreView();
    this._bindModals();
    this._bindKeyboardEvents();
  }

  init() {
    this.switchMode(this.game.mode || 'sorting');
    this.updateStatsUI();
  }

  showCurrentHint() {
    if (this.game.currentAnimal) {
      this.game.playSound('pick');
      alert(`💡 Helpful Hint for ${this.game.currentAnimal.name}:\n\n${this.game.currentAnimal.hint}`);
    }
  }

  _bindKeyboardEvents() {
    window.addEventListener('keydown', (e) => {
      // 1-5 keys for rapid habitat placement
      const habMap = {
        '1': 'jungle',
        '2': 'ocean',
        '3': 'desert',
        '4': 'forest',
        '5': 'farm',
      };

      if (habMap[e.key]) {
        if (this.game.mode === 'team') {
          this.handleTeamPlacement(habMap[e.key]);
        } else if (this.game.mode === 'sorting' || this.game.mode === 'timed') {
          this.handlePlacement(habMap[e.key]);
        }
        return;
      }

      // H key for hint
      if (e.key === 'h' || e.key === 'H') {
        this.showCurrentHint();
        return;
      }

      // Space or S key for sound
      if (e.key === ' ' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        this.playCurrentAnimalSound();
        return;
      }

      // Enter key closes modal and moves to next animal
      if (e.key === 'Enter') {
        const nextBtn = document.getElementById('ahaNextBtn');
        if (nextBtn) {
          nextBtn.click();
        }
      }
    });
  }

  // ── Mode Switcher ────────────────────────────────────────────────
  switchMode(newMode) {
    this.game.mode = newMode;

    // Update active navbar pills
    document.querySelectorAll('.aha-mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });

    // Update active view container
    document.querySelectorAll('.aha-view').forEach(view => {
      view.classList.remove('active');
    });

    const activeView = document.getElementById(`ahaView_${newMode}`);
    if (activeView) activeView.classList.add('active');

    // Mode-specific initializations
    if (newMode === 'sorting') {
      this.loadNextSortingAnimal();
    } else if (newMode === 'explore') {
      this.renderExploreGrid('all');
    } else if (newMode === 'timed') {
      this.startTimedChallenge();
    } else if (newMode === 'memory') {
      this.initMemoryGrid();
    } else if (newMode === 'team') {
      this.initTeamMode();
    }

    this.updateStatsUI();
  }

  _bindModeButtons() {
    document.querySelectorAll('.aha-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.game.playSound('pick');
        this.switchMode(btn.dataset.mode);
      });
    });
  }

  // ── Stats UI Update ──────────────────────────────────────────────
  updateStatsUI() {
    const scoreEl = document.getElementById('ahaScoreDisplay');
    const starsEl = document.getElementById('ahaStarsDisplay');
    const countEl = document.getElementById('ahaCollectedCount');

    if (scoreEl) scoreEl.textContent = this.game.score;
    if (starsEl) starsEl.textContent = this.game.stars;
    if (countEl) countEl.textContent = `${this.game.completedAnimals.size}/${this.game.animals.length}`;

    // Update habitat percentage badges
    this.game.habitats.forEach(h => {
      const pct = this.game.getHabitatPercentage(h.id);
      const badge = document.getElementById(`ahaPct_${h.id}`);
      if (badge) badge.textContent = `${pct}%`;
    });
  }

  // ── 1. SORTING MODE (Drag & Drop + Tap-to-Place) ──────────────────
  loadNextSortingAnimal() {
    const animal = this.game.pickNextAnimal();
    this.renderCurrentAnimal(animal);
  }

  renderCurrentAnimal(animal) {
    const stage = document.getElementById('ahaAnimalStage');
    if (!stage) return;

    stage.innerHTML = `
      <div class="aha-stage-instruction">
        <span>🐾 Where does this animal live? Drag &amp; drop, tap a habitat, or use buttons!</span>
      </div>
      <div class="aha-animal-card" id="activeAnimalCard" draggable="true" data-animal-id="${animal.id}">
        <div class="aha-card-emoji">${animal.emoji}</div>
        <div class="aha-card-name">${animal.name}</div>
        <div class="aha-card-pills">
          <span class="aha-pill sound" onclick="animalUI.playCurrentAnimalSound()">${animal.sound} 🔊</span>
          <span class="aha-pill diet">${animal.diet}</span>
        </div>
      </div>
      
      <!-- Quick Destination Choice Buttons -->
      <div class="aha-stage-buttons" style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 14px; width: 100%;">
        <button type="button" class="aha-quick-btn" onclick="animalUI.handlePlacement('jungle')" style="background:#dcfce7; color:#15803d; border:2px solid #86efac; border-radius:14px; padding:8px 14px; font-family:'Fredoka',sans-serif; font-size:0.95rem; font-weight:800; cursor:pointer; transition:transform 0.15s;">
          🌴 [1] Jungle
        </button>
        <button type="button" class="aha-quick-btn" onclick="animalUI.handlePlacement('ocean')" style="background:#e0f2fe; color:#0369a1; border:2px solid #7dd3fc; border-radius:14px; padding:8px 14px; font-family:'Fredoka',sans-serif; font-size:0.95rem; font-weight:800; cursor:pointer; transition:transform 0.15s;">
          🌊 [2] Ocean
        </button>
        <button type="button" class="aha-quick-btn" onclick="animalUI.handlePlacement('desert')" style="background:#fef3c7; color:#92400e; border:2px solid #fde68a; border-radius:14px; padding:8px 14px; font-family:'Fredoka',sans-serif; font-size:0.95rem; font-weight:800; cursor:pointer; transition:transform 0.15s;">
          🏜️ [3] Desert
        </button>
        <button type="button" class="aha-quick-btn" onclick="animalUI.handlePlacement('forest')" style="background:#d1fae5; color:#065f46; border:2px solid #a7f3d0; border-radius:14px; padding:8px 14px; font-family:'Fredoka',sans-serif; font-size:0.95rem; font-weight:800; cursor:pointer; transition:transform 0.15s;">
          🌲 [4] Forest
        </button>
        <button type="button" class="aha-quick-btn" onclick="animalUI.handlePlacement('farm')" style="background:#ffedd5; color:#c2410c; border:2px solid #fed7aa; border-radius:14px; padding:8px 14px; font-family:'Fredoka',sans-serif; font-size:0.95rem; font-weight:800; cursor:pointer; transition:transform 0.15s;">
          🚜 [5] Farm
        </button>
      </div>

      <div style="display:flex; gap:10px; margin-top:10px; justify-content:center;">
        <button type="button" class="aha-ctrl-btn" onclick="animalUI.showCurrentHint()" style="background:#fffbeb; color:#b45309; border-color:#fde68a;">
          💡 Hint
        </button>
        <button type="button" class="aha-ctrl-btn" onclick="animalUI.loadNextSortingAnimal()" style="background:#f8fafc; color:#475569;">
          ⏭️ Skip Animal
        </button>
      </div>
    `;

    const card = document.getElementById('activeAnimalCard');
    this._attachDragEvents(card);
  }

  playCurrentAnimalSound() {
    if (this.game.currentAnimal) {
      this.game.playAnimalSound(this.game.currentAnimal.sound_type);
    }
  }

  _attachDragEvents(card) {
    if (!card) return;

    // 1. Mouse HTML5 Drag & Drop
    card.addEventListener('dragstart', (e) => {
      this.game.playSound('pick');
      this.draggedAnimal = this.game.currentAnimal;
      card.classList.add('selected');
      e.dataTransfer.setData('text/plain', this.game.currentAnimal.id);
      e.dataTransfer.effectAllowed = 'move';
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('selected');
      this.draggedAnimal = null;
    });

    // 2. Tap-to-select for mobile / smartboards
    card.addEventListener('pointerdown', (e) => {
      // Ignore clicks on inner sound pills
      if (e.target.closest('.sound')) return;

      this.game.playSound('pick');
      card.classList.toggle('selected');
      if (card.classList.contains('selected')) {
        this.selectedAnimalId = this.game.currentAnimal.id;
      } else {
        this.selectedAnimalId = null;
      }
    });
  }

  _bindDropzones() {
    document.querySelectorAll('.aha-habitat-dropzone').forEach(zone => {
      const habId = zone.dataset.habitat;

      // HTML5 Drag over & Drop
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        this.handlePlacement(habId);
      });

      // Pointer / Click Drop (for tap-to-select mode)
      zone.addEventListener('pointerdown', () => {
        if (this.selectedAnimalId) {
          this.handlePlacement(habId);
          this.selectedAnimalId = null;
        }
      });
    });
  }

  handlePlacement(habitatId) {
    const result = this.game.checkPlacement(habitatId);

    if (result.correct) {
      this.game.playSound('correct');
      this.game.playAnimalSound(result.animal.sound_type);

      // Add animal tag to resident list inside habitat card
      const residentsEl = document.getElementById(`ahaResidents_${habitatId}`);
      if (residentsEl) {
        const tag = document.createElement('span');
        tag.className = 'aha-resident-tag';
        tag.textContent = result.animal.emoji;
        tag.title = result.animal.name;
        residentsEl.appendChild(tag);
      }

      this.updateStatsUI();
      this.showFactModal(true, result);
    } else {
      this.game.playSound('wrong');
      this.showFactModal(false, result);
    }
  }

  // ── Fact / Feedback Modal ────────────────────────────────────────
  showFactModal(isCorrect, result) {
    const modal = document.getElementById('ahaFactModal');
    const dialog = document.getElementById('ahaFactDialog');
    if (!modal || !dialog) return;

    if (isCorrect) {
      dialog.className = 'aha-fact-dialog';
      dialog.innerHTML = `
        <div class="aha-fact-emoji">${result.animal.emoji}</div>
        <div class="aha-fact-title">Hooray! You Found My Home! 🎉</div>
        <div class="aha-fact-badge" style="background:#dcfce7; color:#15803d;">
          ${result.animal.name} lives in the ${result.correctHabitat.name} ${result.correctHabitat.emoji}
        </div>
        <div class="aha-fact-text">
          <strong>Fun Animal Fact:</strong><br>${result.funFact}
        </div>
        <button class="aha-fact-next-btn" id="ahaNextBtn">Next Animal ➔</button>
      `;
    } else {
      dialog.className = 'aha-fact-dialog wrong-dialog';
      dialog.innerHTML = `
        <div class="aha-fact-emoji">🤔</div>
        <div class="aha-fact-title">Not Quite There!</div>
        <div class="aha-fact-badge" style="background:#fef3c7; color:#92400e;">
          Helpful Hint:
        </div>
        <div class="aha-fact-text">
          ${result.hint}
        </div>
        <button class="aha-fact-next-btn" style="background: linear-gradient(135deg, #f59e0b, #d97706);" id="ahaNextBtn">Try Again ➔</button>
      `;
    }

    modal.classList.add('active');

    const nextBtn = document.getElementById('ahaNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        if (isCorrect) {
          this.loadNextSortingAnimal();
        }
      });
    }
  }

  _bindModals() {
    const modal = document.getElementById('ahaFactModal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
      });
    }
  }

  // ── 2. EXPLORE MODE (Encyclopedia & Sound Board) ─────────────────
  _bindExploreView() {
    document.querySelectorAll('.aha-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.aha-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.game.playSound('pick');
        this.renderExploreGrid(btn.dataset.filter);
      });
    });
  }

  renderExploreGrid(filter) {
    const grid = document.getElementById('ahaExploreGrid');
    if (!grid) return;

    let items = this.game.animals;
    if (filter && filter !== 'all') {
      items = items.filter(a => a.habitat === filter);
    }

    grid.innerHTML = items.map(animal => {
      const hab = this.game.habitats.find(h => h.id === animal.habitat) || {};
      return `
        <div class="aha-explore-card" onclick="animalUI.playExploreSound('${animal.id}')">
          <div class="explore-emoji">${animal.emoji}</div>
          <div class="explore-name">${animal.name}</div>
          <div class="explore-habitat" style="background: ${hab.bg_gradient || '#e2e8f0'}; color: #fff;">
            ${hab.name || animal.habitat}
          </div>
          <div style="font-size: 0.78rem; font-weight: 800; color: #ea580c; margin: 2px 0;">
            ${animal.sound} 🔊
          </div>
          <div class="explore-fact">${animal.fun_fact}</div>
        </div>
      `;
    }).join('');
  }

  playExploreSound(animalId) {
    const animal = this.game.animals.find(a => a.id === animalId);
    if (animal) {
      this.game.playAnimalSound(animal.sound_type);
    }
  }

  // ── 3. TIMED CHALLENGE MODE ──────────────────────────────────────
  startTimedChallenge() {
    this.game.timedScore = 0;
    this.game.timerSeconds = 60;
    this.updateTimedUI();

    if (this.game.timerInterval) clearInterval(this.game.timerInterval);

    this.game.timerInterval = setInterval(() => {
      this.game.timerSeconds--;
      this.updateTimedUI();

      if (this.game.timerSeconds <= 0) {
        clearInterval(this.game.timerInterval);
        this.game.playSound('victory');
        alert(`⏱️ Time's Up! You placed ${this.game.timedScore} animals correctly!`);
      }
    }, 1000);

    this.loadNextTimedAnimal();
  }

  updateTimedUI() {
    const timeEl = document.getElementById('ahaTimedClock');
    const scoreEl = document.getElementById('ahaTimedScore');
    if (timeEl) timeEl.textContent = `${this.game.timerSeconds}s`;
    if (scoreEl) scoreEl.textContent = this.game.timedScore;
  }

  loadNextTimedAnimal() {
    const animal = this.game.pickNextAnimal();
    const stage = document.getElementById('ahaTimedStage');
    if (!stage) return;

    stage.innerHTML = `
      <div class="aha-animal-card" style="cursor: pointer;" onclick="animalUI.handleTimedQuickPrompt('${animal.id}')">
        <div class="aha-card-emoji">${animal.emoji}</div>
        <div class="aha-card-name">${animal.name}</div>
        <div style="font-size:0.85rem; font-weight:800; color:#0284c7; margin-top:4px;">Tap destination below ➔</div>
      </div>
    `;
  }

  handleTimedQuickPrompt(animalId) {
    this.selectedAnimalId = animalId;
    this.game.playSound('pick');
  }

  // ── 4. MEMORY MODE (Habitat Match Grid) ──────────────────────────
  initMemoryGrid() {
    const grid = document.getElementById('ahaMemoryGrid');
    if (!grid) return;

    // Pick 6 random animal pairs from database
    const shuffledAnimals = [...this.game.animals].sort(() => 0.5 - Math.random()).slice(0, 6);
    const deck = [];

    shuffledAnimals.forEach(animal => {
      const hab = this.game.habitats.find(h => h.id === animal.habitat);
      deck.push({ type: 'animal', id: animal.id, content: animal.emoji, matchId: animal.id });
      deck.push({ type: 'habitat', id: `${animal.id}_hab`, content: hab.emoji, matchId: animal.id, label: hab.name });
    });

    deck.sort(() => 0.5 - Math.random());
    this.memoryCards = deck;
    this.flippedCards = [];

    grid.innerHTML = deck.map((c, i) => `
      <div class="aha-memory-card hidden" data-index="${i}" onclick="animalUI.flipMemoryCard(${i})">
        ${c.content}
      </div>
    `).join('');
  }

  flipMemoryCard(index) {
    const cardEl = document.querySelector(`.aha-memory-card[data-index="${index}"]`);
    if (!cardEl || !cardEl.classList.contains('hidden') || this.flippedCards.length >= 2) return;

    cardEl.classList.remove('hidden');
    this.game.playSound('pick');
    this.flippedCards.push({ index, card: this.memoryCards[index], el: cardEl });

    if (this.flippedCards.length === 2) {
      const [c1, c2] = this.flippedCards;
      if (c1.card.matchId === c2.card.matchId) {
        // Matched!
        this.game.playSound('correct');
        c1.el.classList.add('matched');
        c2.el.classList.add('matched');
        this.flippedCards = [];
        this.game.score += 50;
        this.updateStatsUI();
      } else {
        // Mismatch - flip back
        setTimeout(() => {
          c1.el.classList.add('hidden');
          c2.el.classList.add('hidden');
          this.flippedCards = [];
        }, 900);
      }
    }
  }

  // ── 5. RED VS BLUE TEAM COMPETITION ──────────────────────────────
  initTeamMode() {
    this.game.teamActive = 'red';
    this.game.teamRedScore = 0;
    this.game.teamBlueScore = 0;
    this.updateTeamUI();
    this.loadNextTeamAnimal();
  }

  updateTeamUI() {
    const redBox = document.getElementById('ahaRedBox');
    const blueBox = document.getElementById('ahaBlueBox');
    const rScore = document.getElementById('ahaRedScore');
    const bScore = document.getElementById('ahaBlueScore');

    if (redBox) redBox.classList.toggle('active-turn', this.game.teamActive === 'red');
    if (blueBox) blueBox.classList.toggle('active-turn', this.game.teamActive === 'blue');
    if (rScore) rScore.textContent = this.game.teamRedScore;
    if (bScore) bScore.textContent = this.game.teamBlueScore;
  }

  loadNextTeamAnimal() {
    const animal = this.game.pickNextAnimal();
    const stage = document.getElementById('ahaTeamStage');
    if (!stage) return;

    const teamColor = this.game.teamActive === 'red' ? '#dc2626' : '#2563eb';
    const teamName = this.game.teamActive === 'red' ? '🔴 Red Team' : '🔵 Blue Team';

    stage.innerHTML = `
      <div style="font-weight:900; font-size:1.1rem; color:${teamColor}; margin-bottom:6px;">
        ${teamName}'s Turn to Place:
      </div>
      <div class="aha-animal-card" style="max-width:240px;">
        <div class="aha-card-emoji">${animal.emoji}</div>
        <div class="aha-card-name">${animal.name}</div>
      </div>
    `;
  }

  handleTeamPlacement(habitatId) {
    const isCorrect = (this.game.currentAnimal.habitat === habitatId);

    if (isCorrect) {
      this.game.playSound('correct');
      if (this.game.teamActive === 'red') {
        this.game.teamRedScore += 10;
      } else {
        this.game.teamBlueScore += 10;
      }
    } else {
      this.game.playSound('wrong');
    }

    // Switch team turn
    this.game.teamActive = this.game.teamActive === 'red' ? 'blue' : 'red';
    this.updateTeamUI();
    this.loadNextTeamAnimal();
  }
}

// ── Global Instance Setup ──────────────────────────────────────────
let animalGame = null;
let animalUI = null;
