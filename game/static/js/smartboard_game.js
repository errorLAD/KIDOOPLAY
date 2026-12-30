/**
 * KiddoPlay – Classroom Battle Smartboard Game Controller
 * Turn-based Face-Off Duel with Question Countdown Timer & Secret/Hidden Questions.
 * Opponents cannot pre-calculate questions!
 */
class SmartboardGame {
    constructor(config) {
        this.roomCode = config.roomCode || "LOCAL";
        this.localMode = Boolean(config.localMode);
        this.mode = config.mode || "classroom_battle";
        this.category = config.category || "addition";
        this.difficulty = config.difficulty || "easy";
        this.aiDifficulty = config.aiDifficulty || "easy";
        this.duration = parseInt(config.duration) || 90;
        this.timeRemaining = parseInt(config.timeRemaining) || this.duration;
        this.status = "active";
        this.matchId = `${config.roomCode || "LOCAL"}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        this.winningScore = parseInt(config.winningScore) || 100;
        this.pullStrength = parseFloat(config.pullStrength) || 10.0;

        // Turn & Question Timer
        this.activeTurn = config.activeTurn || "blue"; // 'blue' or 'red'
        this.questionTimerLimit = parseInt(config.questionTimerLimit) || 8;
        this.qTimeLeft = this.questionTimerLimit;
        this.qTimerInterval = null;

        // Current answers in progress
        this.blueInput = "";
        this.redInput = "";

        this.blueQuestion = config.currentBlueQuestion || {};
        this.redQuestion = config.currentRedQuestion || {};

        this.blueScore = config.blueScore || 0;
        this.redScore = config.redScore || 0;

        this.blueStartTime = performance.now();
        this.redStartTime = performance.now();

        // Canvas Tug-of-war instance
        this.tug = new TugCanvas("tugCanvas", {
            winningScore: this.winningScore,
            blueTeamName: config.blueTeamName || "Blue Titans",
            redTeamName: config.redTeamName || "Red Dragons",
            blueColor: config.blueColor || "#2563eb",
            redColor: config.redColor || "#dc2626",
        });

        this.tug.setRopePosition(config.ropePosition || 0);

        // UI Elements
        this.timerEl = document.getElementById("timerDisplay");
        this.blueQEl = document.getElementById("blueQuestionText");
        this.redQEl = document.getElementById("redQuestionText");
        this.blueAnsEl = document.getElementById("blueAnswerDisplay");
        this.redAnsEl = document.getElementById("redAnswerDisplay");
        this.blueScoreEl = document.getElementById("blueScoreDisplay");
        this.redScoreEl = document.getElementById("redScoreDisplay");
        this.pauseBtn = document.getElementById("pauseBtn");
        this.announcerEl = document.getElementById("turnAnnouncer");

        this.bluePanel = document.getElementById("blueTeamPanel");
        this.redPanel = document.getElementById("redTeamPanel");
        this.blueLockedCard = document.getElementById("blueLockedCard");
        this.redLockedCard = document.getElementById("redLockedCard");
        this.blueQLabel = document.getElementById("blueQuestionLabel");
        this.redQLabel = document.getElementById("redQuestionLabel");
        this.blueTurnBadge = document.getElementById("blueTurnBadge");
        this.redTurnBadge = document.getElementById("redTurnBadge");

        this.blueTimerBar = document.getElementById("blueTimerBar");
        this.redTimerBar = document.getElementById("redTimerBar");
        this.blueSecondsLeft = document.getElementById("blueSecondsLeft");
        this.redSecondsLeft = document.getElementById("redSecondsLeft");
        this.liveLeaderPill = document.getElementById("liveLeaderPill");
        this.domBlueFill = document.getElementById("domBlueFill");
        this.domRedFill = document.getElementById("domRedFill");
        this.domMarker = document.getElementById("domMarker");
        this.lastLeader = "tie";
        this.ropePosition = Number(config.ropePosition) || 0;
        this.pausedByOrientation = false;
        this.aiPausedRemainingMs = 0;

        this.initKeypadEvents();
        this.initKeyboardEvents();
        if (!this.localMode) {
            this.initSocket();
        }

        this.updateQuestionDisplays();
        this.updateScoreDisplays();
        this.updateTimerDisplay();
        this.applyTurnState();

        // Start overall match timer & per-question countdown
        this.startTimerLoop();
        this.resetQuestionCountdown();
    }

    initSocket() {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws/game/${this.roomCode}/`;

        try {
            this.socket = new WebSocket(wsUrl);

            this.socket.onopen = () => {
                console.log("WebSocket connected to room:", this.roomCode);
                this.sendSocket("start_game");
            };

            this.socket.onmessage = (e) => {
                try {
                    const data = JSON.parse(e.data);
                    this.handleSocketMessage(data);
                } catch (err) {
                    console.error("Socket error:", err);
                }
            };

            this.socket.onerror = (err) => {
                console.warn("WebSocket error, HTTP fallback active:", err);
            };

            this.socket.onclose = () => {
                console.log("WebSocket closed. Reconnecting in 3s...");
                setTimeout(() => this.initSocket(), 3000);
            };
        } catch (e) {
            console.error("WebSocket init failed:", e);
        }
    }

    sendSocket(action, payload = {}) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({ action, ...payload }));
            return true;
        }
        return false;
    }

    handleSocketMessage(data) {
        const type = data.type;

        if (type === "room_state") {
            const r = data.data;
            this.blueScore = r.blue_score;
            this.redScore = r.red_score;
            if (r.active_turn) this.activeTurn = r.active_turn;
            if (r.current_blue_question?.prompt) this.blueQuestion = r.current_blue_question;
            if (r.current_red_question?.prompt) this.redQuestion = r.current_red_question;
            this.ropePosition = Number(r.rope_position) || 0;
            this.tug.setRopePosition(this.ropePosition);
            this.updateQuestionDisplays();
            this.updateScoreDisplays();
            this.applyTurnState();
        } else if (type === "game_started" || type === "game_resumed") {
            this.status = "active";
            this.startTimerLoop();
            this.resetQuestionCountdown();
            this.updatePauseBtn();
            if (window.soundEngine) window.soundEngine.playStartWhistle();
        } else if (type === "game_paused") {
            this.status = "paused";
            clearInterval(this.timerInterval);
            clearInterval(this.qTimerInterval);
            clearTimeout(this.aiTimeout);
            this.updatePauseBtn();
        } else if (type === "game_restarted") {
            window.location.reload();
        } else if (type === "answer_result") {
            this.handleAnswerResult(data.result);
        } else if (type === "turn_timeout") {
            this.handleTimeoutResult(data.result);
        } else if (type === "game_over") {
            this.showGameOver(data.analytics);
        } else if (type === "timer_tick") {
            this.timeRemaining = data.time_remaining;
            this.updateTimerDisplay();
        }
    }

    initKeypadEvents() {
        document.querySelectorAll(".key-btn, .sb-key").forEach(btn => {
            btn.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                const team = btn.dataset.team;
                const key = btn.dataset.key;
                this.handleKeyInput(team, key);
            });
        });
    }

    initKeyboardEvents() {
        window.addEventListener("keydown", (e) => {
            // Ignore if typing inside standard HTML input / select / textarea
            if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA") {
                return;
            }

            // Target the currently active team in turn-based battle mode
            let targetTeam = this.activeTurn || "blue";

            // If simultaneous dual mode without turn restriction:
            if (!this.activeTurn) {
                targetTeam = e.code && e.code.startsWith("Numpad") ? "red" : "blue";
            }

            // 1. ENTER / NUMPAD ENTER / SPACE -> Submit Answer (PULL)
            if (e.key === "Enter" || e.code === "NumpadEnter" || e.code === "Space") {
                e.preventDefault();
                this.highlightKey(targetTeam, "enter");
                this.handleKeyInput(targetTeam, "enter");
                return;
            }

            // 2. BACKSPACE / DELETE -> Delete last digit
            if (e.key === "Backspace" || e.key === "Delete" || (e.code === "NumpadDecimal" && e.key === "Delete")) {
                e.preventDefault();
                this.highlightKey(targetTeam, "del");
                this.handleKeyInput(targetTeam, "del");
                return;
            }

            // 3. NUMBERS 0 - 9 (Top row numbers & Numpad numbers)
            let digit = null;
            if (/^[0-9]$/.test(e.key)) {
                digit = e.key;
            } else if (e.code && e.code.startsWith("Numpad")) {
                const codeDigit = e.code.replace("Numpad", "");
                if (/^[0-9]$/.test(codeDigit)) {
                    digit = codeDigit;
                }
            }

            if (digit !== null) {
                e.preventDefault();
                this.highlightKey(targetTeam, digit);
                this.handleKeyInput(targetTeam, digit);
                return;
            }

            // 4. DECIMAL POINT (. or , or NumpadDecimal)
            if (e.key === "." || e.key === "," || e.code === "NumpadDecimal") {
                e.preventDefault();
                this.highlightKey(targetTeam, ".");
                this.handleKeyInput(targetTeam, ".");
                return;
            }

            // 5. NEGATIVE / MINUS (- or NumpadSubtract)
            if (e.key === "-" || e.code === "NumpadSubtract") {
                e.preventDefault();
                this.highlightKey(targetTeam, "-");
                this.handleKeyInput(targetTeam, "-");
                return;
            }

            // 6. FRACTION / SLASH (/ or NumpadDivide)
            if (e.key === "/" || e.code === "NumpadDivide") {
                e.preventDefault();
                this.highlightKey(targetTeam, "/");
                this.handleKeyInput(targetTeam, "/");
                return;
            }
        });
    }

    highlightKey(team, key) {
        const btn = document.querySelector(`.key-btn[data-team="${team}"][data-key="${key}"], .sb-key[data-team="${team}"][data-key="${key}"]`);
        if (btn) {
            btn.classList.add("pressed");
            setTimeout(() => btn.classList.remove("pressed"), 140);
        }
    }

    handleKeyInput(team, key) {
        if (this.status === "paused") {
            this.togglePause();
        }

        // Play kid-friendly key tap sound
        if (window.soundEngine) window.soundEngine.playKeyTap();

        // Only allow input for the ACTIVE team!
        if (team !== this.activeTurn) {
            this.announceFlash(`⏳ Not your turn! Waiting for ${this.activeTurn.toUpperCase()}!`, 1200);
            return;
        }

        if (key === "del") {
            if (team === "blue") this.blueInput = this.blueInput.slice(0, -1);
            else this.redInput = this.redInput.slice(0, -1);
        } else if (key === "enter") {
            this.submitAnswer(team);
            return;
        } else {
            if (team === "blue" && this.blueInput.length < 8) {
                this.blueInput += key;
            } else if (team === "red" && this.redInput.length < 8) {
                this.redInput += key;
            }
        }

        this.updateAnswerDisplays();
    }

    updateAnswerDisplays() {
        if (this.blueAnsEl) {
            this.blueAnsEl.innerHTML = this.blueInput
                ? `<span class="answer-value">${this.blueInput}</span>`
                : `<span class="answer-placeholder">Tap keypad...</span>`;
        }
        if (this.redAnsEl) {
            this.redAnsEl.innerHTML = this.redInput
                ? `<span class="answer-value">${this.redInput}</span>`
                : `<span class="answer-placeholder">Tap keypad...</span>`;
        }
    }

    // Per-question countdown loop
    resetQuestionCountdown(resumeRemaining = null) {
        clearInterval(this.qTimerInterval);
        this.qTimeLeft = (resumeRemaining !== null && resumeRemaining > 0)
            ? Math.min(this.questionTimerLimit, resumeRemaining)
            : this.questionTimerLimit;
        this.updateQuestionTimerUI();

        if (this.status !== "active") return;

        this.qTimerInterval = setInterval(() => {
            if (this.status !== "active") return;

            this.qTimeLeft -= 0.1;
            this.updateQuestionTimerUI();

            if (this.qTimeLeft <= 0) {
                clearInterval(this.qTimerInterval);
                this.handleQuestionTimeout();
            }
        }, 100);

        // If Red's turn in vs_computer mode, trigger AI solve
        if (this.activeTurn === "red" && this.mode === "vs_computer") {
            this.triggerAITurn();
        }
    }

    updateQuestionTimerUI() {
        const secs = Math.max(0, Math.ceil(this.qTimeLeft));
        const pct = Math.max(0, Math.min(100, (this.qTimeLeft / this.questionTimerLimit) * 100));

        if (this.activeTurn === "blue") {
            if (this.blueSecondsLeft) this.blueSecondsLeft.textContent = `${secs}s`;
            if (this.blueTimerBar) {
                this.blueTimerBar.style.width = `${pct}%`;
                if (secs <= 2) this.blueTimerBar.classList.add("urgent");
                else this.blueTimerBar.classList.remove("urgent");
            }
        } else {
            if (this.redSecondsLeft) this.redSecondsLeft.textContent = `${secs}s`;
            if (this.redTimerBar) {
                this.redTimerBar.style.width = `${pct}%`;
                if (secs <= 2) this.redTimerBar.classList.add("urgent");
                else this.redTimerBar.classList.remove("urgent");
            }
        }
    }

    async handleQuestionTimeout() {
        if (window.soundEngine) window.soundEngine.playWrong();

        const timedOutTeam = this.activeTurn;
        const nextTeam = timedOutTeam === "blue" ? "red" : "blue";

        this.announceFlash(`⏰ TIME'S UP! CHANCE PASSES TO ${nextTeam.toUpperCase()}!`, 2000);

        // Clear inputs
        this.blueInput = "";
        this.redInput = "";
        this.updateAnswerDisplays();

        // Local static mode (Vercel zero-backend hosting)
        if (this.localMode && window.MathEngineLocal) {
            this.handleTimeoutResult({
                active_turn: nextTeam,
                next_blue_question: nextTeam === "blue" ? window.MathEngineLocal.getRandomQuestion(this.category, this.difficulty) : null,
                next_red_question: nextTeam === "red" ? window.MathEngineLocal.getRandomQuestion(this.category, this.difficulty) : null,
            });
            return;
        }

        // 1. Send turn timeout over WebSocket
        const sent = this.sendSocket("turn_timeout", { team: timedOutTeam });

        // 2. HTTP Fallback
        if (!sent) {
            try {
                const res = await fetch(`/api/rooms/${this.roomCode}/timeout/`, { method: "POST" });
                const data = await res.json();
                this.handleTimeoutResult(data);
            } catch (err) {
                console.error("Timeout fallback error:", err);
                // Fallback locally
                this.activeTurn = nextTeam;
                this.applyTurnState();
                this.resetQuestionCountdown();
            }
        }
    }

    handleTimeoutResult(res) {
        this.activeTurn = res.active_turn;
        if (res.next_blue_question) this.blueQuestion = res.next_blue_question;
        if (res.next_red_question) this.redQuestion = res.next_red_question;
        this.updateQuestionDisplays();
        this.applyTurnState();
        this.resetQuestionCountdown();
    }

    applyTurnState() {
        const isBlue = this.activeTurn === "blue";

        // BLUE PANEL STATE
        if (isBlue) {
            this.bluePanel.classList.add("active-turn");
            this.bluePanel.classList.remove("inactive");
            this.blueLockedCard.style.display = "none";
            this.blueQLabel.style.display = "block";
            this.blueQEl.style.display = "flex";
            this.blueTurnBadge.textContent = "🎯 YOUR TURN TO PULL!";
            this.blueTurnBadge.style.background = "#10b981";
        } else {
            this.bluePanel.classList.remove("active-turn");
            this.bluePanel.classList.add("inactive");
            this.blueLockedCard.style.display = "flex";
            this.blueQLabel.style.display = "none";
            this.blueQEl.style.display = "none"; // HIDE SO CANNOT CALCULATE BEFORE!
            this.blueTurnBadge.textContent = "⏳ WAITING FOR RED...";
            this.blueTurnBadge.style.background = "rgba(255,255,255,0.2)";
        }

        // RED PANEL STATE
        if (!isBlue) {
            this.redPanel.classList.add("active-turn");
            this.redPanel.classList.remove("inactive");
            this.redLockedCard.style.display = "none";
            this.redQLabel.style.display = "block";
            this.redQEl.style.display = "flex";
            this.redTurnBadge.textContent = "🎯 YOUR TURN TO PULL!";
            this.redTurnBadge.style.background = "#10b981";
        } else {
            this.redPanel.classList.remove("active-turn");
            this.redPanel.classList.add("inactive");
            this.redLockedCard.style.display = "flex";
            this.redQLabel.style.display = "none";
            this.redQEl.style.display = "none"; // HIDE SO CANNOT CALCULATE BEFORE!
            this.redTurnBadge.textContent = "⏳ WAITING FOR BLUE...";
            this.redTurnBadge.style.background = "rgba(255,255,255,0.2)";
        }
    }

    async submitAnswer(team) {
        if (team !== this.activeTurn) return;

        const val = team === "blue" ? this.blueInput.trim() : this.redInput.trim();
        if (!val) return;

        clearInterval(this.qTimerInterval);

        const responseTime = ((performance.now() - (team === "blue" ? this.blueStartTime : this.redStartTime)) / 1000).toFixed(2);

        // Reset inputs
        this.blueInput = "";
        this.redInput = "";
        this.updateAnswerDisplays();

        // Local static mode (Vercel zero-backend hosting)
        if (this.localMode && window.MathEngineLocal) {
            const q = team === "blue" ? this.blueQuestion : this.redQuestion;
            const correctAns = (q && q.answer !== undefined) ? String(q.answer) : "";
            const isCorrect = window.MathEngineLocal.validateAnswer(val, correctAns);
            const nextTeam = team === "blue" ? "red" : "blue";
            let ropePos = (this.tug && typeof this.tug.targetRopePos === "number") ? this.tug.targetRopePos : 0;
            let gameOver = false;
            let winner = null;
            if (isCorrect) {
                if (team === "blue") {
                    this.blueScore += 10;
                    ropePos = Math.max(-this.winningScore, ropePos - this.pullStrength);
                } else {
                    this.redScore += 10;
                    ropePos = Math.min(this.winningScore, ropePos + this.pullStrength);
                }
                if (ropePos <= -this.winningScore) { gameOver = true; winner = "blue"; }
                else if (ropePos >= this.winningScore) { gameOver = true; winner = "red"; }
            }
            const nextBlue = nextTeam === "blue" ? window.MathEngineLocal.getRandomQuestion(this.category, this.difficulty) : this.blueQuestion;
            const nextRed = nextTeam === "red" ? window.MathEngineLocal.getRandomQuestion(this.category, this.difficulty) : this.redQuestion;
            this.handleAnswerResult({
                success: isCorrect,
                team,
                active_turn: nextTeam,
                user_answer: val,
                correct_answer: correctAns,
                explanation: (q && q.explanation) || "",
                blue_score: this.blueScore,
                red_score: this.redScore,
                rope_position: ropePos,
                next_blue_question: nextBlue,
                next_red_question: nextRed,
                game_over: gameOver,
                winner,
            });
            return;
        }

        // 1. WebSocket send
        const sent = this.sendSocket("submit_answer", {
            team: team,
            answer: val,
            player_name: team === "blue" ? "Blue Player" : "Red Player",
            response_time: parseFloat(responseTime),
        });

        // 2. HTTP Fallback
        if (!sent) {
            try {
                const res = await fetch(`/api/rooms/${this.roomCode}/submit/`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        team: team,
                        answer: val,
                        player_name: team === "blue" ? "Blue Player" : "Red Player",
                    })
                });
                const result = await res.json();
                this.handleAnswerResult(result);
            } catch (err) {
                console.error("HTTP fallback submit error:", err);
            }
        }
    }

    handleAnswerResult(res) {
        const team = res.team;
        const success = res.success;

        const box = team === "blue" ? document.getElementById("blueQuestionBox") : document.getElementById("redQuestionBox");

        if (success) {
            if (box) {
                box.classList.remove("flash-wrong", "flash-correct");
                void box.offsetWidth;
                box.classList.add("flash-correct");
            }

            if (window.soundEngine) window.soundEngine.playCorrect();
            if (window.KiddoVoice && !res.game_over) {
                setTimeout(() => window.KiddoVoice.encourage("correct"), 260);
            }

            this.tug.triggerPull(team);
            this.ropePosition = Number(res.rope_position) || 0;
            this.tug.setRopePosition(this.ropePosition);

            this.blueScore = res.blue_score;
            this.redScore = res.red_score;
            const flippedLead = this.updateScoreDisplays();
            if (!flippedLead) {
                this.announceFlash(`💪 ${team.toUpperCase()} TEAM PULLED! (+10 pts)`, 1500);
            }

            if (res.game_over) {
                this.status = "finished";
                clearInterval(this.timerInterval);
                clearInterval(this.qTimerInterval);
                clearTimeout(this.aiTimeout);
                this.tug.triggerVictory(res.winner);
                this.showGameOver(res.analytics);
                return;
            }
        } else {
            if (box) {
                box.classList.remove("flash-wrong", "flash-correct");
                void box.offsetWidth;
                box.classList.add("flash-wrong");
            }
            if (window.soundEngine) window.soundEngine.playWrong();
            if (window.KiddoVoice) {
                setTimeout(() => window.KiddoVoice.encourage("tryAgain"), 260);
            }
            this.announceFlash(`❌ MISS! CHANCE PASSES!`, 1500);
        }

        // Update questions
        if (res.next_blue_question) this.blueQuestion = res.next_blue_question;
        if (res.next_red_question) this.redQuestion = res.next_red_question;
        this.updateQuestionDisplays();

        // Alternate active turn
        this.activeTurn = res.active_turn || (team === "blue" ? "red" : "blue");
        this.applyTurnState();
        this.resetQuestionCountdown();
    }

    announceFlash(msg, duration = 1500) {
        if (!this.announcerEl) return;
        this.announcerEl.textContent = msg;
        this.announcerEl.style.display = "block";
        clearTimeout(this.announceTimeout);
        this.announceTimeout = setTimeout(() => {
            this.announcerEl.style.display = "none";
        }, duration);
    }

    updateQuestionDisplays() {
        if (this.blueQEl && this.blueQuestion.prompt) {
            this.blueQEl.textContent = this.blueQuestion.prompt;
        }
        if (this.redQEl && this.redQuestion.prompt) {
            this.redQEl.textContent = this.redQuestion.prompt;
        }
    }

    updateScoreDisplays() {
        if (this.blueScoreEl) this.blueScoreEl.textContent = this.blueScore;
        if (this.redScoreEl) this.redScoreEl.textContent = this.redScore;
        return this.updateLiveLeaderUI();
    }

    updateLiveLeaderUI() {
        const scoreDiff = this.blueScore - this.redScore;
        const winGoal = Math.max(1, Number(this.winningScore) || 100);
        const rope = Number(this.ropePosition) || 0;

        // Blue pull (< 0) grows Blue's power bar; Red pull (> 0) grows Red's power bar.
        // The golden star marker always sits right on the seam between both bars!
        const clampedRope = Math.max(-winGoal, Math.min(winGoal, rope));
        const blueBarPct = Math.max(8, Math.min(92, Math.round(50 - (clampedRope / winGoal) * 50)));
        const redBarPct = 100 - blueBarPct;

        if (this.domBlueFill) this.domBlueFill.style.width = `${blueBarPct}%`;
        if (this.domRedFill) this.domRedFill.style.width = `${redBarPct}%`;
        if (this.domMarker) this.domMarker.style.left = `${blueBarPct}%`;

        let leader = "tie";
        if (clampedRope < -0.5) leader = "blue";
        else if (clampedRope > 0.5) leader = "red";
        else if (scoreDiff > 0) leader = "blue";
        else if (scoreDiff < 0) leader = "red";

        const absRopeRatio = Math.abs(clampedRope) / winGoal;
        const isMatchPoint = leader !== "tie" && absRopeRatio >= 0.7;

        const blueName = (this.tug && this.tug.blueTeamName) || "Blue";
        const redName = (this.tug && this.tug.redTeamName) || "Red";
        const shortBlue = blueName.split(" ")[0];
        const shortRed = redName.split(" ")[0];

        if (this.bluePanel) this.bluePanel.classList.toggle("is-leading", leader === "blue");
        if (this.redPanel) this.redPanel.classList.toggle("is-leading", leader === "red");

        if (this.liveLeaderPill) {
            this.liveLeaderPill.classList.remove("is-tie", "is-blue", "is-red", "is-match-point");
            if (leader === "blue") {
                this.liveLeaderPill.classList.add("is-blue");
                if (isMatchPoint) {
                    this.liveLeaderPill.classList.add("is-match-point");
                    this.liveLeaderPill.textContent = `🔥 ${shortBlue} MATCH POINT!`;
                } else {
                    const leadPts = Math.max(0, scoreDiff);
                    this.liveLeaderPill.textContent = leadPts > 0 ? `👑 ${shortBlue} +${leadPts}` : `👑 ${shortBlue} leading!`;
                }
            } else if (leader === "red") {
                this.liveLeaderPill.classList.add("is-red");
                if (isMatchPoint) {
                    this.liveLeaderPill.classList.add("is-match-point");
                    this.liveLeaderPill.textContent = `🔥 ${shortRed} MATCH POINT!`;
                } else {
                    const leadPts = Math.max(0, -scoreDiff);
                    this.liveLeaderPill.textContent = leadPts > 0 ? `👑 ${shortRed} +${leadPts}` : `👑 ${shortRed} leading!`;
                }
            } else {
                this.liveLeaderPill.classList.add("is-tie");
                this.liveLeaderPill.textContent = "⚖️ Tied!";
            }
        }

        // Celebrate exciting lead flips!
        let leadChanged = false;
        if (this.lastLeader !== leader && leader !== "tie" && (this.blueScore > 0 || this.redScore > 0)) {
            const leadName = leader === "blue" ? blueName : redName;
            this.announceFlash(`💥 ${leadName.toUpperCase()} TAKES THE LEAD!`, 1900);
            if (this.tug && typeof this.tug.triggerLeadFlip === "function") {
                this.tug.triggerLeadFlip(leader);
            }
            leadChanged = true;
        }
        this.lastLeader = leader;
        return leadChanged;
    }

    updateTimerDisplay() {
        if (!this.timerEl) return;
        const mins = Math.floor(this.timeRemaining / 60);
        const secs = this.timeRemaining % 60;
        this.timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        const pill = document.querySelector(".timer-pill");
        if (pill) {
            if (this.timeRemaining <= 15 && this.timeRemaining > 0) {
                pill.classList.add("urgent");
            } else {
                pill.classList.remove("urgent");
            }
        }
    }

    updatePauseBtn() {
        if (!this.pauseBtn) return;
        if (this.status === "paused") {
            this.pauseBtn.innerHTML = "▶️ Resume";
            this.pauseBtn.style.background = "#dcfce7";
            this.pauseBtn.style.borderColor = "#16a34a";
            this.pauseBtn.style.color = "#14532d";
        } else {
            this.pauseBtn.innerHTML = "⏸️ Pause";
            this.pauseBtn.style.background = "";
            this.pauseBtn.style.borderColor = "";
            this.pauseBtn.style.color = "";
        }
    }

    startTimerLoop() {
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (this.status !== "active") return;

            if (this.timeRemaining > 0) {
                this.timeRemaining--;
                this.updateTimerDisplay();

                if (this.timeRemaining <= 5 && this.timeRemaining > 0) {
                    if (window.soundEngine) window.soundEngine.playTick();
                }

                this.sendSocket("timer_tick", { time_remaining: this.timeRemaining });
            } else {
                clearInterval(this.timerInterval);
                clearInterval(this.qTimerInterval);
                clearTimeout(this.aiTimeout);
                this.status = "finished";

                let winner = "tie";
                if (this.tug.currentRopePos < -2) winner = "blue";
                else if (this.tug.currentRopePos > 2) winner = "red";
                else if (this.blueScore > this.redScore) winner = "blue";
                else if (this.redScore > this.blueScore) winner = "red";

                this.tug.triggerVictory(winner);
                this.showGameOver({
                    winner: winner,
                    blue_team_name: this.tug.blueTeamName,
                    red_team_name: this.tug.redTeamName,
                    blue_score: this.blueScore,
                    red_score: this.redScore,
                    blue_correct: 0,
                    blue_wrong: 0,
                    red_correct: 0,
                    red_wrong: 0,
                });
            }
        }, 1000);
    }

    triggerAITurn() {
        clearTimeout(this.aiTimeout);
        // AI answers within 3 to (questionTimerLimit - 1) seconds
        const maxDelay = Math.max(2500, (this.questionTimerLimit - 1.5) * 1000);
        const delay = Math.min(maxDelay, 3000 + Math.random() * 2500);

        this.aiTimeout = setTimeout(() => {
            if (this.status !== "active" || this.activeTurn !== "red") return;

            const accuracy = 0.82;
            const isCorrect = Math.random() < accuracy;
            const ans = isCorrect ? this.redQuestion.answer : (parseInt(this.redQuestion.answer) || 6) + 1;

            this.redInput = String(ans);
            this.updateAnswerDisplays();

            setTimeout(() => {
                this.submitAnswer("red");
            }, 300);
        }, delay);
    }

    setQuestionTimerLimit(secs) {
        this.questionTimerLimit = secs;
        this.resetQuestionCountdown();
        this.announceFlash(`⏱️ Question timer set to ${secs}s!`, 1500);
    }

    async changeDifficultyLive(newDiff) {
        this.difficulty = newDiff;
        if (this.localMode && window.MathEngineLocal) {
            this.blueQuestion = window.MathEngineLocal.getRandomQuestion(this.category, newDiff);
            this.redQuestion = window.MathEngineLocal.getRandomQuestion(this.category, newDiff);
            this.updateQuestionDisplays();
            this.resetQuestionCountdown();
            if (window.soundEngine) window.soundEngine.playStartWhistle();
            this.announceFlash("Difficulty updated!", 1200);
            return;
        }
        try {
            const res = await fetch(`/api/rooms/${this.roomCode}/update_settings/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ difficulty: newDiff })
            });
            const data = await res.json();
            if (data.success) {
                this.blueQuestion = data.blue_question;
                this.redQuestion = data.red_question;
                this.updateQuestionDisplays();
                this.resetQuestionCountdown();
                if (window.soundEngine) window.soundEngine.playStartWhistle();
                this.announceFlash(`Difficulty updated!`, 1200);
            }
        } catch (err) {
            console.error("Change difficulty error:", err);
        }
    }

    showGameOver(analytics) {
        clearInterval(this.timerInterval);
        clearInterval(this.qTimerInterval);
        clearTimeout(this.aiTimeout);
        this.status = "finished";

        const winner = analytics.winner;
        const isTie = winner === "tie";
        const title = isTie
            ? "🤝 IT'S A DRAW! 🤝"
            : (winner === "blue" ? `🏆 ${analytics.blue_team_name} WINS! 🏆` : `🏆 ${analytics.red_team_name} WINS! 🏆`);

        const revealModal = () => {
            if (window.KiddoRewards && typeof window.KiddoRewards.recordVictory === "function") {
                window.KiddoRewards.recordVictory({
                    matchId: this.matchId,
                    winner,
                    blueName: analytics.blue_team_name || "Blue Titans",
                    redName: analytics.red_team_name || "Red Dragons",
                    blueScore: analytics.blue_score,
                    redScore: analytics.red_score,
                    gameType: "math",
                    onPlayAgain: () => this.restartMatch(),
                });
                return;
            }
            let modal = document.getElementById("victoryModal");
            if (!modal) {
                modal = document.createElement("div");
                modal.id = "victoryModal";
                modal.className = "modal-overlay";
                document.body.appendChild(modal);
            }

            modal.innerHTML = `
                <div class="modal-content">
                    <div class="trophy-badge">${isTie ? '⚖️' : '🏆'}</div>
                    <h1 style="font-size: 2.2rem; font-weight: 900; margin-bottom: 8px;">${title}</h1>
                    <p style="color: var(--text-muted); font-size: 1.1rem;">Awesome KiddoPlay classroom battle!</p>

                    <div class="stats-grid">
                        <div class="stat-box" style="border-left: 4px solid #3b82f6;">
                            <div class="stat-title">${analytics.blue_team_name} Score</div>
                            <div class="stat-val" style="color: #60a5fa;">${analytics.blue_score} pts</div>
                        </div>
                        <div class="stat-box" style="border-left: 4px solid #ef4444;">
                            <div class="stat-title">${analytics.red_team_name} Score</div>
                            <div class="stat-val" style="color: #f87171;">${analytics.red_score} pts</div>
                        </div>
                    </div>

                    <div style="display: flex; justify-content: center; gap: 14px; margin-top: 24px; flex-wrap: wrap;">
                        <button class="btn-primary" onclick="window.game.restartMatch()">🔄 Play Again</button>
                        <a href="/teacher/" data-kp-exit class="btn-secondary" style="text-decoration: none;">📊 Teacher Panel</a>
                        <a href="/" data-kp-exit class="btn-secondary" style="text-decoration: none;">🏠 KiddoPlay Home</a>
                    </div>
                    <p style="margin-top: 14px; color: var(--text-muted); font-size: 0.86rem; font-weight: 700;">KiddoPlay – Play. Learn. Grow. • KiddoPlay.in</p>
                </div>
            `;
        };

        if (window.victoryPunch && typeof window.victoryPunch.play === "function") {
            const losingPanel = winner === "blue"
                ? document.getElementById("redTeamPanel")
                : winner === "red"
                    ? document.getElementById("blueTeamPanel")
                    : null;
            window.victoryPunch.play({
                winner: winner,
                blueTeamName: analytics.blue_team_name || "Blue Titans",
                redTeamName: analytics.red_team_name || "Red Dragons",
                losingPanelEl: losingPanel,
                duration: 1650,
                onComplete: revealModal,
            });
        } else {
            revealModal();
        }
    }

    restartMatch() {
        this.sendSocket("restart_game");
        setTimeout(() => window.location.reload(), 200);
    }

    pauseForOrientation() {
        if (this.status !== "active") return;
        this.pausedByOrientation = true;
        this.status = "paused";
        clearInterval(this.timerInterval);
        clearInterval(this.qTimerInterval);
        clearTimeout(this.aiTimeout);
        if (window.KiddoVoice) window.KiddoVoice.stop();
        this.updatePauseBtn();
    }

    resumeFromOrientation() {
        if (!this.pausedByOrientation) return;
        this.pausedByOrientation = false;
        if (this.status === "paused") {
            this.status = "active";
            this.startTimerLoop();
            this.resetQuestionCountdown(this.qTimeLeft);
            this.updatePauseBtn();
        }
    }

    togglePause() {
        if (this.status === "active") {
            this.pausedByOrientation = false;
            this.status = "paused";
            clearInterval(this.timerInterval);
            clearInterval(this.qTimerInterval);
            clearTimeout(this.aiTimeout);
            this.sendSocket("pause_game");
        } else if (this.status === "paused") {
            this.pausedByOrientation = false;
            this.status = "active";
            this.startTimerLoop();
            this.resetQuestionCountdown(this.qTimeLeft);
            this.sendSocket("resume_game");
        }
        this.updatePauseBtn();
    }
}

window.SmartboardGame = SmartboardGame;
