/**
 * KiddoPlay Tug-of-War Canvas Engine
 * Accurate character sprites extracted directly from the uploaded reference artwork.
 * Blue Team: Patlu (tall, slim, spectacles, blue kurta outfit, bald with hair tuft)
 * Red Team: Motu (short, fat, moustache, red shirt, dark blue vest, yellow pants)
 */
class TugCanvas {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext("2d");

        this.winningScore = options.winningScore || 100;
        this.targetRopePos = 0;
        this.currentRopePos = 0;

        this.blueTeamName = options.blueTeamName || "Blue Titans (Patlu)";
        this.redTeamName = options.redTeamName || "Red Dragons (Motu)";
        this.blueColor = options.blueColor || "#2563eb";
        this.redColor = options.redColor || "#ef4444";

        // Load facing Motu & Patlu tug-of-war team sprites (WebP first, PNG fallback — ~89% smaller!)
        this.patluImg = new Image();
        this.patluImg.decoding = "async";
        this.patluImg.onerror = () => {
            if (!this.patluImg.dataset.fb) {
                this.patluImg.dataset.fb = "1";
                this.patluImg.src = "/static/images/patlu_tug_facing.png?v=20261229_1";
            }
        };
        this.patluImg.src = "/static/images/patlu_tug_facing.webp?v=20261229_1";

        this.motuImg = new Image();
        this.motuImg.decoding = "async";
        this.motuImg.onerror = () => {
            if (!this.motuImg.dataset.fb) {
                this.motuImg.dataset.fb = "1";
                this.motuImg.src = "/static/images/motu_tug_facing.png?v=20261229_1";
            }
        };
        this.motuImg.src = "/static/images/motu_tug_facing.webp?v=20261229_1";

        this.starImg = new Image();
        this.starImg.decoding = "async";
        this.starImg.src = "/static/images/center_star.png?v=20261229_1";

        // Particle systems & comic action effects
        this.dustParticles = [];
        this.confettiParticles = [];
        this.sparkleParticles = [];
        this.shockwaves = [];
        this.actionPopups = [];
        this.screenShake = 0;
        this.speedLinesAlpha = 0;
        this.speedLinesColor = "#ffffff";
        this.punchFlash = null; // { team, timer, maxTimer }
        this.isVictory = false;
        this.winningTeam = null;

        // Pulling excitement
        this.blueStraining = 0;
        this.redStraining = 0;
        this.ropeShake = 0;
        this.animTime = 0;

        // Clouds setup (multi-layer parallax)
        this.clouds = [
            { x: 40, y: 74, scale: 0.95, speed: 0.28 },
            { x: 240, y: 54, scale: 1.25, speed: 0.18 },
            { x: 470, y: 88, scale: 0.78, speed: 0.36 },
            { x: 700, y: 60, scale: 1.08, speed: 0.22 },
        ];

        // Gliding birds
        this.birds = [
            { x: 110, y: 120, speed: 0.55, phase: 0.0, size: 7 },
            { x: 320, y: 98, speed: 0.42, phase: 1.8, size: 6 },
            { x: 540, y: 136, speed: 0.65, phase: 3.1, size: 5.5 },
        ];

        // Floating park balloons
        this.balloons = [
            { xFrac: 0.13, yFrac: 0.34, color: "#FF6B6B", phase: 0.0, r: 13 },
            { xFrac: 0.17, yFrac: 0.40, color: "#FACC15", phase: 1.7, r: 11 },
            { xFrac: 0.85, yFrac: 0.31, color: "#A78BFA", phase: 0.9, r: 13 },
            { xFrac: 0.89, yFrac: 0.38, color: "#34D399", phase: 2.5, r: 11 },
        ];

        // Wind / motion streaks
        this.breezeLines = Array.from({ length: 10 }, (_, i) => ({
            x: (i * 97) % 800,
            yFrac: 0.22 + (i % 5) * 0.11,
            len: 28 + (i % 3) * 18,
            speed: 0.9 + (i % 4) * 0.35,
            alpha: 0.18 + (i % 3) * 0.08,
        }));

        this.resize();
        window.addEventListener("resize", () => this.resize());

        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.render(t));
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;

        this.canvas.width = Math.round(this.width * this.dpr);
        this.canvas.height = Math.round(this.height * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setRopePosition(pos) {
        this.targetRopePos = Math.max(-this.winningScore, Math.min(this.winningScore, pos));
    }

    triggerPull(team) {
        this.ropeShake = 16;
        this.screenShake = 7;
        this.speedLinesAlpha = 0.85;
        this.speedLinesColor = team === "blue" ? "#38bdf8" : "#fb7185";

        const cx = this.width * 0.5;
        const cy = this.height * 0.56;
        const punchWords = ["POW!", "BOOM!", "SMASH!", "ZAP!", "PULL!"];
        const word = punchWords[Math.floor(Math.random() * punchWords.length)];

        this.shockwaves.push({
            x: cx,
            y: cy,
            r: 16,
            maxR: Math.max(this.width, this.height) * 0.48,
            alpha: 0.95,
            color: team === "blue" ? "#38bdf8" : "#f87171",
            width: 8,
        });
        this.shockwaves.push({
            x: cx,
            y: cy,
            r: 6,
            maxR: Math.max(this.width, this.height) * 0.3,
            alpha: 1,
            color: "#fde047",
            width: 5,
        });

        this.actionPopups.push({
            text: word,
            x: cx + (team === "blue" ? -28 : 28),
            y: cy - 38,
            vy: -1.4,
            scale: 0.25,
            targetScale: 1.15,
            rot: (team === "blue" ? -0.16 : 0.16),
            life: 1.0,
            color: team === "blue" ? "#38bdf8" : "#fb7185",
        });

        this.punchFlash = { team, timer: 24, maxTimer: 24 };

        if (team === "blue") {
            this.blueStraining = 34;
            this.spawnDust(this.width * 0.26, this.height * 0.75, -1);
            this.spawnSparkles(this.width * 0.25, this.height * 0.58, "#38bdf8");
            this.spawnSparkles(cx, cy, "#fde047");
        } else {
            this.redStraining = 34;
            this.spawnDust(this.width * 0.74, this.height * 0.75, 1);
            this.spawnSparkles(this.width * 0.75, this.height * 0.58, "#f87171");
            this.spawnSparkles(cx, cy, "#fde047");
        }
        if (window.soundEngine) {
            window.soundEngine.playPull();
        }
    }

    triggerLeadFlip(team) {
        this.screenShake = 12;
        this.speedLinesAlpha = 1.0;
        this.speedLinesColor = team === "blue" ? "#2563eb" : "#dc2626";
        const cx = this.width * 0.5;
        const cy = this.height * 0.44;
        this.shockwaves.push({
            x: cx,
            y: cy,
            r: 12,
            maxR: Math.max(this.width, this.height) * 0.65,
            alpha: 1,
            color: "#fde047",
            width: 12,
        });
        this.actionPopups.push({
            text: "LEAD CHANGE!",
            x: cx,
            y: cy,
            vy: -0.9,
            scale: 0.2,
            targetScale: 1.25,
            rot: -0.06,
            life: 1.15,
            color: "#fde047",
        });
    }

    triggerVictory(team) {
        this.isVictory = true;
        this.winningTeam = team;
        this.spawnConfetti();
        if (window.soundEngine) {
            window.soundEngine.playVictory();
        }
    }

    spawnDust(x, y, dir) {
        for (let i = 0; i < 9; i++) {
            this.dustParticles.push({
                x: x + (Math.random() - 0.5) * 40,
                y: y + (Math.random() - 0.5) * 15,
                vx: dir * (Math.random() * 2.5 + 1),
                vy: -(Math.random() * 2.5 + 0.5),
                radius: Math.random() * 7 + 4,
                alpha: 0.8,
                decay: 0.025,
            });
        }
    }

    spawnSparkles(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.sparkleParticles.push({
                x: x + (Math.random() - 0.5) * 60,
                y: y + (Math.random() - 0.5) * 40,
                vx: (Math.random() - 0.5) * 4,
                vy: -(Math.random() * 3 + 1),
                size: Math.random() * 8 + 4,
                color: color,
                alpha: 1.0,
                decay: 0.03,
            });
        }
    }

    spawnConfetti() {
        const colors = ["#f59e0b", "#ef4444", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#facc15"];
        for (let i = 0; i < 200; i++) {
            this.confettiParticles.push({
                x: this.width * 0.5 + (Math.random() - 0.5) * 250,
                y: this.height * 0.25,
                vx: (Math.random() - 0.5) * 14,
                vy: -(Math.random() * 12 + 4),
                gravity: 0.22,
                rot: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                size: Math.random() * 11 + 6,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1.0,
            });
        }
    }

    render(timestamp) {
        this.lastFrameTime = timestamp;
        this.animTime += 0.05;

        // Smooth physics interpolation for rope
        const diff = this.targetRopePos - this.currentRopePos;
        this.currentRopePos += diff * 0.12;

        if (this.ropeShake > 0) this.ropeShake *= 0.85;
        if (this.screenShake > 0) this.screenShake *= 0.82;
        if (this.screenShake < 0.2) this.screenShake = 0;
        if (this.speedLinesAlpha > 0) this.speedLinesAlpha *= 0.93;
        if (this.speedLinesAlpha < 0.02) this.speedLinesAlpha = 0;
        if (this.punchFlash && this.punchFlash.timer > 0) {
            this.punchFlash.timer--;
            if (this.punchFlash.timer <= 0) this.punchFlash = null;
        }
        if (this.blueStraining > 0) this.blueStraining--;
        if (this.redStraining > 0) this.redStraining--;

        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        ctx.clearRect(0, 0, w, h);

        // Apply subtle One-Punch comic impact screen shake
        ctx.save();
        if (this.screenShake > 0) {
            const sx = (Math.random() - 0.5) * this.screenShake * 1.8;
            const sy = (Math.random() - 0.5) * this.screenShake * 1.4;
            ctx.translate(sx, sy);
        }

        // 1. Draw Bright Playground Background (Sky, Clouds, Hills, Court, Goal Posts)
        this.drawPlaygroundSkyAndField(ctx, w, h);

        // 1b. Anime radial speed lines during pulls or Match Point!
        const matchPoint = Math.abs(this.currentRopePos) / Math.max(1, this.winningScore) >= 0.7;
        const effectiveSpeedAlpha = Math.max(this.speedLinesAlpha, matchPoint && !this.isVictory ? 0.24 : 0);
        if (effectiveSpeedAlpha > 0.02) {
            const lineCol = this.speedLinesAlpha > 0.1
                ? this.speedLinesColor
                : (this.currentRopePos < 0 ? "#2563eb" : "#dc2626");
            this.drawAnimeSpeedLines(ctx, w, h, lineCol, effectiveSpeedAlpha);
        }

        // 2. Calculate dynamic rope shift & responsive team sizing
        const maxPixelShift = w * 0.14;
        const pixelOffset = (this.currentRopePos / this.winningScore) * maxPixelShift;
        const shakeOffset = Math.sin(this.animTime * 25) * this.ropeShake;

        const fieldY = h * 0.66;
        const patluH = Math.min(260, Math.max(78, h * 0.36));
        const teamScaleW = Math.min(w * 0.41, Math.max(96, patluH * (332 / 220)));
        const ropeY = fieldY - teamScaleW * 0.16;
        const gapHalf = Math.max(18, Math.min(48, w * 0.062));

        // 3. Draw seamless connecting rope bridge behind the hands
        this.drawDynamicRope(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf);

        // 4. Draw facing Motu & Patlu tug teams gripping the rope & facing each other!
        this.drawPatluTeam(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf);
        this.drawMotuTeam(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf);

        // 5. Draw center vector red ribbon + smiling golden star right on top of the rope
        this.drawCenterRibbonMarker(ctx, w * 0.5 + pixelOffset + shakeOffset, ropeY);

        // 5b. One-Punch comic energy strike beam on pull!
        if (this.punchFlash) {
            this.drawPunchEnergyWave(ctx, w, h, ropeY, pixelOffset, shakeOffset);
        }

        // 5c. Comic shockwave rings & impact starbursts
        this.updateAndDrawActionFx(ctx);

        // 5d. Creative slanted anime/comic leader banner above the rope center
        if (Math.abs(this.currentRopePos) > 1.5 && !this.isVictory) {
            this.drawComicLeaderBanner(ctx, w, h, ropeY);
        }

        // 6. Draw Particles
        this.updateAndDrawParticles(ctx);

        ctx.restore(); // End screen-shake transform

        requestAnimationFrame((t) => this.render(t));
    }

    drawAnimeSpeedLines(ctx, w, h, color, alpha) {
        const cx = w * 0.5;
        const cy = h * 0.52;
        const maxR = Math.hypot(w, h) * 0.7;
        const numRays = 28;
        ctx.save();
        ctx.globalAlpha = Math.min(0.65, alpha * 0.55);
        for (let i = 0; i < numRays; i++) {
            const ang = (i / numRays) * Math.PI * 2 + this.animTime * 0.35;
            const innerR = Math.min(w, h) * (0.28 + ((i * 37) % 10) * 0.025);
            const spread = 0.025 + ((i * 17) % 5) * 0.008;
            ctx.fillStyle = i % 3 === 0 ? "#ffffff" : color;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang - spread) * maxR, cy + Math.sin(ang - spread) * maxR);
            ctx.lineTo(cx + Math.cos(ang + spread) * maxR, cy + Math.sin(ang + spread) * maxR);
            ctx.lineTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawPunchEnergyWave(ctx, w, h, ropeY, pixelOffset, shakeOffset) {
        const pf = this.punchFlash;
        const p = 1 - pf.timer / pf.maxTimer; // 0 -> 1
        const isBlue = pf.team === "blue";
        const startX = isBlue ? w * 0.24 : w * 0.76;
        const targetX = w * 0.5 + pixelOffset + shakeOffset;
        const x = startX + (targetX - startX) * Math.min(1, p * 1.45);
        const dir = isBlue ? 1 : -1;
        const glowColor = isBlue ? "#38bdf8" : "#f87171";

        ctx.save();
        ctx.translate(x, ropeY);
        ctx.globalAlpha = Math.max(0, 1 - p * 0.9);
        // Cartoon impact speed streaks trailing the fist
        for (let i = -1; i <= 1; i++) {
            ctx.strokeStyle = i === 0 ? "#fde047" : glowColor;
            ctx.lineWidth = i === 0 ? 7 : 4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-dir * (48 + p * 22), i * 16);
            ctx.lineTo(-dir * 12, i * 11);
            ctx.stroke();
        }
        // Stylized cartoon boxing fist energy punch!
        ctx.fillStyle = isBlue ? "#2563eb" : "#dc2626";
        ctx.strokeStyle = "#0f1d3a";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 20 + (1 - p) * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(dir * 5, -5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    updateAndDrawActionFx(ctx) {
        // Shockwave rings
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const s = this.shockwaves[i];
            s.r += (s.maxR - s.r) * 0.16;
            s.alpha -= 0.045;
            if (s.alpha <= 0) {
                this.shockwaves.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = s.alpha;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = Math.max(2, s.width * s.alpha);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Comic impact text popups (POW!, BOOM!, LEAD CHANGE!)
        for (let i = this.actionPopups.length - 1; i >= 0; i--) {
            const pop = this.actionPopups[i];
            pop.y += pop.vy;
            pop.scale += (pop.targetScale - pop.scale) * 0.28;
            pop.life -= 0.028;
            if (pop.life <= 0) {
                this.actionPopups.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.translate(pop.x, pop.y);
            ctx.rotate(pop.rot);
            ctx.scale(pop.scale, pop.scale);
            ctx.globalAlpha = Math.min(1, pop.life * 1.4);

            // Mini comic starburst behind word
            this.draw5PointStar(ctx, 0, 0, 38, 22, "#fde047", "#0f1d3a");

            ctx.font = "900 22px Fredoka, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineWidth = 6;
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#0f1d3a";
            ctx.strokeText(pop.text, 0, 0);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, 0, 0);
            ctx.restore();
        }
    }

    drawComicLeaderBanner(ctx, w, h, ropeY) {
        const blueLead = this.currentRopePos < 0;
        const ratio = Math.abs(this.currentRopePos) / Math.max(1, this.winningScore);
        const isHot = ratio >= 0.7;
        const teamShort = (blueLead ? this.blueTeamName : this.redTeamName).split(" ")[0].toUpperCase();
        const label = isHot
            ? `🔥 ${teamShort} MATCH POINT!`
            : (blueLead ? `◀ ⚡ ${teamShort} DOMINATING!` : `⚡ ${teamShort} DOMINATING! ▶`);

        const pulse = 1 + Math.sin(this.animTime * (isHot ? 9 : 4.5)) * (isHot ? 0.07 : 0.03);
        const bannerW = Math.min(w - 28, Math.max(158, label.length * 8.4 + 28));
        const bannerH = 32;
        const cx = w * 0.5;
        const cy = Math.max(26, ropeY - Math.min(144, Math.max(76, h * 0.32)));

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);
        ctx.transform(1, 0, -0.18, 1, 0, 0); // Bold anime/comic slant!

        // Comic drop shadow
        ctx.fillStyle = "#0f1d3a";
        ctx.beginPath();
        ctx.roundRect(-bannerW / 2 + 4, -bannerH / 2 + 4, bannerW, bannerH, 10);
        ctx.fill();

        // Main electric plate
        const grad = ctx.createLinearGradient(-bannerW / 2, 0, bannerW / 2, 0);
        if (blueLead) {
            grad.addColorStop(0, "#1e3a8a");
            grad.addColorStop(0.55, "#2563eb");
            grad.addColorStop(1, "#38bdf8");
        } else {
            grad.addColorStop(0, "#fb7185");
            grad.addColorStop(0.45, "#dc2626");
            grad.addColorStop(1, "#7f1d1d");
        }
        ctx.fillStyle = grad;
        ctx.strokeStyle = isHot ? "#fde047" : "#0f1d3a";
        ctx.lineWidth = isHot ? 3.5 : 3;
        ctx.beginPath();
        ctx.roundRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 10);
        ctx.fill();
        ctx.stroke();

        // Speed wing accent bars on outer edges
        const sideDir = blueLead ? -1 : 1;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sideDir * (bannerW / 2 + 5), -6);
        ctx.lineTo(sideDir * (bannerW / 2 + 18), -6);
        ctx.moveTo(sideDir * (bannerW / 2 + 4), 2);
        ctx.lineTo(sideDir * (bannerW / 2 + 24), 2);
        ctx.stroke();

        // Crisp high-contrast text
        ctx.font = "900 13px Fredoka, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#0f1d3a";
        ctx.strokeText(label, 0, 1);
        ctx.fillStyle = "#fde047";
        ctx.fillText(label, 0, 1);

        ctx.restore();
    }

    drawPlaygroundSkyAndField(ctx, w, h) {
        const t = this.animTime;

        // 1. Cheerful Sunny Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.66);
        skyGrad.addColorStop(0, "#38BDF8");
        skyGrad.addColorStop(0.58, "#7DD3FC");
        skyGrad.addColorStop(1, "#CCF0FF");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // 2. Rotating Golden Sun with gentle pulsing rays
        const sunX = w * 0.5;
        const sunY = Math.max(46, Math.min(130, h * 0.21));
        const sunR = Math.min(36, Math.max(16, Math.min(w, h) * 0.075));
        ctx.save();
        ctx.translate(sunX, sunY);
        const glow = ctx.createRadialGradient(0, 0, sunR * 0.6, 0, 0, sunR * 2.4);
        glow.addColorStop(0, "rgba(255, 224, 102, 0.55)");
        glow.addColorStop(1, "rgba(255, 224, 102, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, sunR * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(t * 0.12);
        ctx.fillStyle = "rgba(255, 214, 70, 0.65)";
        const rays = 12;
        for (let i = 0; i < rays; i++) {
            const ang = (i / rays) * Math.PI * 2;
            ctx.save();
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(sunR + 5, -5);
            ctx.lineTo(sunR + 18 + Math.sin(t * 1.6 + i) * 3, 0);
            ctx.lineTo(sunR + 5, 5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();

        ctx.fillStyle = "#FFD93D";
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.fill();
        // Cute subtle smile on sun
        ctx.fillStyle = "rgba(15, 28, 56, 0.72)";
        ctx.beginPath();
        ctx.arc(sunX - sunR * 0.3, sunY - sunR * 0.14, 2.4, 0, Math.PI * 2);
        ctx.arc(sunX + sunR * 0.3, sunY - sunR * 0.14, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 28, 56, 0.72)";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(sunX, sunY + sunR * 0.04, sunR * 0.32, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // 3. Cute Drifting Fluffy Clouds
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        this.clouds.forEach(c => {
            c.x += c.speed;
            if (c.x > w + 90) c.x = -90;
            this.drawCloud(ctx, c.x, c.y + Math.sin(t * 0.5 + c.scale * 4) * 3, c.scale);
        });

        // 4. Gently Flapping Birds
        ctx.strokeStyle = "rgba(20, 33, 61, 0.45)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        this.birds.forEach(b => {
            b.x += b.speed;
            if (b.x > w + 40) b.x = -40;
            const by = b.y + Math.sin(t * 1.4 + b.phase) * 6;
            const wing = Math.sin(t * 4.5 + b.phase) * 4;
            ctx.beginPath();
            ctx.moveTo(b.x - b.size, by - wing);
            ctx.quadraticCurveTo(b.x - b.size * 0.4, by - 4, b.x, by);
            ctx.quadraticCurveTo(b.x + b.size * 0.4, by - 4, b.x + b.size, by - wing);
            ctx.stroke();
        });

        // 5. Bobbing Celebration Balloons in the Park
        this.balloons.forEach(bl => {
            const bx = w * bl.xFrac + Math.sin(t * 0.9 + bl.phase) * 7;
            const by = h * bl.yFrac + Math.cos(t * 1.1 + bl.phase) * 8;
            ctx.strokeStyle = "rgba(20, 33, 61, 0.35)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(bx, by + bl.r);
            ctx.quadraticCurveTo(bx + Math.sin(t * 2 + bl.phase) * 4, by + bl.r + 16, bx, by + bl.r + 30);
            ctx.stroke();

            ctx.fillStyle = bl.color;
            ctx.beginPath();
            ctx.ellipse(bx, by, bl.r * 0.88, bl.r, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
            ctx.beginPath();
            ctx.ellipse(bx - bl.r * 0.3, by - bl.r * 0.3, bl.r * 0.22, bl.r * 0.32, -0.4, 0, Math.PI * 2);
            ctx.fill();
        });

        // 6. Animated Breeze / Pull Speed Lines
        const pullBoost = (this.blueStraining > 0 ? -4.5 : this.redStraining > 0 ? 4.5 : 0);
        this.breezeLines.forEach(ln => {
            ln.x += (ln.speed + pullBoost);
            if (ln.x > w + 50) ln.x = -50;
            if (ln.x < -50) ln.x = w + 50;
            const ly = h * ln.yFrac;
            ctx.strokeStyle = pullBoost !== 0
                ? `rgba(255, 255, 255, ${Math.min(0.65, ln.alpha + 0.3)})`
                : `rgba(255, 255, 255, ${ln.alpha})`;
            ctx.lineWidth = pullBoost !== 0 ? 2.6 : 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(ln.x, ly);
            ctx.lineTo(ln.x + ln.len, ly);
            ctx.stroke();
        });

        // 7. Distant Rolling Green Hills (softly layered)
        const hillY1 = h * 0.62;
        ctx.fillStyle = "#86EFAC";
        ctx.beginPath();
        ctx.ellipse(w * 0.22, hillY1 + 26 + Math.sin(t * 0.4) * 2, w * 0.42, h * 0.16, 0, 0, Math.PI * 2);
        ctx.ellipse(w * 0.80, hillY1 + 22 + Math.cos(t * 0.45) * 2, w * 0.44, h * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();

        const hillGrad = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.72);
        hillGrad.addColorStop(0, "#6EE7B7");
        hillGrad.addColorStop(0.45, "#4ADE80");
        hillGrad.addColorStop(1, "#22C55E");
        ctx.fillStyle = hillGrad;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.74, w * 0.75, h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();

        // Swaying park trees on the far hills
        const fieldY = h * 0.66;
        this.drawParkTree(ctx, w * 0.08, fieldY - 8, 0.9, t);
        this.drawParkTree(ctx, w * 0.92, fieldY - 6, 1.0, t + 1.4);
        this.drawParkTree(ctx, w * 0.26, fieldY - 18, 0.62, t + 2.5);
        this.drawParkTree(ctx, w * 0.74, fieldY - 18, 0.66, t + 0.7);

        // 8. Foreground Playground Grass Field
        const groundGrad = ctx.createLinearGradient(0, fieldY, 0, h);
        groundGrad.addColorStop(0, "#22C55E");
        groundGrad.addColorStop(1, "#15803D");
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, fieldY, w, h - fieldY);

        // Subtle moving mowed-lawn diagonal stripe shimmer
        ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
        const stripeW = 54;
        const stripeOffset = (t * 8) % (stripeW * 2);
        for (let sx = -stripeW * 2 + stripeOffset; sx < w + stripeW; sx += stripeW * 2) {
            ctx.beginPath();
            ctx.moveTo(sx, fieldY);
            ctx.lineTo(sx + stripeW, fieldY);
            ctx.lineTo(sx + stripeW - 26, h);
            ctx.lineTo(sx - 26, h);
            ctx.closePath();
            ctx.fill();
        }

        // Swaying grass tufts along the horizon line
        ctx.strokeStyle = "#16A34A";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        const tuftSpacing = 36;
        for (let gx = 16; gx < w - 10; gx += tuftSpacing) {
            const sway = Math.sin(t * 2.2 + gx * 0.08) * 3.5;
            ctx.beginPath();
            ctx.moveTo(gx, fieldY + 2);
            ctx.lineTo(gx - 4 + sway, fieldY - 7);
            ctx.moveTo(gx, fieldY + 2);
            ctx.lineTo(gx + 3 + sway, fieldY - 9);
            ctx.stroke();
        }

        // 9. Center dashed chalk line & court circle
        const centerX = w * 0.5;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX, fieldY - 46);
        ctx.lineTo(centerX, fieldY + 52);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(centerX, fieldY + 10, 62, 18, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Goal Posts (Blue left, Red right)
        const maxShift = w * 0.22;
        const blueWinX = centerX - maxShift;
        const redWinX = centerX + maxShift;

        ctx.fillStyle = "#2563EB";
        ctx.fillRect(blueWinX - 2, fieldY - 32, 4, 62);
        ctx.beginPath();
        ctx.arc(blueWinX, fieldY - 34, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#DC2626";
        ctx.fillRect(redWinX - 2, fieldY - 32, 4, 62);
        ctx.beginPath();
        ctx.arc(redWinX, fieldY - 34, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Swaying Daisies / Wildflowers
        this.drawFlower(ctx, w * 0.12 + Math.sin(t * 2.0) * 1.5, fieldY + 18, "#fde047");
        this.drawFlower(ctx, w * 0.36 + Math.sin(t * 1.8 + 1) * 1.5, fieldY + 26, "#f472b6");
        this.drawFlower(ctx, w * 0.64 + Math.sin(t * 2.1 + 2) * 1.5, fieldY + 24, "#fbbf24");
        this.drawFlower(ctx, w * 0.88 + Math.sin(t * 1.9 + 3) * 1.5, fieldY + 19, "#f472b6");

        // 10. Swaying Colorful Celebration Bunting Flags across the top!
        this.drawBunting(ctx, w, t);

        // 11. Bottom Tension Bar
        this.drawKidTensionBar(ctx, w, h);
    }

    drawParkTree(ctx, x, baseY, scale, t) {
        const sway = Math.sin(t * 1.4) * 3 * scale;
        ctx.save();
        ctx.translate(x, baseY);
        ctx.scale(scale, scale);
        ctx.fillStyle = "#8B5A2B";
        ctx.fillRect(-5, -24, 10, 26);
        ctx.fillStyle = "#16A34A";
        ctx.beginPath();
        ctx.arc(sway, -36, 20, 0, Math.PI * 2);
        ctx.arc(-14 + sway * 0.8, -26, 14, 0, Math.PI * 2);
        ctx.arc(14 + sway * 0.8, -26, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4ADE80";
        ctx.beginPath();
        ctx.arc(-4 + sway, -41, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawCloud(ctx, x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.arc(16, -6, 22, 0, Math.PI * 2);
        ctx.arc(36, 0, 18, 0, Math.PI * 2);
        ctx.arc(20, 8, 16, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    drawBunting(ctx, w, t = 0) {
        const flagColors = ["#ef4444", "#f59e0b", "#14b8a6", "#3b82f6", "#ec4899", "#8b5cf6", "#facc15"];
        const numFlags = Math.max(8, Math.floor(w / 44));
        const flagWidth = w / numFlags;

        // Straight crisp top rope slightly bowing in the breeze
        const sag = 6 + Math.sin(t * 1.8) * 3;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.quadraticCurveTo(w * 0.5, 6 + sag * 2, w, 6);
        ctx.stroke();

        for (let i = 0; i < numFlags; i++) {
            const x = i * flagWidth;
            const frac = (i + 0.5) / numFlags;
            const y = 6 + 4 * sag * frac * (1 - frac);
            const tipSway = Math.sin(t * 2.6 + i * 0.55) * 4.5;
            const color = flagColors[i % flagColors.length];

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(x + 2, y);
            ctx.lineTo(x + flagWidth - 2, y);
            ctx.lineTo(x + flagWidth / 2 + tipSway, y + 24);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawFlower(ctx, x, y, color) {
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 5; i++) {
            const ang = (i * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(x + Math.cos(ang) * 5, y + Math.sin(ang) * 5, 4, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    drawKidTensionBar(ctx, w, h) {
        const barW = Math.min(420, w * 0.55);
        const barH = 14;
        const barX = (w - barW) / 2;
        const barY = h - 26;

        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 999);
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(barX + barW / 2 - 1, barY - 2, 2, barH + 4);

        const needleFrac = (this.currentRopePos / this.winningScore + 1) / 2;
        const needleX = barX + Math.max(12, Math.min(barW - 12, needleFrac * barW));

        ctx.fillStyle = needleFrac < 0.5 ? "#2563eb" : "#ef4444";
        ctx.beginPath();
        ctx.arc(needleX, barY + barH / 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(needleX - 3, barY + barH / 2 - 2, 1.5, 0, Math.PI * 2);
        ctx.arc(needleX + 3, barY + barH / 2 - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(needleX, barY + barH / 2 + 1, 3.5, 0, Math.PI);
        ctx.stroke();
    }

    /**
     * Draw Blue Team: 3 Patlus facing RIGHT, leaning back and gripping the rope!
     */
    drawPatluTeam(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf) {
        if (!this.patluImg.complete || this.patluImg.naturalWidth === 0) return;

        const isStraining = this.blueStraining > 0;
        const isVictory = this.isVictory && this.winningTeam === "blue";
        const isDefeat = this.isVictory && this.winningTeam === "red";

        const drawW = teamScaleW;
        const drawH = drawW * (this.patluImg.naturalHeight / this.patluImg.naturalWidth);
        const ropeFracY = 118.5 / 220;
        const centerX = w * 0.5 + pixelOffset + shakeOffset;

        const rightEdgeX = centerX - gapHalf;
        const drawX = rightEdgeX - drawW;
        const drawY = ropeY - drawH * ropeFracY;

        let bounceY = Math.sin(this.animTime * 3.2) * 2.2;
        let lean = isStraining ? -0.045 : -0.012 * Math.sin(this.animTime * 2.2);
        let shiftX = isStraining ? -6 : 0;

        if (isVictory) {
            bounceY = -Math.abs(Math.sin(this.animTime * 7.5)) * 18;
            lean = Math.sin(this.animTime * 6) * 0.05;
        } else if (isDefeat) {
            bounceY = 6;
            lean = 0.04;
        }

        ctx.save();
        // Ground shadow under the 3 Patlus
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        ctx.ellipse(drawX + drawW * 0.52, drawY + drawH - 4, drawW * 0.44, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anchor transform at the lead hand gripping the rope so rope always stays joined!
        ctx.translate(rightEdgeX + shiftX, ropeY + bounceY);
        ctx.rotate(lean);
        ctx.drawImage(this.patluImg, -drawW, -drawH * ropeFracY, drawW, drawH);

        // Small rope end knot cap on the far left outer edge
        ctx.fillStyle = "#B45309";
        ctx.strokeStyle = "#78350F";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-drawW + 8, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Straining sweat drops
        if (isStraining && !isVictory) {
            ctx.fillStyle = "#38BDF8";
            ctx.beginPath();
            ctx.arc(-drawW * 0.28, -drawH * 0.48, 3.5, 0, Math.PI * 2);
            ctx.arc(-drawW * 0.56, -drawH * 0.46, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * Draw Red Team: 3 Motus facing LEFT, leaning back and gripping the rope!
     */
    drawMotuTeam(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf) {
        if (!this.motuImg.complete || this.motuImg.naturalWidth === 0) return;

        const isStraining = this.redStraining > 0;
        const isVictory = this.isVictory && this.winningTeam === "red";
        const isDefeat = this.isVictory && this.winningTeam === "blue";

        const drawW = teamScaleW * 1.02;
        const drawH = drawW * (this.motuImg.naturalHeight / this.motuImg.naturalWidth);
        const ropeFracY = 99.5 / 200;
        const centerX = w * 0.5 + pixelOffset + shakeOffset;

        const leftEdgeX = centerX + gapHalf;
        const drawY = ropeY - drawH * ropeFracY;

        let bounceY = Math.sin(this.animTime * 3.2 + 1.2) * 2.2;
        let lean = isStraining ? 0.045 : 0.012 * Math.sin(this.animTime * 2.2 + 1.2);
        let shiftX = isStraining ? 6 : 0;

        if (isVictory) {
            bounceY = -Math.abs(Math.sin(this.animTime * 7.5 + 0.6)) * 18;
            lean = Math.sin(this.animTime * 6) * 0.05;
        } else if (isDefeat) {
            bounceY = 6;
            lean = -0.04;
        }

        ctx.save();
        // Ground shadow under the 3 Motus
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        ctx.ellipse(leftEdgeX + drawW * 0.48, drawY + drawH - 4, drawW * 0.44, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anchor transform at the lead hand gripping the rope so rope always stays joined!
        ctx.translate(leftEdgeX + shiftX, ropeY + bounceY);
        ctx.rotate(lean);
        ctx.drawImage(this.motuImg, 0, -drawH * ropeFracY, drawW, drawH);

        // Small rope end knot cap on the far right outer edge
        ctx.fillStyle = "#B45309";
        ctx.strokeStyle = "#78350F";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(drawW - 14, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Straining sweat drops
        if (isStraining && !isVictory) {
            ctx.fillStyle = "#F87171";
            ctx.beginPath();
            ctx.arc(drawW * 0.28, -drawH * 0.46, 3.5, 0, Math.PI * 2);
            ctx.arc(drawW * 0.56, -drawH * 0.48, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * Draw the seamless connecting golden rope bridge spanning between Patlu and Motu teams
     */
    drawDynamicRope(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset, teamScaleW, gapHalf) {
        const centerX = w * 0.5 + pixelOffset + shakeOffset;
        const leftRopeX = centerX - gapHalf - 16;
        const rightRopeX = centerX + gapHalf + 16;

        ctx.save();
        ctx.lineCap = "butt";

        // Base dark gold border
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(leftRopeX, ropeY);
        ctx.lineTo(rightRopeX, ropeY);
        ctx.stroke();

        // Bright golden body matching sprite ropes
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(leftRopeX, ropeY);
        ctx.lineTo(rightRopeX, ropeY);
        ctx.stroke();

        // Braided diagonal highlight twists
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(leftRopeX, ropeY - 1.5);
        ctx.lineTo(rightRopeX, ropeY - 1.5);
        ctx.stroke();

        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 9]);
        ctx.beginPath();
        ctx.moveTo(leftRopeX + 3, ropeY + 2);
        ctx.lineTo(rightRopeX, ropeY + 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    drawCenterRibbonMarker(ctx, centerMarkerX, ropeY) {
        ctx.save();
        ctx.translate(centerMarkerX, ropeY);
        const ribbonSway = Math.sin(this.animTime * 3.5) * 4;

        // Fluttering red ribbon tails
        ctx.fillStyle = "#DC2626";
        ctx.strokeStyle = "#991B1B";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.quadraticCurveTo(-12 + ribbonSway, 18, -10 + ribbonSway, 34);
        ctx.lineTo(-2 + ribbonSway * 0.6, 26);
        ctx.lineTo(2 + ribbonSway * 0.4, 34);
        ctx.lineTo(1, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(4, 2);
        ctx.quadraticCurveTo(12 + ribbonSway, 16, 11 + ribbonSway, 32);
        ctx.lineTo(3 + ribbonSway * 0.6, 24);
        ctx.lineTo(-1, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Knot wrap over the rope
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.roundRect(-7, -7, 14, 14, 4);
        ctx.fill();
        ctx.stroke();

        // Cute golden smiling 5-point star above knot
        this.draw5PointStar(ctx, 0, -22, 17, 9, "#FFD93D", "#D97706");
        ctx.fillStyle = "#14213D";
        ctx.beginPath();
        ctx.arc(-4.5, -23.5, 1.8, 0, Math.PI * 2);
        ctx.arc(4.5, -23.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#14213D";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, -21, 4.2, 0.2, Math.PI - 0.2);
        ctx.stroke();

        ctx.restore();
    }

    /**
     * Draw Hand Grips over the rope so their hands visibly grasp and hold the rope tightly
     */
    drawHandGrips(ctx, w, h, fieldY, patluH, ropeY, pixelOffset, shakeOffset) {
        if (!this.patluImg.complete || !this.motuImg.complete) return;

        const isVictory = this.isVictory;
        if (isVictory) return; // In victory celebration, hands wave freely

        const centerX = w * 0.5;
        const centerMarkerX = centerX + pixelOffset + shakeOffset;
        const spacing = Math.min(76, Math.max(50, w * 0.076));
        const feetY = fieldY + 20;

        // Patlu Hand Grips (Blue Team - Left, facing Right)
        const patluW = patluH * (this.patluImg.naturalWidth / this.patluImg.naturalHeight);
        const leadPatluX = centerMarkerX - Math.max(85, w * 0.11) - patluW;
        const isBlueStraining = this.blueStraining > 0;
        const patluLean = isBlueStraining ? -0.24 : -0.10;

        for (let i = 0; i < 3; i++) {
            const charMidX = leadPatluX - (i * spacing) + patluW / 2;
            const breathe = Math.sin(this.animTime * 3 + i * 0.8) * 2.5;
            const baseY = feetY + breathe + (isBlueStraining ? -4 : 0);

            // Grip position on rope (facing right: hands reach forward to right)
            const gripOffsets = [-patluW * 0.04, patluW * 0.12];
            for (const offX of gripOffsets) {
                const rad = patluLean;
                const relY = -patluH * 0.38;
                const hX = charMidX + offX * Math.cos(rad) - relY * Math.sin(rad);
                const hY = baseY + offX * Math.sin(rad) + relY * Math.cos(rad);

                ctx.save();
                ctx.fillStyle = "#fed7aa";
                ctx.strokeStyle = "#c2410c";
                ctx.lineWidth = 1.6;

                // Rounded finger knuckle gripping top of rope
                ctx.beginPath();
                ctx.ellipse(hX, ropeY - 1, 6, 7.5, rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Crease detail
                ctx.strokeStyle = "rgba(194, 65, 12, 0.6)";
                ctx.beginPath();
                ctx.arc(hX, ropeY - 2, 2.5, 0, Math.PI);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Motu Hand Grips (Red Team - Right, facing Left)
        const motuH = patluH * 0.84;
        const motuW = motuH * (this.motuImg.naturalWidth / this.motuImg.naturalHeight);
        const leadMotuX = centerMarkerX + Math.max(85, w * 0.11);
        const isRedStraining = this.redStraining > 0;
        const motuLean = isRedStraining ? 0.24 : 0.10;

        for (let i = 0; i < 3; i++) {
            const charMidX = leadMotuX + (i * spacing) + motuW / 2;
            const breathe = Math.sin(this.animTime * 3 + i * 0.8 + 1) * 2.5;
            const baseY = feetY + breathe + (isRedStraining ? -4 : 0);

            // Grip position on rope (facing left: hands reach forward to left)
            const gripOffsets = [-motuW * 0.12, motuW * 0.04];
            for (const offX of gripOffsets) {
                const rad = motuLean;
                const relY = -motuH * 0.37;
                const hX = charMidX + offX * Math.cos(rad) - relY * Math.sin(rad);
                const hY = baseY + offX * Math.sin(rad) + relY * Math.cos(rad);

                ctx.save();
                ctx.fillStyle = "#fed7aa";
                ctx.strokeStyle = "#9a3412";
                ctx.lineWidth = 1.6;

                // Rounded finger knuckle gripping top of rope
                ctx.beginPath();
                ctx.ellipse(hX, ropeY - 1, 6.5, 8, rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Crease detail
                ctx.strokeStyle = "rgba(154, 52, 18, 0.6)";
                ctx.beginPath();
                ctx.arc(hX, ropeY - 2, 2.8, 0, Math.PI);
                ctx.stroke();
                ctx.restore();
            }
        }
    }

    draw5PointStar(ctx, cx, cy, outerRadius, innerRadius, fillColor, strokeColor) {
        let rot = (Math.PI / 2) * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / 5;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < 5; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    updateAndDrawParticles(ctx) {
        // Dust
        for (let i = this.dustParticles.length - 1; i >= 0; i--) {
            const p = this.dustParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.dustParticles.splice(i, 1);
                continue;
            }

            ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Sparkles
        for (let i = this.sparkleParticles.length - 1; i >= 0; i--) {
            const s = this.sparkleParticles[i];
            s.x += s.vx;
            s.y += s.vy;
            s.alpha -= s.decay;

            if (s.alpha <= 0) {
                this.sparkleParticles.splice(i, 1);
                continue;
            }

            ctx.fillStyle = s.color;
            ctx.globalAlpha = s.alpha;
            this.draw5PointStar(ctx, s.x, s.y, s.size, s.size * 0.45, s.color, "#ffffff");
            ctx.globalAlpha = 1.0;
        }

        // Confetti
        for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
            const c = this.confettiParticles[i];
            c.x += c.vx;
            c.y += c.vy;
            c.vy += c.gravity;
            c.rot += c.rotSpeed;
            c.life -= 0.005;

            if (c.y > this.height + 20 || c.life <= 0) {
                this.confettiParticles.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate((c.rot * Math.PI) / 180);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
            ctx.restore();
        }
    }
}

window.TugCanvas = TugCanvas;
