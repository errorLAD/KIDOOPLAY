/* ═══════════════════════════════════════════════════════════════════
   Robot Maze – Coding & Logical Thinking Game | JavaScript Engine
   Visual Programming, Step-by-Step Execution, Solvable Mazes
   ═══════════════════════════════════════════════════════════════════ */

class RobotMazeGame {
  constructor(config) {
    this.worlds = config.worlds || [];
    this.commands = config.commands || [];
    this.skins = config.skins || [];
    this.directions = config.directions || {
      0: { name: "North", dx: 0, dy: -1, deg: 0 },
      1: { name: "East", dx: 1, dy: 0, deg: 90 },
      2: { name: "South", dx: 0, dy: 1, deg: 180 },
      3: { name: "West", dx: -1, dy: 0, deg: 270 },
    };

    this.currentWorldId = config.initialWorldId || "garden";
    this.currentLevelId = config.initialLevelId || 1;
    this.currentLevel = null;
    this.currentWorld = null;

    // Robot state
    this.robot = { x: 0, y: 0, dir: 1 };
    this.currentSkinId = "buddy";
    this.program = []; // Array of command block IDs
    this.starsCollected = new Set();
    this.keysCollected = new Set();
    this.doorsOpened = new Set();

    // Execution state
    this.isRunning = false;
    this.isPaused = false;
    this.executingIndex = -1;
    this.stepSpeed = 450; // ms per step

    // Scores & Progression
    this.coins = 0;
    this.levelStars = {}; // { "garden_1": 3, ... }
    this.unlockedSkins = new Set(["buddy"]);

    // Sound Engine
    this.soundEnabled = true;
    this.audioCtx = null;

    this._loadProgress();
    this.loadLevel(this.currentWorldId, this.currentLevelId);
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

    if (type === "step") {
      // Cute servo step tick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "turn") {
      // Whirr rotation sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(480, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "star") {
      // High bell chime
      [880, 1318.5, 1760].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.18, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.25);
      });
    } else if (type === "bump") {
      // Soft gentle obstacle thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "goal") {
      // Victory fanfare
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.2, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.4);
      });
    } else if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  // ── Level Loader ─────────────────────────────────────────────────
  loadLevel(worldId, levelId) {
    this.currentWorldId = worldId;
    this.currentLevelId = parseInt(levelId, 10);

    const world = this.worlds.find((w) => w.id === worldId) || this.worlds[0];
    this.currentWorld = world;

    const level = world.levels.find((l) => l.id === this.currentLevelId) || world.levels[0];
    this.currentLevel = level;

    this.resetLevelState();
  }

  resetLevelState() {
    this.isRunning = false;
    this.isPaused = false;
    this.executingIndex = -1;

    // Reset robot to starting tile and facing angle
    if (this.currentLevel) {
      this.robot = {
        x: this.currentLevel.start.x,
        y: this.currentLevel.start.y,
        dir: this.currentLevel.start.dir !== undefined ? this.currentLevel.start.dir : 1,
      };
    }

    this.starsCollected = new Set();
    this.keysCollected = new Set();
    this.doorsOpened = new Set();
  }

  // ── Maze Query Helpers ───────────────────────────────────────────
  getTile(x, y) {
    if (!this.currentLevel) return "W";
    if (y < 0 || y >= this.currentLevel.height || x < 0 || x >= this.currentLevel.width) {
      return "W"; // Out of bounds acts as wall
    }
    return this.currentLevel.grid[y][x];
  }

  isWallAhead() {
    const dirInfo = this.directions[this.robot.dir];
    const targetX = this.robot.x + dirInfo.dx;
    const targetY = this.robot.y + dirInfo.dy;
    const tile = this.getTile(targetX, targetY);

    if (tile === "W") return true;

    // Closed door acts as wall
    const isClosedDoor = (this.currentLevel.doors || []).some(
      (d) => d.x === targetX && d.y === targetY && !this.doorsOpened.has(`${targetX},${targetY}`)
    );
    return isClosedDoor;
  }

  isStarHere() {
    const key = `${this.robot.x},${this.robot.y}`;
    const onStarTile = (this.currentLevel.stars || []).some((s) => s.x === this.robot.x && s.y === this.robot.y);
    return onStarTile && !this.starsCollected.has(key);
  }

  // ── Progression Persistence ──────────────────────────────────────
  _saveProgress() {
    try {
      localStorage.setItem(
        "rm_progression",
        JSON.stringify({
          coins: this.coins,
          levelStars: this.levelStars,
          unlockedSkins: Array.from(this.unlockedSkins),
          currentSkinId: this.currentSkinId,
        })
      );
    } catch (e) {}
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem("rm_progression");
      if (raw) {
        const d = JSON.parse(raw);
        this.coins = d.coins || 0;
        this.levelStars = d.levelStars || {};
        if (Array.isArray(d.unlockedSkins)) {
          this.unlockedSkins = new Set(d.unlockedSkins);
        }
        if (d.currentSkinId) this.currentSkinId = d.currentSkinId;
      }
    } catch (e) {}
  }
}

/* ═══════════════════════════════════════════════════════════════════
   UI Controller & Step Execution
   ═══════════════════════════════════════════════════════════════════ */

class RobotMazeUI {
  constructor(game) {
    this.game = game;
    this.stopRequested = false;

    this._bindControls();
    this._bindToolbox();
  }

  init() {
    this.renderMaze();
    this.renderProgramSequence();
    this.updateHeaderStats();
    this.renderSkinsShop();
  }

  // ── Render Maze Canvas Grid ──────────────────────────────────────
  renderMaze() {
    const board = document.getElementById("rmGridBoard");
    if (!board || !this.game.currentLevel) return;

    const lvl = this.game.currentLevel;
    board.style.gridTemplateColumns = `repeat(${lvl.width}, 58px)`;
    board.style.gridTemplateRows = `repeat(${lvl.height}, 58px)`;
    board.innerHTML = "";

    for (let y = 0; y < lvl.height; y++) {
      for (let x = 0; x < lvl.width; x++) {
        const tileChar = lvl.grid[y][x];
        const tileEl = document.createElement("div");
        tileEl.className = "rm-tile";
        tileEl.dataset.x = x;
        tileEl.dataset.y = y;

        if (tileChar === "W") {
          tileEl.classList.add("wall");
          tileEl.textContent = "🧱";
        } else if (tileChar === "S") {
          tileEl.classList.add("start");
          tileEl.title = "Start Point";
        } else if (tileChar === "G") {
          tileEl.classList.add("goal");
          tileEl.textContent = "⚡";
          tileEl.title = "Battery Goal Hub";
        }

        // Render Star collectible
        const hasStar = (lvl.stars || []).some((s) => s.x === x && s.y === y);
        if (hasStar && !this.game.starsCollected.has(`${x},${y}`)) {
          const starEl = document.createElement("span");
          starEl.className = "rm-star-icon";
          starEl.id = `star_${x}_${y}`;
          starEl.textContent = "⭐";
          tileEl.appendChild(starEl);
        }

        // Render Key
        const hasKey = (lvl.keys || []).some((k) => k.x === x && k.y === y);
        if (hasKey && !this.game.keysCollected.has(`${x},${y}`)) {
          const keyEl = document.createElement("span");
          keyEl.className = "rm-key-icon";
          keyEl.id = `key_${x}_${y}`;
          keyEl.textContent = "🔑";
          tileEl.appendChild(keyEl);
        }

        // Render Door
        const hasDoor = (lvl.doors || []).some((d) => d.x === x && d.y === y);
        if (hasDoor) {
          const isDoorOpen = this.game.doorsOpened.has(`${x},${y}`);
          const doorEl = document.createElement("span");
          doorEl.className = "rm-door-icon";
          doorEl.id = `door_${x}_${y}`;
          doorEl.textContent = isDoorOpen ? "🚪" : "🔒";
          tileEl.appendChild(doorEl);
        }

        board.appendChild(tileEl);
      }
    }

    // Add / Update the Robot avatar element
    let robotEl = document.getElementById("rmRobotAvatar");
    if (!robotEl) {
      robotEl = document.createElement("div");
      robotEl.id = "rmRobotAvatar";
      robotEl.className = "rm-robot";
      board.appendChild(robotEl);
    }

    const skin = this.game.skins.find((s) => s.id === this.game.currentSkinId) || this.game.skins[0];
    const arrows = { 0: "⬆️", 1: "➡️", 2: "⬇️", 3: "⬅️" };
    const curArrow = arrows[this.game.robot.dir] !== undefined ? arrows[this.game.robot.dir] : "➡️";
    robotEl.innerHTML = `
      <span class="rm-robot-face">${skin.emoji}</span>
      <span class="rm-robot-pointer">${curArrow}</span>
    `;
    this.updateRobotPosition();
  }

  updateRobotPosition() {
    const robotEl = document.getElementById("rmRobotAvatar");
    if (!robotEl || !this.game.currentLevel) return;

    const board = document.getElementById("rmGridBoard");
    const sampleTile = board ? board.querySelector(".rm-tile") : null;
    const tileRect = sampleTile ? sampleTile.getBoundingClientRect() : null;
    const boardStyle = board ? window.getComputedStyle(board) : null;
    const tileSize = (tileRect && tileRect.width > 10) ? tileRect.width : 58;
    const gap = boardStyle ? (parseFloat(boardStyle.columnGap || boardStyle.gap) || 4) : 4;
    const padding = boardStyle ? (parseFloat(boardStyle.paddingLeft) || 8) : 8;

    const left = padding + this.game.robot.x * (tileSize + gap);
    const top = padding + this.game.robot.y * (tileSize + gap);

    robotEl.style.left = `${left}px`;
    robotEl.style.top = `${top}px`;

    const pointerEl = robotEl.querySelector(".rm-robot-pointer");
    if (pointerEl) {
      const arrows = { 0: "⬆️", 1: "➡️", 2: "⬇️", 3: "⬅️" };
      pointerEl.textContent = arrows[this.game.robot.dir] !== undefined ? arrows[this.game.robot.dir] : "➡️";
    }
  }

  showStatusToast(msg, type = "info") {
    const toast = document.getElementById("rmStatusToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.className = `rm-status-toast visible ${type}`;
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      if (toast) toast.classList.remove("visible");
    }, 3000);
  }

  // ── Render Toolbox & Program Workspace ───────────────────────────
  _bindToolbox() {
    document.querySelectorAll(".rm-block[data-cmd]").forEach((block) => {
      block.addEventListener("click", () => {
        const cmdId = block.dataset.cmd;
        this.addCommandToProgram(cmdId);
      });
    });
  }

  addCommandToProgram(cmdId) {
    if (this.game.isRunning) return;
    this.game.playSound("click");
    this.game.program.push(cmdId);
    this.renderProgramSequence();
  }

  removeCommandAt(index) {
    if (this.game.isRunning) return;
    this.game.playSound("click");
    this.game.program.splice(index, 1);
    this.renderProgramSequence();
  }

  clearProgram() {
    if (this.game.isRunning) return;
    this.game.playSound("click");
    this.game.program = [];
    this.renderProgramSequence();
  }

  renderProgramSequence() {
    const list = document.getElementById("rmProgramList");
    const countEl = document.getElementById("rmBlockCountDisplay");
    if (!list) return;

    if (countEl && this.game.currentLevel) {
      countEl.textContent = `${this.game.program.length} / ${this.game.currentLevel.target_blocks || "∞"} blocks`;
    }

    if (this.game.program.length === 0) {
      list.className = "rm-program-list empty";
      list.innerHTML = `
        <div style="font-size: 2.2rem; margin-bottom: 6px;">🧩</div>
        <div>No commands yet!</div>
        <div style="font-size: 0.75rem; margin-top: 4px;">Click blocks on the left to add your instructions!</div>
      `;
      return;
    }

    list.className = "rm-program-list";
    list.innerHTML = this.game.program
      .map((cmdId, i) => {
        const cmdObj = this.game.commands.find((c) => c.id === cmdId) || { name: cmdId, icon: "➡️", category: "movement" };
        const isActive = this.game.executingIndex === i ? "active-step" : "";
        return `
        <div class="rm-seq-item ${isActive}" data-cat="${cmdObj.category}" data-idx="${i}">
          <div style="display: flex; align-items: center;">
            <span class="rm-step-index">${i + 1}</span>
            <span>${cmdObj.icon} ${cmdObj.name}</span>
          </div>
          <button type="button" class="rm-del-btn" onclick="robotUI.removeCommandAt(${i})" title="Delete block">✕</button>
        </div>
      `;
      })
      .join("");
  }

  // ── Step Execution Engine ────────────────────────────────────────
  async runProgram() {
    if (this.game.isRunning) {
      // Toggle Pause / Stop
      this.stopRequested = true;
      this.game.isRunning = false;
      this.updateRunButton();
      this.showStatusToast("⏹ Program paused by player.", "info");
      return;
    }

    if (this.game.program.length === 0) {
      this.showStatusToast("⚠️ Please add some command blocks first!", "warning");
      return;
    }

    // Reset robot to starting position before running
    this.game.resetLevelState();
    this.renderMaze();
    this.stopRequested = false;
    this.game.isRunning = true;
    this.updateRunButton();
    this.showStatusToast("🤖 Running program sequence...", "info");

    // Flatten loops/repeat blocks into sequential steps
    const flatInstructions = this._expandProgram(this.game.program);

    for (let i = 0; i < flatInstructions.length; i++) {
      if (this.stopRequested || !this.game.isRunning) break;

      const inst = flatInstructions[i];
      this.game.executingIndex = inst.origIndex;
      this.renderProgramSequence();

      await this.executeInstruction(inst.cmd);
      await this._sleep(this.game.stepSpeed);

      // Check if robot reached destination
      if (this.checkWinCondition()) {
        this.game.isRunning = false;
        this.updateRunButton();
        this.handleLevelWin();
        return;
      }
    }

    this.game.isRunning = false;
    this.game.executingIndex = -1;
    this.renderProgramSequence();
    this.updateRunButton();

    // If finished without reaching goal:
    if (!this.checkWinCondition() && !this.stopRequested) {
      this.game.playSound("bump");
      this.showStatusToast("⚠️ Didn't reach the battery! Adjust your commands and try again.", "warning");
    }
  }

  _expandProgram(program) {
    const list = [];
    for (let i = 0; i < program.length; i++) {
      const cmd = program[i];
      if (cmd.startsWith("repeat_")) {
        const count = parseInt(cmd.split("_")[1], 10) || 2;
        // Repeat the next instruction or forward
        const nextCmd = program[i + 1] || "forward";
        for (let r = 0; r < count; r++) {
          list.push({ cmd: nextCmd, origIndex: i });
        }
        i++; // skip next since it was consumed by the loop
      } else if (cmd === "if_wall") {
        const nextCmd = program[i + 1] || "turn_right";
        if (this.game.isWallAhead()) {
          list.push({ cmd: nextCmd, origIndex: i });
        }
        i++;
      } else if (cmd === "if_star") {
        const nextCmd = program[i + 1] || "collect";
        if (this.game.isStarHere()) {
          list.push({ cmd: nextCmd, origIndex: i });
        }
        i++;
      } else {
        list.push({ cmd: cmd, origIndex: i });
      }
    }
    return list;
  }

  async executeInstruction(cmd) {
    if (cmd === "forward") {
      this.stepForward();
    } else if (cmd === "backward") {
      this.stepBackward();
    } else if (cmd === "turn_left") {
      this.turnLeft();
    } else if (cmd === "turn_right") {
      this.turnRight();
    } else if (cmd === "collect") {
      this.collectStar();
    } else if (cmd === "key_action") {
      this.useKeyOrSwitch();
    }
  }

  stepForward() {
    const dirInfo = this.game.directions[this.game.robot.dir];
    const targetX = this.game.robot.x + dirInfo.dx;
    const targetY = this.game.robot.y + dirInfo.dy;
    const tile = this.game.getTile(targetX, targetY);

    // Wall collision
    if (tile === "W") {
      this.triggerBump("Ouch! Blocked by a wall 🧱");
      return;
    }

    // Closed door check
    const isClosedDoor = (this.game.currentLevel.doors || []).some(
      (d) => d.x === targetX && d.y === targetY && !this.game.doorsOpened.has(`${targetX},${targetY}`)
    );
    if (isClosedDoor) {
      this.triggerBump("Locked door 🔒! Use key first 🔑");
      return;
    }

    this.game.robot.x = targetX;
    this.game.robot.y = targetY;
    this.game.playSound("step");
    this.updateRobotPosition();
  }

  stepBackward() {
    const dirInfo = this.game.directions[this.game.robot.dir];
    const targetX = this.game.robot.x - dirInfo.dx;
    const targetY = this.game.robot.y - dirInfo.dy;
    const tile = this.game.getTile(targetX, targetY);

    if (tile === "W") {
      this.triggerBump("Ouch! Backed into a wall 🧱");
      return;
    }

    this.game.robot.x = targetX;
    this.game.robot.y = targetY;
    this.game.playSound("step");
    this.updateRobotPosition();
  }

  turnLeft() {
    // 0 -> 3 -> 2 -> 1 -> 0
    this.game.robot.dir = (this.game.robot.dir + 3) % 4;
    this.game.playSound("turn");
    this.updateRobotPosition();
  }

  turnRight() {
    // 0 -> 1 -> 2 -> 3 -> 0
    this.game.robot.dir = (this.game.robot.dir + 1) % 4;
    this.game.playSound("turn");
    this.updateRobotPosition();
  }

  collectStar() {
    const key = `${this.game.robot.x},${this.game.robot.y}`;
    const onStar = (this.game.currentLevel.stars || []).some(
      (s) => s.x === this.game.robot.x && s.y === this.game.robot.y
    );

    if (onStar && !this.game.starsCollected.has(key)) {
      this.game.starsCollected.add(key);
      this.game.playSound("star");
      this.showStatusToast("⭐ Star Collected! (+1)", "success");
      const starEl = document.getElementById(`star_${this.game.robot.x}_${this.game.robot.y}`);
      if (starEl) starEl.remove();
    }
  }

  useKeyOrSwitch() {
    const keyLoc = (this.game.currentLevel.keys || []).find(
      (k) => k.x === this.game.robot.x && k.y === this.game.robot.y
    );
    if (keyLoc) {
      const coordKey = `${keyLoc.x},${keyLoc.y}`;
      this.game.keysCollected.add(coordKey);
      this.game.doorsOpened.add(`${keyLoc.door_x},${keyLoc.door_y}`);
      this.game.playSound("star");
      this.showStatusToast("🔑 Key collected! Door unlocked 🚪", "success");

      // Update door icon
      const doorEl = document.getElementById(`door_${keyLoc.door_x}_${keyLoc.door_y}`);
      if (doorEl) doorEl.textContent = "🚪";
      const keyEl = document.getElementById(`key_${keyLoc.x}_${keyLoc.y}`);
      if (keyEl) keyEl.remove();
    }
  }

  triggerBump(reason = "Ouch! Blocked 🧱") {
    this.game.playSound("bump");
    this.showStatusToast(`💥 ${reason}`, "error");
    const robotEl = document.getElementById("rmRobotAvatar");
    if (robotEl) {
      robotEl.classList.add("bump");
      setTimeout(() => robotEl.classList.remove("bump"), 350);
    }
  }

  checkWinCondition() {
    if (!this.game.currentLevel) return false;
    return this.game.robot.x === this.game.currentLevel.goal.x && this.game.robot.y === this.game.currentLevel.goal.y;
  }

  handleLevelWin() {
    this.game.playSound("goal");

    const totalStars = (this.game.currentLevel.stars || []).length;
    let earnedStars = 1; // Destination reached
    if (totalStars === 0 || this.game.starsCollected.size >= totalStars) {
      earnedStars++;
    }
    if (this.game.program.length <= (this.game.currentLevel.target_blocks || 99)) {
      earnedStars++;
    }

    const levelKey = `${this.game.currentWorldId}_${this.game.currentLevelId}`;
    const prevStars = this.game.levelStars[levelKey] || 0;
    if (earnedStars > prevStars) {
      this.game.levelStars[levelKey] = earnedStars;
      this.game.coins += earnedStars * 25;
      this.game._saveProgress();
    }

    this.showVictoryModal(earnedStars);
    this.updateHeaderStats();
  }

  showVictoryModal(starsEarned) {
    const modal = document.getElementById("rmVictoryModal");
    const starsContainer = document.getElementById("rmVictoryStars");
    const desc = document.getElementById("rmVictoryDesc");
    if (!modal) return;

    let starIcons = "";
    for (let i = 1; i <= 3; i++) {
      starIcons += i <= starsEarned ? "⭐" : "⚪";
    }
    if (starsContainer) starsContainer.textContent = starIcons;

    if (desc) {
      desc.textContent = `You reached the battery hub in ${this.game.program.length} blocks!`;
    }

    modal.classList.add("active");
  }

  closeVictoryModal() {
    const modal = document.getElementById("rmVictoryModal");
    if (modal) modal.classList.remove("active");
  }

  nextLevel() {
    this.closeVictoryModal();
    const currWorld = this.game.currentWorld;
    const currLvlIdx = currWorld.levels.findIndex((l) => l.id === this.game.currentLevelId);

    if (currLvlIdx < currWorld.levels.length - 1) {
      // Next level in same world
      const nextLvl = currWorld.levels[currLvlIdx + 1];
      this.game.loadLevel(this.game.currentWorldId, nextLvl.id);
    } else {
      // Advance to next world
      const worldIdx = this.game.worlds.findIndex((w) => w.id === this.game.currentWorldId);
      if (worldIdx < this.game.worlds.length - 1) {
        const nextWorld = this.game.worlds[worldIdx + 1];
        this.game.loadLevel(nextWorld.id, nextWorld.levels[0].id);
        this.showConceptModal(nextWorld);
      } else {
        alert("🎉 Congratulations! You have completed all 5 worlds of Robot Maze!");
      }
    }

    this.renderMaze();
    this.renderProgramSequence();
    this.updateHeaderStats();
  }

  showConceptModal(world) {
    const modal = document.getElementById("rmConceptModal");
    if (!modal) return;
    document.getElementById("rmConceptTitle").textContent = `${world.emoji} ${world.concept}`;
    document.getElementById("rmConceptBody").textContent = world.concept_intro;
    modal.classList.add("active");
  }

  closeConceptModal() {
    const modal = document.getElementById("rmConceptModal");
    if (modal) modal.classList.remove("active");
  }

  updateRunButton() {
    const btns = [
      document.getElementById("rmRunBtn"),
      document.getElementById("rmArenaRunBtn")
    ];

    btns.forEach((btn) => {
      if (!btn) return;
      if (this.game.isRunning) {
        btn.innerHTML = `<span>⏹ STOP PROGRAM</span>`;
        btn.classList.add("running");
      } else {
        btn.innerHTML = `<span>▶ RUN PROGRAM</span>`;
        btn.classList.remove("running");
      }
    });
  }

  resetCurrentLevel() {
    this.stopRequested = true;
    this.game.isRunning = false;
    this.game.playSound("click");
    this.game.resetLevelState();
    this.renderMaze();
    this.renderProgramSequence();
    this.updateRunButton();
    this.showStatusToast("⏹ Robot reset to starting point.", "info");
  }

  updateHeaderStats() {
    const coinEl = document.getElementById("rmCoinDisplay");
    const lvlEl = document.getElementById("rmLevelTitleDisplay");
    const hintEl = document.getElementById("rmLevelHintDisplay");

    if (coinEl) coinEl.textContent = this.game.coins;
    if (lvlEl && this.game.currentLevel && this.game.currentWorld) {
      lvlEl.textContent = `${this.game.currentWorld.emoji} ${this.game.currentWorld.name} – Lvl ${this.game.currentLevel.id}: ${this.game.currentLevel.title}`;
    }
    if (hintEl && this.game.currentLevel) {
      hintEl.textContent = `💡 Hint: ${this.game.currentLevel.hint}`;
    }
  }

  renderSkinsShop() {
    const container = document.getElementById("rmSkinsShopList");
    if (!container) return;

    container.innerHTML = this.game.skins
      .map((s) => {
        const isUnlocked = this.game.unlockedSkins.has(s.id);
        const isCurrent = this.game.currentSkinId === s.id;
        return `
        <div style="display:flex; align-items:center; justify-content:space-between; padding:10px; border-radius:12px; background:#f8fafc; border:2px solid ${isCurrent ? "#0284c7" : "#e2e8f0"}; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:2.2rem;">${s.emoji}</span>
            <div>
              <div style="font-weight:900; font-size:1rem;">${s.name}</div>
              <div style="font-size:0.75rem; color:#64748b;">${s.desc}</div>
            </div>
          </div>
          <div>
            ${
              isCurrent
                ? `<span style="color:#0284c7; font-weight:800; font-size:0.85rem;">Active</span>`
                : isUnlocked
                ? `<button class="rm-ctrl-btn" onclick="robotUI.selectSkin('${s.id}')">Equip</button>`
                : `<button class="rm-ctrl-btn" onclick="robotUI.buySkin('${s.id}')" style="background:#fef08a; color:#854d0e;">💰 ${s.cost}</button>`
            }
          </div>
        </div>
      `;
      })
      .join("");
  }

  selectSkin(skinId) {
    this.game.currentSkinId = skinId;
    this.game._saveProgress();
    this.game.playSound("click");
    this.renderMaze();
    this.renderSkinsShop();
  }

  buySkin(skinId) {
    const skin = this.game.skins.find((s) => s.id === skinId);
    if (!skin) return;

    if (this.game.coins >= skin.cost) {
      this.game.coins -= skin.cost;
      this.game.unlockedSkins.add(skinId);
      this.game.currentSkinId = skinId;
      this.game._saveProgress();
      this.game.playSound("star");
      this.renderMaze();
      this.renderSkinsShop();
      this.updateHeaderStats();
    } else {
      alert(`Need ${skin.cost - this.game.coins} more coins! Complete levels to earn coins.`);
    }
  }

  _bindControls() {
    const runBtn = document.getElementById("rmRunBtn");
    if (runBtn) runBtn.addEventListener("click", () => this.runProgram());

    const arenaRunBtn = document.getElementById("rmArenaRunBtn");
    if (arenaRunBtn) arenaRunBtn.addEventListener("click", () => this.runProgram());

    const resetBtn = document.getElementById("rmResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", () => this.resetCurrentLevel());

    const arenaResetBtn = document.getElementById("rmArenaResetBtn");
    if (arenaResetBtn) arenaResetBtn.addEventListener("click", () => this.resetCurrentLevel());

    const clearBtn = document.getElementById("rmClearBtn");
    if (clearBtn) clearBtn.addEventListener("click", () => this.clearProgram());

    // World select dropdown
    const worldSel = document.getElementById("rmWorldSelect");
    if (worldSel) {
      worldSel.addEventListener("change", (e) => {
        const wid = e.target.value;
        const w = this.game.worlds.find((x) => x.id === wid);
        if (w) {
          this.game.loadLevel(wid, w.levels[0].id);
          this.renderMaze();
          this.renderProgramSequence();
          this.updateHeaderStats();
          this.showConceptModal(w);
        }
      });
    }
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// ── Global Instance Setup ──────────────────────────────────────────
let robotGame = null;
let robotUI = null;
