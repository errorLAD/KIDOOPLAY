/**
 * Magic Coloring Studio – JavaScript Engine & UI Controller
 * Interactive kids painting and coloring application with:
 * - Tap-to-fill Paint Bucket on vector SVG regions (leak-proof)
 * - Freehand Paintbrush, Crayon, Glitter & Rainbow brushes
 * - Outline-preserving Eraser
 * - Multi-level Undo & Redo
 * - Learning / Guided coloring hints
 * - High-resolution PNG download and Personal Gallery
 */

class MagicColoringStudio {
  constructor(options = {}) {
    this.drawings = options.drawings || [];
    this.categories = options.categories || [];
    this.palettes = options.palettes || {};
    this.tools = options.tools || [];
    this.currentDrawingId = options.initialDrawingId || "baby_elephant";
    this.currentCategory = options.initialCategory || "animals";

    // Tools & State
    this.activeTool = "bucket"; // 'bucket', 'brush', 'marker', 'glitter', 'rainbow', 'eraser'
    this.activeColor = "#ef4444"; // Default Ruby Red
    this.brushSize = 12; // 4, 12, 24, 40
    this.zoomLevel = 1.0;
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.rainbowHue = 0;
    this.learningMode = true;

    // History for Undo / Redo
    this.historyStack = [];
    this.redoStack = [];
    this.maxHistory = 25;

    // Sound Engine
    this.soundEnabled = true;
    this.audioCtx = null;

    // Canvas references
    this.paintCanvas = null;
    this.paintCtx = null;
    this.svgBase = null;
    this.svgOutline = null;

    this._initAudio();
  }

  init() {
    this.paintCanvas = document.getElementById("csPaintCanvas");
    if (this.paintCanvas) {
      this.paintCtx = this.paintCanvas.getContext("2d", { willReadFrequently: true });
      this._resizeCanvas();
      window.addEventListener("resize", () => this._resizeCanvas());
    }

    this.svgBase = document.getElementById("csSvgBase");
    this.svgOutline = document.getElementById("csSvgOutline");

    this._bindToolEvents();
    this._bindPaletteEvents();
    this._bindCanvasEvents();
    this._bindNavEvents();
    this._bindModalEvents();

    this.loadDrawing(this.currentDrawingId);
    this.renderCategoryThumbnails();
    this.updatePaletteHighlight();
    this.updateToolHighlight();
  }

  // ── Web Audio Synthesizer ───────────────────────────────────────────
  _initAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    } catch (e) {}
  }

  playSound(type) {
    if (!this.soundEnabled || !this.audioCtx) return;
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    const t = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    if (type === "pop" || type === "fill") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(780, t + 0.12);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === "brush") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
      osc.start(t);
      osc.stop(t + 0.08);
    } else if (type === "glitter") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.linearRampToValueAtTime(1320, t + 0.18);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    } else if (type === "fanfare") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        o.type = "triangle";
        o.frequency.value = freq;
        o.connect(g);
        g.connect(this.audioCtx.destination);
        const start = t + idx * 0.12;
        g.gain.setValueAtTime(0.25, start);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        o.start(start);
        o.stop(start + 0.35);
      });
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.06);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  // ── Canvas Setup & Resizing ─────────────────────────────────────────
  _resizeCanvas() {
    if (!this.paintCanvas) return;
    const rect = this.paintCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Save existing paint contents before resizing
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = this.paintCanvas.width;
    tempCanvas.height = this.paintCanvas.height;
    const tempCtx = tempCanvas.getContext("2d");
    if (this.paintCanvas.width > 0 && this.paintCanvas.height > 0) {
      tempCtx.drawImage(this.paintCanvas, 0, 0);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.paintCanvas.width = Math.round(rect.width * dpr);
    this.paintCanvas.height = Math.round(rect.height * dpr);
    this.paintCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Restore previous drawing scaled
    if (tempCanvas.width > 0 && tempCanvas.height > 0) {
      this.paintCtx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
    }
  }

  // ── Load & Render Drawing ───────────────────────────────────────────
  loadDrawing(drawingId) {
    const drawing = this.drawings.find((d) => d.id === drawingId) || this.drawings[0];
    if (!drawing) return;

    this.currentDrawingId = drawing.id;
    this.historyStack = [];
    this.redoStack = [];

    // Clear paint canvas
    this.clearPaintCanvas();

    // Setup Base SVG (for region fills)
    if (this.svgBase) {
      this.svgBase.setAttribute("viewBox", drawing.svg_viewbox);
      this.svgBase.innerHTML = drawing.svg_content;
      this._bindSvgRegionClicks();
    }

    // Setup Outline SVG (crisp line art on top)
    if (this.svgOutline) {
      this.svgOutline.setAttribute("viewBox", drawing.svg_viewbox);
      this.svgOutline.innerHTML = drawing.svg_content;
      // Strip fills from outline layer so it's transparent line-art
      this.svgOutline.querySelectorAll(".color-region").forEach((el) => {
        el.setAttribute("fill", "transparent");
      });
    }

    // Update Guide Banner
    const guideText = document.getElementById("csGuideText");
    if (guideText) {
      guideText.textContent = drawing.learning_prompt || "Have fun coloring this cute drawing!";
    }

    const titleEl = document.getElementById("csCurrentTitle");
    if (titleEl) {
      titleEl.textContent = `${drawing.emoji} ${drawing.title}`;
    }

    this.highlightSuggestedColors(drawing);
    this.updateZoomTransform();
    this.showToast(`Loaded ${drawing.title}! 🎨`);
  }

  _bindSvgRegionClicks() {
    if (!this.svgBase) return;
    const regions = this.svgBase.querySelectorAll(".color-region");

    regions.forEach((region) => {
      region.addEventListener("click", (e) => {
        if (this.activeTool === "bucket") {
          e.stopPropagation();
          const oldColor = region.getAttribute("fill") || "#ffffff";
          const newColor = this.activeColor;

          if (oldColor !== newColor) {
            this.pushHistory({
              type: "fill",
              targetId: region.id,
              oldColor: oldColor,
              newColor: newColor,
            });

            region.setAttribute("fill", newColor);
            this.playSound("fill");
          }
        }
      });
    });
  }

  // ── Binding Toolbars & Palette ──────────────────────────────────────
  _bindToolEvents() {
    document.querySelectorAll(".cs-tool-btn[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tool = btn.dataset.tool;
        this.selectTool(tool);
      });
    });

    // Undo & Redo buttons
    const undoBtn = document.getElementById("csUndoBtn");
    if (undoBtn) undoBtn.addEventListener("click", () => this.undo());

    const redoBtn = document.getElementById("csRedoBtn");
    if (redoBtn) redoBtn.addEventListener("click", () => this.redo());

    // Clear Canvas button
    const clearBtn = document.getElementById("csClearBtn");
    if (clearBtn) clearBtn.addEventListener("click", () => this.clearAll());

    // Brush Size Dots
    document.querySelectorAll(".cs-size-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        document.querySelectorAll(".cs-size-dot").forEach((d) => d.classList.remove("active"));
        dot.classList.add("active");
        this.brushSize = parseInt(dot.dataset.size, 10) || 12;
        this.playSound("click");
      });
    });
  }

  _bindPaletteEvents() {
    document.querySelectorAll(".cs-color-swatch[data-color]").forEach((swatch) => {
      swatch.addEventListener("click", () => {
        const color = swatch.dataset.color;
        this.selectColor(color);
      });
    });

    const picker = document.getElementById("csCustomColorPicker");
    if (picker) {
      picker.addEventListener("input", (e) => {
        this.selectColor(e.target.value);
      });
    }
  }

  selectTool(tool) {
    this.activeTool = tool;
    this.updateToolHighlight();
    this.playSound("click");

    if (tool === "bucket") {
      this.showToast("Paint Bucket: Tap any region to fill! 🪣");
    } else if (tool === "brush") {
      this.showToast("Paintbrush: Draw freely! 🖌️");
    } else if (tool === "glitter") {
      this.showToast("Glitter Brush: Sparkle magical glitter! ✨");
    } else if (tool === "rainbow") {
      this.showToast("Rainbow Brush: Paint with all rainbow colors! 🌈");
    } else if (tool === "eraser") {
      this.showToast("Eraser: Cleans up paint without erasing outlines! 🧹");
    }
  }

  updateToolHighlight() {
    document.querySelectorAll(".cs-tool-btn[data-tool]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tool === this.activeTool);
    });

    // Adjust canvas pointer events:
    if (this.paintCanvas) {
      if (this.activeTool === "bucket") {
        this.paintCanvas.style.pointerEvents = "none";
      } else {
        this.paintCanvas.style.pointerEvents = "auto";
      }
    }
  }

  selectColor(color) {
    this.activeColor = color;
    this.updatePaletteHighlight();
    this.playSound("click");
  }

  updatePaletteHighlight() {
    document.querySelectorAll(".cs-color-swatch[data-color]").forEach((swatch) => {
      swatch.classList.toggle("active", swatch.dataset.color.toLowerCase() === this.activeColor.toLowerCase());
    });
  }

  highlightSuggestedColors(drawing) {
    document.querySelectorAll(".cs-color-swatch").forEach((s) => s.classList.remove("suggested"));
    if (!this.learningMode || !drawing || !drawing.suggested_colors) return;

    drawing.suggested_colors.forEach((sc) => {
      const match = document.querySelector(`.cs-color-swatch[data-color="${sc.color}"]`);
      if (match) {
        match.classList.add("suggested");
      }
    });
  }

  // ── Canvas Freehand Painting Engine ─────────────────────────────────
  _bindCanvasEvents() {
    if (!this.paintCanvas) return;

    const startDraw = (e) => {
      if (this.activeTool === "bucket") return;
      this.isDrawing = true;

      // Save canvas state before stroke starts
      this._beforeStrokeData = this.paintCtx.getImageData(0, 0, this.paintCanvas.width, this.paintCanvas.height);

      const pos = this._getCanvasPoint(e);
      this.lastX = pos.x;
      this.lastY = pos.y;

      this._drawDot(pos.x, pos.y);
      this.playSound(this.activeTool === "glitter" ? "glitter" : "brush");
    };

    const moveDraw = (e) => {
      if (!this.isDrawing || this.activeTool === "bucket") return;
      const pos = this._getCanvasPoint(e);

      this._drawLine(this.lastX, this.lastY, pos.x, pos.y);
      this.lastX = pos.x;
      this.lastY = pos.y;
    };

    const stopDraw = () => {
      if (!this.isDrawing) return;
      this.isDrawing = false;

      // Push canvas state to undo stack
      if (this._beforeStrokeData) {
        this.pushHistory({
          type: "canvas_stroke",
          imageData: this._beforeStrokeData,
        });
        this._beforeStrokeData = null;
      }
    };

    // Pointer Events (Mouse, Touch, Stylus)
    this.paintCanvas.addEventListener("pointerdown", startDraw);
    window.addEventListener("pointermove", moveDraw);
    window.addEventListener("pointerup", stopDraw);
    window.addEventListener("pointercancel", stopDraw);
  }

  _getCanvasPoint(e) {
    const rect = this.paintCanvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  _drawDot(x, y) {
    const ctx = this.paintCtx;
    ctx.save();

    if (this.activeTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, this.brushSize * 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.activeTool === "rainbow") {
      this.rainbowHue = (this.rainbowHue + 15) % 360;
      ctx.fillStyle = `hsl(${this.rainbowHue}, 100%, 50%)`;
      ctx.beginPath();
      ctx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.activeTool === "glitter") {
      this._drawGlitterSparkles(x, y);
    } else {
      ctx.fillStyle = this.activeColor;
      ctx.globalAlpha = this.activeTool === "marker" ? 0.75 : 1.0;
      ctx.beginPath();
      ctx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawLine(x1, y1, x2, y2) {
    const ctx = this.paintCtx;
    ctx.save();

    if (this.activeTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = this.brushSize * 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (this.activeTool === "rainbow") {
      this.rainbowHue = (this.rainbowHue + 8) % 360;
      ctx.strokeStyle = `hsl(${this.rainbowHue}, 100%, 50%)`;
      ctx.lineWidth = this.brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (this.activeTool === "glitter") {
      ctx.strokeStyle = this.activeColor;
      ctx.lineWidth = this.brushSize * 0.7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      this._drawGlitterSparkles(x2, y2);
    } else {
      ctx.strokeStyle = this.activeColor;
      ctx.globalAlpha = this.activeTool === "marker" ? 0.75 : 1.0;
      ctx.lineWidth = this.brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawGlitterSparkles(x, y) {
    const ctx = this.paintCtx;
    const count = 3 + Math.floor(Math.random() * 3);

    for (let i = 0; i < count; i++) {
      const offsetX = (Math.random() - 0.5) * (this.brushSize * 2.2);
      const offsetY = (Math.random() - 0.5) * (this.brushSize * 2.2);
      const radius = 1.5 + Math.random() * 3.5;

      ctx.fillStyle = Math.random() > 0.4 ? "#facc15" : "#ffffff";
      ctx.beginPath();
      ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── Undo & Redo System ──────────────────────────────────────────────
  pushHistory(action) {
    this.historyStack.push(action);
    if (this.historyStack.length > this.maxHistory) {
      this.historyStack.shift();
    }
    this.redoStack = []; // Clear redo branch
  }

  undo() {
    if (this.historyStack.length === 0) return;
    const action = this.historyStack.pop();

    if (action.type === "fill") {
      const el = document.getElementById(action.targetId);
      if (el) {
        this.redoStack.push({
          type: "fill",
          targetId: action.targetId,
          oldColor: action.newColor,
          newColor: action.oldColor,
        });
        el.setAttribute("fill", action.oldColor);
        this.playSound("pop");
      }
    } else if (action.type === "canvas_stroke") {
      // Current state becomes redo state
      const currentCanvasData = this.paintCtx.getImageData(0, 0, this.paintCanvas.width, this.paintCanvas.height);
      this.redoStack.push({
        type: "canvas_stroke",
        imageData: currentCanvasData,
      });

      // Restore past state
      this.paintCtx.putImageData(action.imageData, 0, 0);
      this.playSound("pop");
    }
  }

  redo() {
    if (this.redoStack.length === 0) return;
    const action = this.redoStack.pop();

    if (action.type === "fill") {
      const el = document.getElementById(action.targetId);
      if (el) {
        this.historyStack.push({
          type: "fill",
          targetId: action.targetId,
          oldColor: action.oldColor,
          newColor: action.newColor,
        });
        el.setAttribute("fill", action.oldColor);
        this.playSound("pop");
      }
    } else if (action.type === "canvas_stroke") {
      const currentCanvasData = this.paintCtx.getImageData(0, 0, this.paintCanvas.width, this.paintCanvas.height);
      this.historyStack.push({
        type: "canvas_stroke",
        imageData: currentCanvasData,
      });

      this.paintCtx.putImageData(action.imageData, 0, 0);
      this.playSound("pop");
    }
  }

  clearPaintCanvas() {
    if (!this.paintCanvas || !this.paintCtx) return;
    this.paintCtx.clearRect(0, 0, this.paintCanvas.width, this.paintCanvas.height);
  }

  clearAll() {
    if (confirm("Reset picture and start fresh? 🔄")) {
      this.clearPaintCanvas();
      if (this.svgBase) {
        this.svgBase.querySelectorAll(".color-region").forEach((el) => {
          el.setAttribute("fill", "#ffffff");
        });
      }
      this.historyStack = [];
      this.redoStack = [];
      this.playSound("pop");
      this.showToast("Canvas refreshed! 🎨");
    }
  }

  // ── Zoom & Pan Controls ─────────────────────────────────────────────
  setZoom(level) {
    this.zoomLevel = Math.max(0.6, Math.min(2.0, level));
    this.updateZoomTransform();
  }

  updateZoomTransform() {
    const wrapper = document.getElementById("csCanvasLayersWrapper");
    if (wrapper) {
      wrapper.style.transform = `scale(${this.zoomLevel})`;
    }
    const zoomText = document.getElementById("csZoomLabel");
    if (zoomText) {
      zoomText.textContent = `${Math.round(this.zoomLevel * 100)}%`;
    }
  }

  // ── Navigation & Modals ─────────────────────────────────────────────
  _bindNavEvents() {
    // Zoom buttons
    const zoomInBtn = document.getElementById("csZoomInBtn");
    if (zoomInBtn) zoomInBtn.addEventListener("click", () => this.setZoom(this.zoomLevel + 0.15));

    const zoomOutBtn = document.getElementById("csZoomOutBtn");
    if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => this.setZoom(this.zoomLevel - 0.15));

    const zoomResetBtn = document.getElementById("csZoomResetBtn");
    if (zoomResetBtn) zoomResetBtn.addEventListener("click", () => this.setZoom(1.0));

    // Guided Mode toggle
    const guideToggle = document.getElementById("csGuideToggleBtn");
    if (guideToggle) {
      guideToggle.addEventListener("click", () => {
        this.learningMode = !this.learningMode;
        guideToggle.classList.toggle("active", this.learningMode);
        guideToggle.textContent = this.learningMode ? "💡 Hints: ON" : "💡 Hints: OFF";
        const cur = this.drawings.find((d) => d.id === this.currentDrawingId);
        this.highlightSuggestedColors(cur);
      });
    }

    // Finish celebration button
    const finishBtn = document.getElementById("csFinishBtn");
    if (finishBtn) finishBtn.addEventListener("click", () => this.celebrateFinishedArtwork());

    // Download PNG
    const downloadBtn = document.getElementById("csDownloadBtn");
    if (downloadBtn) downloadBtn.addEventListener("click", () => this.downloadAsPng());

    // Gallery button
    const galleryBtn = document.getElementById("csGalleryBtn");
    if (galleryBtn) galleryBtn.addEventListener("click", () => this.openGalleryModal());

    // Picture selector button
    const picBtn = document.getElementById("csChoosePicBtn");
    if (picBtn) picBtn.addEventListener("click", () => this.openPictureModal());
  }

  _bindModalEvents() {
    // Close Picture Modal
    const closePicModal = document.getElementById("csClosePicModal");
    if (closePicModal) closePicModal.addEventListener("click", () => this.closePictureModal());

    // Close Gallery Modal
    const closeGalModal = document.getElementById("csCloseGalleryModal");
    if (closeGalModal) closeGalModal.addEventListener("click", () => this.closeGalleryModal());

    // Category Tabs in Picture Selector Modal
    document.querySelectorAll(".cs-cat-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cs-cat-tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.currentCategory = btn.dataset.category;
        this.renderCategoryThumbnails();
      });
    });
  }

  openPictureModal() {
    const modal = document.getElementById("csPictureModal");
    if (modal) modal.classList.add("active");
    this.renderCategoryThumbnails();
  }

  closePictureModal() {
    const modal = document.getElementById("csPictureModal");
    if (modal) modal.classList.remove("active");
  }

  renderCategoryThumbnails() {
    const container = document.getElementById("csDrawingGrid");
    if (!container) return;

    const filtered = this.currentCategory === "all"
      ? this.drawings
      : this.drawings.filter((d) => d.category === this.currentCategory);

    container.innerHTML = filtered
      .map((d) => {
        const isActive = d.id === this.currentDrawingId ? "active" : "";
        return `
        <div class="cs-drawing-card ${isActive}" onclick="coloringStudio.selectDrawingFromModal('${d.id}')">
          <div class="cs-thumb-preview">
            <svg viewBox="${d.svg_viewbox}">
              ${d.svg_content}
            </svg>
          </div>
          <h4 class="cs-drawing-card-title">${d.emoji} ${d.title}</h4>
          <span class="cs-drawing-card-cat">${d.category.toUpperCase()}</span>
        </div>
      `;
      })
      .join("");
  }

  selectDrawingFromModal(id) {
    this.closePictureModal();
    this.loadDrawing(id);
  }

  // ── PNG Download & Personal Gallery ─────────────────────────────────
  async generateCompositeCanvas() {
    const compCanvas = document.createElement("canvas");
    const width = 1200;
    const height = 900;
    compCanvas.width = width;
    compCanvas.height = height;
    const ctx = compCanvas.getContext("2d");

    // 1. Pure white paper background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // 2. Base SVG with region fills
    if (this.svgBase) {
      const svgData = new XMLSerializer().serializeToString(this.svgBase);
      const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise((resolve) => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.src = url;
      });
    }

    // 3. Freehand paint canvas
    if (this.paintCanvas) {
      ctx.drawImage(this.paintCanvas, 0, 0, width, height);
    }

    // 4. Black outlines on top
    if (this.svgOutline) {
      const outlineData = new XMLSerializer().serializeToString(this.svgOutline);
      const outlineBlob = new Blob([outlineData], { type: "image/svg+xml;charset=utf-8" });
      const outlineUrl = URL.createObjectURL(outlineBlob);
      const outlineImg = new Image();
      await new Promise((resolve) => {
        outlineImg.onload = () => {
          ctx.drawImage(outlineImg, 0, 0, width, height);
          URL.revokeObjectURL(outlineUrl);
          resolve();
        };
        outlineImg.src = outlineUrl;
      });
    }

    return compCanvas;
  }

  async downloadAsPng() {
    this.showToast("Preparing your artwork... 📥");
    const compCanvas = await this.generateCompositeCanvas();
    const dataUrl = compCanvas.toDataURL("image/png");

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `Magic_Coloring_${this.currentDrawingId}_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    this.showToast("Artwork downloaded successfully! 🎨🌟");
  }

  async celebrateFinishedArtwork() {
    this.playSound("fanfare");

    // Auto-save to gallery
    const compCanvas = await this.generateCompositeCanvas();
    const dataUrl = compCanvas.toDataURL("image/jpeg", 0.85);
    this.saveArtworkToGallery(dataUrl);

    // Trigger Celebration Modal
    const modal = document.getElementById("csCelebrateModal");
    if (modal) modal.classList.add("active");

    // Launch Confetti effect
    this._launchConfetti();
  }

  closeCelebrateModal() {
    const modal = document.getElementById("csCelebrateModal");
    if (modal) modal.classList.remove("active");
  }

  saveArtworkToGallery(dataUrl) {
    try {
      let gallery = JSON.parse(localStorage.getItem("cs_gallery") || "[]");
      const drawing = this.drawings.find((d) => d.id === this.currentDrawingId);
      gallery.unshift({
        id: Date.now(),
        drawingId: this.currentDrawingId,
        title: drawing ? drawing.title : "Masterpiece",
        emoji: drawing ? drawing.emoji : "🎨",
        date: new Date().toLocaleDateString(),
        dataUrl: dataUrl,
      });
      if (gallery.length > 20) gallery = gallery.slice(0, 20);
      localStorage.setItem("cs_gallery", JSON.stringify(gallery));
    } catch (e) {}
  }

  openGalleryModal() {
    const modal = document.getElementById("csGalleryModal");
    const list = document.getElementById("csGalleryList");
    if (!modal || !list) return;

    let gallery = [];
    try {
      gallery = JSON.parse(localStorage.getItem("cs_gallery") || "[]");
    } catch (e) {}

    if (gallery.length === 0) {
      list.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #94a3b8;">
          <div style="font-size: 3rem; margin-bottom: 8px;">🖼️</div>
          <h3 style="margin: 0; color: #475569;">No saved artworks yet!</h3>
          <p>Color a picture and click "I'm Finished!" to save it here.</p>
        </div>
      `;
    } else {
      list.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px;">
          ${gallery
            .map(
              (art) => `
            <div style="background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 16px; padding: 10px; display: flex; flex-direction: column; align-items: center;">
              <img src="${art.dataUrl}" style="width: 100%; border-radius: 12px; margin-bottom: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.06);"/>
              <div style="font-weight: 900; font-size: 0.95rem; color: #0f172a;">${art.emoji} ${art.title}</div>
              <div style="font-size: 0.72rem; color: #64748b;">${art.date}</div>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    modal.classList.add("active");
  }

  closeGalleryModal() {
    const modal = document.getElementById("csGalleryModal");
    if (modal) modal.classList.remove("active");
  }

  _launchConfetti() {
    const canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "999";
    document.body.appendChild(canvas);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");

    const particles = [];
    const colors = ["#ef4444", "#f97316", "#facc15", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.7) * 18,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 6 + Math.random() * 8,
        rot: Math.random() * 360,
      });
    }

    let frame = 0;
    const anim = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity
        p.rot += 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      frame++;
      if (frame < 90) {
        requestAnimationFrame(anim);
      } else {
        canvas.remove();
      }
    };
    anim();
  }

  showToast(message) {
    let toast = document.getElementById("csToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "csToast";
      toast.className = "cs-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 2400);
  }
}

let coloringStudio = null;
