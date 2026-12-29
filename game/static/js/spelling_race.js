/**
 * Missing Letters – Spelling Race (Rabbit vs Tortoise)
 * 
 * TURN-BASED MECHANICS:
 * - Red Team controls Rabbit 🐇 (Left).
 * - Blue Team controls Tortoise 🐢 (Right).
 * - Each team gets an active turn with their own countdown timer!
 * - IF RED GIVES A WRONG ANSWER -> Chance immediately PASSES to BLUE TEAM!
 * - IF ACTIVE TEAM DOES NOT ANSWER IN TIME -> Time's up, chance immediately PASSES to the other team!
 * - When RED answers correctly -> RABBIT moves forward exactly ONE STEP!
 * - When BLUE answers correctly -> TORTOISE moves forward exactly ONE STEP!
 * - An incorrect answer NEVER moves any animal.
 * - Only award one step per winning round.
 */

class SpellingRaceGame {
    constructor(config = {}) {
        this.targetSteps = parseInt(config.steps) || 7;
        this.turnTimeLimit = parseInt(config.timer) || 8; // Default 8s per team turn
        this.grade = config.grade || "2";
        this.category = config.category || "all";

        // Race & Turn State
        this.redStep = 0;
        this.blueStep = 0;
        this.redScore = 0;
        this.blueScore = 0;
        this.roundNumber = 1;
        this.roundOpener = "red";       // Who opened the current round
        this.activeTurn = "red";        // 'red' or 'blue'
        this.nextTurnStarter = "red";   // Guarantees next chance alternates to other team on correct
        this.roundAttempts = 0;         // 0 = first attempt, 1 = second attempt after pass, 2 = round done
        this.roundActive = false;
        this.turnTimeLeft = this.turnTimeLimit;
        this.timerInterval = null;
        this.isGameOver = false;

        // Sound System
        this.soundEnabled = true;
        this.audioCtx = null;
        this.initAudio();

        // Cached Questions
        this.currentQuestions = config.initialQuestions || null;

        // DOM Elements
        this.cacheDOMElements();

        // Build Stepping Stones
        this.buildTrackMilestones();

        // Bind Controls & Keyboards
        this.bindEvents();

        // Start Round 1
        this.startNewRound(this.currentQuestions);
    }

    initAudio() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioCtx = new AudioContext();
        } catch (e) {
            console.warn("Web Audio not supported", e);
        }
    }

    playTone(freq, type, duration, delay = 0, gain = 0.2) {
        if (!this.soundEnabled || !this.audioCtx) return;
        try {
            if (this.audioCtx.state === "suspended") {
                this.audioCtx.resume();
            }
            const now = this.audioCtx.currentTime + delay;
            const osc = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            g.gain.setValueAtTime(gain, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(g);
            g.connect(this.audioCtx.destination);

            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {}
    }

    playKeyTap() {
        this.playTone(520, "sine", 0.08, 0, 0.14);
    }

    playCorrectChime() {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((f, i) => this.playTone(f, "triangle", 0.25, i * 0.06, 0.2));
    }

    playWrongBuzzer() {
        this.playTone(180, "sawtooth", 0.25, 0, 0.16);
        this.playTone(135, "sawtooth", 0.35, 0.1, 0.16);
    }

    playPassWhistle() {
        this.playTone(350, "sine", 0.12, 0, 0.18);
        this.playTone(550, "sine", 0.20, 0.08, 0.22);
    }

    playRabbitHop() {
        if (!this.soundEnabled || !this.audioCtx) return;
        try {
            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
            g.gain.setValueAtTime(0.22, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(g);
            g.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        } catch (e) {}
    }

    playTortoiseStep() {
        if (!this.soundEnabled || !this.audioCtx) return;
        try {
            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
            g.gain.setValueAtTime(0.2, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.connect(g);
            g.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.2);
        } catch (e) {}
    }

    playVictoryMarch() {
        const fanfare = [
            { f: 523.25, d: 0.18, t: 0 },
            { f: 659.25, d: 0.18, t: 0.18 },
            { f: 783.99, d: 0.18, t: 0.36 },
            { f: 1046.50, d: 0.55, t: 0.54 },
            { f: 880.00, d: 0.25, t: 0.8 },
            { f: 1046.50, d: 0.85, t: 1.05 },
        ];
        fanfare.forEach(n => this.playTone(n.f, "triangle", n.d, n.t, 0.28));
    }

    cacheDOMElements() {
        this.timerDisplay = document.getElementById("roundTimerDisplay");
        this.timerPill = document.getElementById("roundTimerPill");
        this.announcerBanner = document.getElementById("roundAnnouncerBanner");
        this.turnPassBanner = document.getElementById("turnPassBanner");

        // Red Team
        this.redPanel = document.getElementById("redTeamPanel");
        this.redScoreDisplay = document.getElementById("redScoreDisplay");
        this.redStepDisplay = document.getElementById("redStepDisplay");
        this.redTilesContainer = document.getElementById("redTilesContainer");
        this.redHintDisplay = document.getElementById("redHintDisplay");
        this.redOptionsGrid = document.getElementById("redOptionsGrid");
        this.redFeedbackBar = document.getElementById("redFeedbackBar");
        this.redRabbit = document.getElementById("redRabbitCharacter");
        this.redTrackMilestones = document.getElementById("redTrackMilestones");
        this.redTurnBadge = document.getElementById("redTurnBadge");
        this.redTurnSeconds = document.getElementById("redTurnSeconds");
        this.redTurnBar = document.getElementById("redTurnBar");

        // Blue Team
        this.bluePanel = document.getElementById("blueTeamPanel");
        this.blueScoreDisplay = document.getElementById("blueScoreDisplay");
        this.blueStepDisplay = document.getElementById("blueStepDisplay");
        this.blueTilesContainer = document.getElementById("blueTilesContainer");
        this.blueHintDisplay = document.getElementById("blueHintDisplay");
        this.blueOptionsGrid = document.getElementById("blueOptionsGrid");
        this.blueFeedbackBar = document.getElementById("blueFeedbackBar");
        this.blueTortoise = document.getElementById("blueTortoiseCharacter");
        this.blueTrackMilestones = document.getElementById("blueTrackMilestones");
        this.blueTurnBadge = document.getElementById("blueTurnBadge");
        this.blueTurnSeconds = document.getElementById("blueTurnSeconds");
        this.blueTurnBar = document.getElementById("blueTurnBar");

        // Victory Modal
        this.victoryModal = document.getElementById("victoryModal");
        this.victoryAvatar = document.getElementById("victoryAvatar");
        this.victoryTitle = document.getElementById("victoryTitle");
        this.victorySubtitle = document.getElementById("victorySubtitle");
        this.victoryRoundsStat = document.getElementById("victoryRoundsStat");
        this.victoryLeadStat = document.getElementById("victoryLeadStat");

        // Selectors
        this.gradeSelect = document.getElementById("gradeSelect");
        this.lengthSelect = document.getElementById("lengthSelect");
        this.timerSelect = document.getElementById("timerSelect");
        this.soundToggleBtn = document.getElementById("soundToggleBtn");
    }

    buildTrackMilestones() {
        this.renderMilestonesForLane(this.redTrackMilestones, "red");
        this.renderMilestonesForLane(this.blueTrackMilestones, "blue");
    }

    renderMilestonesForLane(container, team) {
        if (!container) return;
        container.innerHTML = "";
        for (let i = 0; i <= this.targetSteps; i++) {
            const stone = document.createElement("div");
            stone.className = "stepping-stone";
            stone.dataset.step = i;
            if (i === 0) {
                stone.textContent = "🏁";
                stone.title = "Start";
                stone.classList.add("active");
            } else if (i === this.targetSteps) {
                stone.textContent = "🏆";
                stone.classList.add("finish");
                stone.title = "Finish Line";
            } else {
                stone.textContent = i;
            }
            container.appendChild(stone);
        }
    }

    bindEvents() {
        if (this.gradeSelect) {
            this.gradeSelect.addEventListener("change", (e) => {
                this.grade = e.target.value;
                this.fetchNewRoundQuestions();
            });
        }

        if (this.lengthSelect) {
            this.lengthSelect.addEventListener("change", (e) => {
                this.targetSteps = parseInt(e.target.value);
                this.buildTrackMilestones();
                this.resetRace();
            });
        }

        if (this.timerSelect) {
            this.timerSelect.addEventListener("change", (e) => {
                this.turnTimeLimit = parseInt(e.target.value);
                this.turnTimeLeft = this.turnTimeLimit;
                this.updateTurnTimerUI();
            });
        }

        if (this.soundToggleBtn) {
            this.soundToggleBtn.addEventListener("click", () => {
                this.soundEnabled = !this.soundEnabled;
                this.soundToggleBtn.innerHTML = this.soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
            });
        }

        document.querySelectorAll(".full-keyboard-toggle").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const targetId = e.currentTarget.dataset.target;
                const azContainer = document.getElementById(targetId);
                if (azContainer) {
                    azContainer.classList.toggle("active");
                    e.currentTarget.textContent = azContainer.classList.contains("active") 
                        ? "▲ Hide Full A-Z Keypad" 
                        : "▼ Show Full A-Z Keypad (Smartboard)";
                }
            });
        });

        // Physical Keyboard Handler: routes directly to whichever team has the active turn!
        window.addEventListener("keydown", (e) => this.handlePhysicalKeyboard(e));
    }

    handlePhysicalKeyboard(e) {
        if (this.isGameOver || !this.roundActive) return;
        if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

        const key = e.key.toUpperCase();
        const activeTeam = this.activeTurn;

        // Hotkeys 1, 2, 3, 4: selects from active team's options
        let optionIndex = null;
        if (["1", "2", "3", "4"].includes(key)) {
            optionIndex = parseInt(key) - 1;
        } else if (e.code && e.code.startsWith("Numpad")) {
            const digit = e.code.replace("Numpad", "");
            if (["1", "2", "3", "4"].includes(digit)) {
                optionIndex = parseInt(digit) - 1;
            }
        }

        if (optionIndex !== null) {
            e.preventDefault();
            this.triggerOptionByIndex(activeTeam, optionIndex);
            return;
        }

        // Direct Letter Keys A - Z
        if (/^[A-Z]$/.test(key)) {
            e.preventDefault();
            this.submitLetterGuess(activeTeam, key);
        }
    }

    triggerOptionByIndex(team, index) {
        const container = team === "red" ? this.redOptionsGrid : this.blueOptionsGrid;
        const btns = container.querySelectorAll(".option-btn");
        if (btns[index]) {
            btns[index].classList.add("pressed");
            setTimeout(() => btns[index].classList.remove("pressed"), 140);
            const letter = btns[index].dataset.letter;
            this.submitLetterGuess(team, letter);
        }
    }

    startNewRound(questionsData = null) {
        if (this.isGameOver) return;
        this.roundActive = true;
        this.roundAttempts = 0;

        // USER RULE: IF ANSWER WAS CORRECT, NEXT CHANCE GOES TO THE OTHER TEAM!
        if (this.nextTurnStarter) {
            this.activeTurn = this.nextTurnStarter;
            this.roundOpener = this.activeTurn;
            this.nextTurnStarter = null;
        } else {
            this.activeTurn = (this.roundNumber % 2 === 1) ? "red" : "blue";
            this.roundOpener = this.activeTurn;
        }

        this.turnTimeLeft = this.turnTimeLimit;

        if (questionsData) {
            this.currentQuestions = questionsData;
            this.renderRoundQuestions();
            this.applyTurnState();
            this.startTurnTimer();
        } else {
            this.fetchNewRoundQuestions();
        }
    }

    async fetchNewRoundQuestions() {
        if (typeof window.generateSpellingRoundLocal === "function") {
            const localData = window.generateSpellingRoundLocal(this.grade, this.category);
            if (window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost") {
                this.currentQuestions = localData;
                this.renderRoundQuestions();
                this.applyTurnState();
                this.startTurnTimer();
                return;
            }
        }
        try {
            const res = await fetch(`/api/spelling/round/?grade=${this.grade}&category=${this.category}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            this.currentQuestions = data;
            this.renderRoundQuestions();
            this.applyTurnState();
            this.startTurnTimer();
        } catch (err) {
            if (typeof window.generateSpellingRoundLocal === "function") {
                this.currentQuestions = window.generateSpellingRoundLocal(this.grade, this.category);
                this.renderRoundQuestions();
                this.applyTurnState();
                this.startTurnTimer();
            } else {
                console.error("Failed to load spelling questions", err);
            }
        }
    }

    renderRoundQuestions() {
        if (!this.currentQuestions) return;

        // Render Red Team (Rabbit) Word
        this.renderTeamTiles("red", this.currentQuestions.red);
        this.renderTeamOptions("red", this.currentQuestions.red);

        // Render Blue Team (Tortoise) Word
        this.renderTeamTiles("blue", this.currentQuestions.blue);
        this.renderTeamOptions("blue", this.currentQuestions.blue);
    }

    applyTurnState() {
        const isRed = this.activeTurn === "red";

        // Red Panel State
        if (this.redPanel) {
            if (isRed) {
                this.redPanel.classList.remove("inactive");
                this.redPanel.classList.add("active-turn");
            } else {
                this.redPanel.classList.remove("active-turn");
                this.redPanel.classList.add("inactive");
            }
        }

        // Blue Panel State
        if (this.bluePanel) {
            if (!isRed) {
                this.bluePanel.classList.remove("inactive");
                this.bluePanel.classList.add("active-turn");
            } else {
                this.bluePanel.classList.remove("active-turn");
                this.bluePanel.classList.add("inactive");
            }
        }

        // Turn Badges
        if (this.redTurnBadge) {
            if (isRed) {
                this.redTurnBadge.className = "team-turn-badge active-turn";
                this.redTurnBadge.textContent = "🎯 YOUR TURN TO SPELL!";
            } else {
                this.redTurnBadge.className = "team-turn-badge waiting";
                this.redTurnBadge.textContent = "🔒 WAITING FOR BLUE...";
            }
        }

        if (this.blueTurnBadge) {
            if (!isRed) {
                this.blueTurnBadge.className = "team-turn-badge active-turn";
                this.blueTurnBadge.textContent = "🎯 YOUR TURN TO SPELL!";
            } else {
                this.blueTurnBadge.className = "team-turn-badge waiting";
                this.blueTurnBadge.textContent = "🔒 WAITING FOR RED...";
            }
        }

        // Update Round Banner
        if (this.announcerBanner) {
            const teamTitle = isRed ? "RED TEAM (Rabbit 🐇)" : "BLUE TEAM (Tortoise 🐢)";
            this.announcerBanner.innerHTML = `Round ${this.roundNumber}: Active Turn 👉 <strong>${teamTitle}</strong>`;
        }

        // Feedbacks
        if (isRed) {
            this.setFeedback("red", "idle", `Your turn! Tap or type the missing letter (${this.turnTimeLimit}s)!`);
            this.setFeedback("blue", "idle", `Waiting for Red... Be ready if they miss!`);
        } else {
            this.setFeedback("blue", "idle", `Your turn! Tap or type the missing letter (${this.turnTimeLimit}s)!`);
            this.setFeedback("red", "idle", `Waiting for Blue... Be ready if they miss!`);
        }

        this.updateTurnTimerUI();
    }

    renderTeamTiles(team, qData) {
        const container = team === "red" ? this.redTilesContainer : this.blueTilesContainer;
        const hintEl = team === "red" ? this.redHintDisplay : this.blueHintDisplay;

        if (!container || !qData) return;

        container.innerHTML = "";
        qData.masked_list.forEach((ch, idx) => {
            const tile = document.createElement("div");
            tile.className = "letter-tile";
            if (idx === qData.missing_index) {
                tile.classList.add("missing");
                tile.textContent = "?";
                tile.id = `${team}MissingTile`;
            } else {
                tile.textContent = ch;
            }
            container.appendChild(tile);
        });

        if (hintEl) {
            hintEl.textContent = `💡 Hint: ${qData.hint}`;
        }
    }

    renderTeamOptions(team, qData) {
        const grid = team === "red" ? this.redOptionsGrid : this.blueOptionsGrid;
        if (!grid || !qData) return;

        grid.innerHTML = "";
        const hotkeys = ["[1]", "[2]", "[3]", "[4]"];

        qData.options.forEach((letter, idx) => {
            const btn = document.createElement("button");
            btn.className = "option-btn";
            btn.dataset.team = team;
            btn.dataset.letter = letter;
            btn.innerHTML = `
                <span>${letter}</span>
                <span class="hotkey-hint">${hotkeys[idx] || ""}</span>
            `;

            btn.addEventListener("click", () => {
                if (team !== this.activeTurn) {
                    this.announceTurnPass(`⏳ Not your turn! Waiting for ${this.activeTurn.toUpperCase()}!`, 1200);
                    return;
                }
                btn.classList.add("pressed");
                setTimeout(() => btn.classList.remove("pressed"), 120);
                this.submitLetterGuess(team, letter);
            });

            grid.appendChild(btn);
        });

        // Full A-Z Keyboard
        const azContainer = document.getElementById(`${team}FullAzKeyboard`);
        if (azContainer && azContainer.children.length === 0) {
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(char => {
                const azBtn = document.createElement("button");
                azBtn.className = "az-key-btn";
                azBtn.textContent = char;
                azBtn.addEventListener("click", () => {
                    if (team !== this.activeTurn) {
                        this.announceTurnPass(`⏳ Not your turn! Waiting for ${this.activeTurn.toUpperCase()}!`, 1200);
                        return;
                    }
                    this.submitLetterGuess(team, char);
                });
                azContainer.appendChild(azBtn);
            });
        }
    }

    startTurnTimer() {
        clearInterval(this.timerInterval);
        this.turnTimeLeft = this.turnTimeLimit;
        this.updateTurnTimerUI();

        this.timerInterval = setInterval(() => {
            if (!this.roundActive || this.isGameOver) {
                clearInterval(this.timerInterval);
                return;
            }

            this.turnTimeLeft -= 1;
            this.updateTurnTimerUI();

            if (this.turnTimeLeft <= 0) {
                clearInterval(this.timerInterval);
                this.handleTurnTimeout();
            }
        }, 1000);
    }

    updateTurnTimerUI() {
        const secs = Math.max(0, this.turnTimeLeft);
        const pct = Math.max(0, Math.min(100, (this.turnTimeLeft / this.turnTimeLimit) * 100));

        // Top main header pill
        if (this.timerDisplay) this.timerDisplay.textContent = `${secs}s`;
        if (this.timerPill) {
            if (secs <= 2 && secs > 0) {
                this.timerPill.classList.add("urgent");
                this.playTone(600, "sine", 0.08, 0, 0.1);
            } else {
                this.timerPill.classList.remove("urgent");
            }
        }

        // Active Team's Countdown Bar in Panel
        if (this.activeTurn === "red") {
            if (this.redTurnSeconds) this.redTurnSeconds.textContent = `${secs}s`;
            if (this.redTurnBar) {
                this.redTurnBar.style.width = `${pct}%`;
                if (secs <= 2) this.redTurnBar.classList.add("urgent");
                else this.redTurnBar.classList.remove("urgent");
            }
            if (this.blueTurnBar) this.blueTurnBar.style.width = "0%";
            if (this.blueTurnSeconds) this.blueTurnSeconds.textContent = "--";
        } else {
            if (this.blueTurnSeconds) this.blueTurnSeconds.textContent = `${secs}s`;
            if (this.blueTurnBar) {
                this.blueTurnBar.style.width = `${pct}%`;
                if (secs <= 2) this.blueTurnBar.classList.add("urgent");
                else this.blueTurnBar.classList.remove("urgent");
            }
            if (this.redTurnBar) this.redTurnBar.style.width = "0%";
            if (this.redTurnSeconds) this.redTurnSeconds.textContent = "--";
        }
    }

    /**
     * Submit a letter guess for the active team.
     * TURN RULES:
     * - IF ANSWER IS CORRECT -> That animal moves 1 step, and NEXT CHANCE GOES TO OTHER TEAM!
     * - IF ANSWER IS WRONG -> Chance immediately passes to the other team!
     * - IF TIMEOUT -> Chance immediately passes to the other team!
     */
    submitLetterGuess(team, chosenLetter) {
        if (!this.roundActive || this.isGameOver) return false;
        if (team !== this.activeTurn) return false;

        const qData = team === "red" ? this.currentQuestions?.red : this.currentQuestions?.blue;
        if (!qData) return false;

        const isCorrect = chosenLetter.toUpperCase() === qData.correct_letter.toUpperCase();
        this.playKeyTap();

        if (isCorrect) {
            // === ACTIVE TEAM ANSWERED CORRECTLY! ===
            this.roundActive = false;
            clearInterval(this.timerInterval);

            // Fill missing tiles on both panels so both sides see the completed word
            ["red", "blue"].forEach(t => {
                const missingTile = document.getElementById(`${t}MissingTile`);
                if (missingTile) {
                    missingTile.textContent = qData.correct_letter;
                    missingTile.classList.remove("missing");
                    missingTile.classList.add("filled");
                }
            });

            const optBtn = document.querySelector(`.option-btn[data-team="${team}"][data-letter="${chosenLetter}"]`);
            if (optBtn) optBtn.classList.add("correct");

            this.playCorrectChime();

            // CRITICAL MOVEMENT RULE:
            // When RED wins -> ONLY RABBIT moves forward 1 step!
            // When BLUE wins -> ONLY TORTOISE moves forward 1 step!
            const isSteal = this.roundAttempts > 0;
            const otherTeam = (team === "red") ? "blue" : "red";
            const otherTeamTitle = (team === "red") ? "BLUE TEAM 🐢" : "RED TEAM 🐇";

            // CRITICAL USER REQUIREMENT:
            // "IF ANSWERS IS COORECT NEXT CHANCE GOE TO OTHER TEAM"
            // The OTHER team is guaranteed to receive the next chance!
            this.nextTurnStarter = otherTeam;

            if (team === "red") {
                this.redScore++;
                this.redStep++;
                const prefix = isSteal ? "🎉 RED STEALS & SCORES!" : "🎉 CORRECT!";
                this.setFeedback("red", "correct", `${prefix} ${qData.word} — Rabbit hops 1 step! Next turn 👉 ${otherTeamTitle}!`);
                this.setFeedback("blue", "idle", `Rabbit advances! Next chance belongs to YOU 👉 BLUE TEAM!`);
                this.announceTurnPass(`${prefix} NEXT CHANCE GOES TO BLUE TEAM! 🐢`, 2200);
                this.animateRacerStep("red");
            } else {
                this.blueScore++;
                this.blueStep++;
                const prefix = isSteal ? "🎉 BLUE STEALS & SCORES!" : "🎉 CORRECT!";
                this.setFeedback("blue", "correct", `${prefix} ${qData.word} — Tortoise steps 1 step! Next turn 👉 ${otherTeamTitle}!`);
                this.setFeedback("red", "idle", `Tortoise advances! Next chance belongs to YOU 👉 RED TEAM!`);
                this.announceTurnPass(`${prefix} NEXT CHANCE GOES TO RED TEAM! 🐇`, 2200);
                this.animateRacerStep("blue");
            }

            this.updateScoresAndStepsUI();

            // Check if victory reached
            if (this.redStep >= this.targetSteps || this.blueStep >= this.targetSteps) {
                setTimeout(() => this.triggerRaceVictory(team), 800);
            } else {
                this.roundNumber++;
                setTimeout(() => this.startNewRound(), 2200);
            }
            return true;
        } else {
            // === WRONG ANSWER! ===
            this.playWrongBuzzer();
            const optBtn = document.querySelector(`.option-btn[data-team="${team}"][data-letter="${chosenLetter}"]`);
            if (optBtn) {
                optBtn.classList.add("wrong");
                setTimeout(() => optBtn.classList.remove("wrong"), 800);
            }

            this.roundAttempts++;

            if (this.roundAttempts < 2) {
                // CHANCE PASSES TO THE OTHER TEAM!
                const nextTeam = team === "red" ? "blue" : "red";
                this.playPassWhistle();
                this.setFeedback(team, "wrong", `❌ '${chosenLetter}' is incorrect! Chance passes to ${nextTeam.toUpperCase()}!`);
                this.announceTurnPass(`❌ WRONG! CHANCE PASSES TO ${nextTeam.toUpperCase()}! 🎯`, 2000);

                // Disable this wrong letter on the other team's options so they don't pick it
                const otherOptBtn = document.querySelector(`.option-btn[data-team="${nextTeam}"][data-letter="${chosenLetter}"]`);
                if (otherOptBtn) {
                    otherOptBtn.classList.add("wrong");
                    otherOptBtn.disabled = true;
                    otherOptBtn.style.opacity = "0.35";
                    otherOptBtn.style.pointerEvents = "none";
                }

                // Switch active turn & restart timer for other team
                this.activeTurn = nextTeam;
                this.applyTurnState();
                this.startTurnTimer();
            } else {
                // BOTH TEAMS MISSED!
                this.roundActive = false;
                clearInterval(this.timerInterval);
                this.setFeedback("red", "wrong", `❌ Missed! Word was ${qData.word}.`);
                this.setFeedback("blue", "wrong", `❌ Missed! Word was ${qData.word}.`);
                this.announceTurnPass(`❌ BOTH TEAMS MISSED! Neither animal moves.`, 2200);
                this.revealMissingTiles();

                // Next round opens with whoever didn't open this round
                const otherTeam = (this.roundOpener === "red") ? "blue" : "red";
                this.nextTurnStarter = otherTeam;

                this.roundNumber++;
                setTimeout(() => this.startNewRound(), 2200);
            }
            return false;
        }
    }

    /**
     * IF ACTIVE TEAM DOES NOT ANSWER IN TIME -> CHANCE PASSES TO OTHER TEAM!
     */
    handleTurnTimeout() {
        if (!this.roundActive) return;
        this.playWrongBuzzer();
        const timedOutTeam = this.activeTurn;
        this.roundAttempts++;

        if (this.roundAttempts < 2) {
            // Chance passes to the other team!
            const nextTeam = timedOutTeam === "red" ? "blue" : "red";
            this.playPassWhistle();
            this.setFeedback(timedOutTeam, "wrong", `⏱️ Time's up! Chance passes to ${nextTeam.toUpperCase()}!`);
            this.announceTurnPass(`⏱️ TIME'S UP! CHANCE PASSES TO ${nextTeam.toUpperCase()}! 🎯`, 2000);

            // Switch active turn & restart timer for other team
            this.activeTurn = nextTeam;
            this.applyTurnState();
            this.startTurnTimer();
        } else {
            // BOTH TEAMS TIMED OUT!
            this.roundActive = false;
            clearInterval(this.timerInterval);
            this.setFeedback("red", "wrong", `⏱️ Time's up for both teams! No steps awarded.`);
            this.setFeedback("blue", "wrong", `⏱️ Time's up for both teams! No steps awarded.`);
            this.announceTurnPass(`⏱️ TIME'S UP FOR BOTH TEAMS! No steps awarded.`, 2200);
            this.revealMissingTiles();

            // Next round opens with whoever didn't open this round
            const otherTeam = (this.roundOpener === "red") ? "blue" : "red";
            this.nextTurnStarter = otherTeam;

            this.roundNumber++;
            setTimeout(() => this.startNewRound(), 2200);
        }
    }

    revealMissingTiles() {
        if (!this.currentQuestions) return;
        const redTile = document.getElementById("redMissingTile");
        if (redTile) {
            redTile.textContent = this.currentQuestions.red.correct_letter;
            redTile.classList.remove("missing");
        }
        const blueTile = document.getElementById("blueMissingTile");
        if (blueTile) {
            blueTile.textContent = this.currentQuestions.blue.correct_letter;
            blueTile.classList.remove("missing");
        }
    }

    announceTurnPass(message, duration = 1800) {
        if (!this.turnPassBanner) return;
        this.turnPassBanner.textContent = message;
        this.turnPassBanner.classList.add("show");
        clearTimeout(this.bannerTimeout);
        this.bannerTimeout = setTimeout(() => {
            this.turnPassBanner.classList.remove("show");
        }, duration);
    }

    setFeedback(team, type, message) {
        const bar = team === "red" ? this.redFeedbackBar : this.blueFeedbackBar;
        if (!bar) return;
        bar.className = `round-feedback-bar ${type}`;
        bar.textContent = message;
    }

    animateRacerStep(team) {
        if (team === "red") {
            this.playRabbitHop();
            if (this.redRabbit) {
                this.redRabbit.classList.remove("idle");
                this.redRabbit.classList.add("hopping");
                setTimeout(() => {
                    this.redRabbit.classList.remove("hopping");
                    this.redRabbit.classList.add("idle");
                }, 700);
            }
        } else {
            this.playTortoiseStep();
            if (this.blueTortoise) {
                this.blueTortoise.classList.remove("idle");
                this.blueTortoise.classList.add("crawling");
                setTimeout(() => {
                    this.blueTortoise.classList.remove("crawling");
                    this.blueTortoise.classList.add("idle");
                }, 700);
            }
        }
        this.updateMilestoneHighlights();
    }

    updateScoresAndStepsUI() {
        if (this.redScoreDisplay) this.redScoreDisplay.textContent = this.redScore;
        if (this.blueScoreDisplay) this.blueScoreDisplay.textContent = this.blueScore;

        if (this.redStepDisplay) this.redStepDisplay.textContent = `${this.redStep} / ${this.targetSteps}`;
        if (this.blueStepDisplay) this.blueStepDisplay.textContent = `${this.blueStep} / ${this.targetSteps}`;

        const redPct = Math.min(100, (this.redStep / this.targetSteps) * 100);
        const bluePct = Math.min(100, (this.blueStep / this.targetSteps) * 100);

        if (this.redRabbit) {
            this.redRabbit.style.left = `calc(80px + ${redPct * 0.78}%)`;
            const tag = document.getElementById("redRabbitTag");
            if (tag) tag.textContent = `Step ${this.redStep}`;
        }

        if (this.blueTortoise) {
            this.blueTortoise.style.left = `calc(80px + ${bluePct * 0.78}%)`;
            const tag = document.getElementById("blueTortoiseTag");
            if (tag) tag.textContent = `Step ${this.blueStep}`;
        }
    }

    updateMilestoneHighlights() {
        if (this.redTrackMilestones) {
            this.redTrackMilestones.querySelectorAll(".stepping-stone").forEach(stone => {
                const s = parseInt(stone.dataset.step);
                stone.classList.remove("active", "passed");
                if (s < this.redStep) stone.classList.add("passed");
                else if (s === this.redStep) stone.classList.add("active");
            });
        }

        if (this.blueTrackMilestones) {
            this.blueTrackMilestones.querySelectorAll(".stepping-stone").forEach(stone => {
                const s = parseInt(stone.dataset.step);
                stone.classList.remove("active", "passed");
                if (s < this.blueStep) stone.classList.add("passed");
                else if (s === this.blueStep) stone.classList.add("active");
            });
        }
    }

    triggerRaceVictory(winningTeam) {
        this.isGameOver = true;
        this.roundActive = false;
        clearInterval(this.timerInterval);
        this.playVictoryMarch();

        const isRed = winningTeam === "red";
        const animalName = isRed ? "Rabbit 🐇" : "Tortoise 🐢";
        const teamName = isRed ? "RED TEAM" : "BLUE TEAM";

        if (this.victoryAvatar) {
            this.victoryAvatar.className = `victory-animal-avatar ${isRed ? "rabbit" : "tortoise"}`;
            this.victoryAvatar.textContent = isRed ? "🐇" : "🐢";
        }

        if (this.victoryTitle) {
            this.victoryTitle.textContent = `🏆 ${animalName} Wins The Race!`;
        }

        if (this.victorySubtitle) {
            this.victorySubtitle.textContent = `Hooray! ${teamName} reached the finish line first!`;
        }

        if (this.victoryRoundsStat) {
            this.victoryRoundsStat.textContent = `Total Rounds: ${this.roundNumber}`;
        }

        if (this.victoryLeadStat) {
            const winnerScore = isRed ? this.redScore : this.blueScore;
            const loserScore = isRed ? this.blueScore : this.redScore;
            this.victoryLeadStat.textContent = `Final Score: ${winnerScore} vs ${loserScore}`;
        }

        if (this.victoryModal) {
            this.victoryModal.classList.add("show");
        }

        this.launchVictoryConfetti();
    }

    launchVictoryConfetti() {
        const canvas = document.getElementById("confettiCanvas");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const colors = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#facc15"];
        const particles = [];
        for (let i = 0; i < 180; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 300,
                y: canvas.height / 3,
                vx: (Math.random() - 0.5) * 16,
                vy: -(Math.random() * 12 + 4),
                size: Math.random() * 10 + 6,
                color: colors[Math.floor(Math.random() * colors.length)],
                rot: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                life: 1.0,
            });
        }

        function renderConfetti() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let active = false;
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.25;
                p.rot += p.rotSpeed;
                p.life -= 0.005;
                if (p.life > 0 && p.y < canvas.height + 20) {
                    active = true;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate((p.rot * Math.PI) / 180);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                    ctx.restore();
                }
            });
            if (active) requestAnimationFrame(renderConfetti);
        }
        renderConfetti();
    }

    resetRace() {
        this.redStep = 0;
        this.blueStep = 0;
        this.redScore = 0;
        this.blueScore = 0;
        this.roundNumber = 1;
        this.roundAttempts = 0;
        this.roundOpener = "red";
        this.activeTurn = "red";
        this.nextTurnStarter = "red";
        this.isGameOver = false;

        if (this.victoryModal) {
            this.victoryModal.classList.remove("show");
        }

        this.updateScoresAndStepsUI();
        this.updateMilestoneHighlights();
        this.fetchNewRoundQuestions();
    }
}

window.SpellingRaceGame = SpellingRaceGame;
