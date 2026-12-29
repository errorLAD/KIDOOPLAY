/**
 * KiddoPlay – Automatic Landscape & Fullscreen Manager
 * Handles fullscreen requests, Screen Orientation API locking, child-friendly
 * Rotate Device overlay, orientation-change pause/resume, and clean exit/unlock.
 * Zero external dependencies. Safe on Android, iPhone, Android tablets, iPads, foldables.
 */
(function () {
  "use strict";

  const OVERLAY_ID = "kpRotateOverlay";

  function getOrientationApi() {
    return window.screen && window.screen.orientation ? window.screen.orientation : null;
  }

  function isFullscreen() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }

  function isTouchCapable() {
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    const anyCoarse = window.matchMedia && window.matchMedia("(any-pointer: coarse)").matches;
    const touchPoints = typeof navigator.maxTouchPoints === "number" ? navigator.maxTouchPoints : 0;
    const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|PlayBook/i.test(navigator.userAgent || "");
    return Boolean(coarse || (anyCoarse && touchPoints > 0) || uaMobile);
  }

  function isDesktopWindow() {
    if (isTouchCapable()) return false;
    return true;
  }

  function isMobileOrTablet() {
    if (!isTouchCapable()) return false;
    const shortSide = Math.min(window.innerWidth || 0, window.innerHeight || 0);
    const longSide = Math.max(window.innerWidth || 0, window.innerHeight || 0);
    // Covers phones, foldables (folded & unfolded), small tablets, iPads (incl. 12.9" iPad Pro)
    return shortSide <= 1080 && longSide <= 1440;
  }

  function isPortrait() {
    const w = window.innerWidth || document.documentElement.clientWidth || 0;
    const h = window.innerHeight || document.documentElement.clientHeight || 0;
    if (w && h) {
      // Strictly compare actual viewport dimensions so foldables & split-screen behave accurately
      return h > w;
    }
    if (window.matchMedia) {
      return window.matchMedia("(orientation: portrait)").matches;
    }
    const orient = getOrientationApi();
    if (orient && typeof orient.type === "string") {
      return orient.type.startsWith("portrait");
    }
    return false;
  }

  function getDeviceProfile() {
    if (!isMobileOrTablet()) return "desktop";
    const w = window.innerWidth || 0;
    const h = window.innerHeight || 0;
    const shortSide = Math.min(w, h);
    const longSide = Math.max(w, h);
    // Phones & compact foldables typically have shortSide < 560px in landscape
    if (shortSide < 560 || longSide < 820) return "mobile";
    return "tablet";
  }

  async function requestFullscreen(targetEl) {
    const el = targetEl || document.documentElement;
    if (!el || isFullscreen()) return true;
    const fn =
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen;
    if (typeof fn !== "function") return false;
    try {
      const res = fn.call(el, { navigationUI: "hide" });
      if (res && typeof res.then === "function") await res;
      return true;
    } catch (_) {
      try {
        const res2 = fn.call(el);
        if (res2 && typeof res2.then === "function") await res2;
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  async function exitFullscreen() {
    if (!isFullscreen()) return true;
    const fn =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;
    if (typeof fn !== "function") return false;
    try {
      const res = fn.call(document);
      if (res && typeof res.then === "function") await res;
      return true;
    } catch (_) {
      return false;
    }
  }

  async function lockLandscape() {
    const orient = getOrientationApi();
    if (!orient || typeof orient.lock !== "function") return false;
    try {
      await orient.lock("landscape");
      return true;
    } catch (_) {
      // Fallback for devices that only accept landscape-primary
      try {
        await orient.lock("landscape-primary");
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  function unlockOrientation() {
    const orient = getOrientationApi();
    if (orient && typeof orient.unlock === "function") {
      try {
        orient.unlock();
      } catch (_) {}
    }
  }

  function triggerResizeEvents() {
    // Allow layout to settle after rotation/fullscreen before canvases recalculate dimensions
    window.dispatchEvent(new Event("resize"));
    setTimeout(() => window.dispatchEvent(new Event("resize")), 180);
    setTimeout(() => window.dispatchEvent(new Event("resize")), 420);
  }

  const controller = {
    initialized: false,
    active: false,
    requireLandscape: true,
    pausedByOrientation: false,
    exitUrl: "/#more-games",
    gameTitle: "KiddoPlay Game",
    onPause: null,
    onResume: null,
    onOrientationChange: null,
    overlayEl: null,
    _resizeTimer: null,
    _navigating: false,

    init(options = {}) {
      this.gameTitle = options.gameTitle || document.title.split("–")[0].trim() || "KiddoPlay Game";
      this.exitUrl = options.exitUrl || "/#more-games";
      this.requireLandscape = options.requireLandscape !== false;
      this.onPause = typeof options.onPause === "function" ? options.onPause : null;
      this.onResume = typeof options.onResume === "function" ? options.onResume : null;
      this.onOrientationChange = typeof options.onOrientationChange === "function" ? options.onOrientationChange : null;

      document.documentElement.classList.add("kp-landscape-game");
      document.body.classList.add("kp-landscape-game");

      this._buildOverlay();
      this._bindEvents();
      this.initialized = true;

      if (options.autoStart !== false) {
        this.active = true;
      }
      this.syncState();
      return this;
    },

    _buildOverlay() {
      let existing = document.getElementById(OVERLAY_ID);
      if (existing) {
        this.overlayEl = existing;
        return;
      }

      const overlay = document.createElement("div");
      overlay.id = OVERLAY_ID;
      overlay.className = "kp-rotate-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-labelledby", "kpRotateTitle");
      overlay.setAttribute("aria-describedby", "kpRotateSub");
      overlay.hidden = true;

      overlay.innerHTML = `
        <div class="kp-rotate-backdrop-stars" aria-hidden="true">
          <span class="kp-rstar s1">★</span>
          <span class="kp-rstar s2">✦</span>
          <span class="kp-rstar s3">★</span>
          <span class="kp-rstar s4">●</span>
          <span class="kp-rstar s5">✦</span>
        </div>
        <div class="kp-rotate-card">
          <div class="kp-rotate-badge">
            <img src="/static/images/kiddoplay-favicon.svg?v=20261228_1" alt="" width="20" height="20">
            <span>KiddoPlay</span>
          </div>

          <div class="kp-rotate-stage" aria-hidden="true">
            <svg class="kp-rotate-arrow-arc" viewBox="0 0 180 180" fill="none">
              <path d="M142 90 A52 52 0 0 0 90 38" stroke="#fbc42f" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 8"/>
              <path d="M132 78 L143 92 L154 78" stroke="#fbc42f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M38 90 A52 52 0 0 0 90 142" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8" opacity="0.8"/>
            </svg>
            <div class="kp-rotate-device">
              <div class="kp-device-notch"></div>
              <div class="kp-device-screen">
                <span class="kp-device-face">😊</span>
                <span class="kp-device-game-dots">
                  <i></i><i></i><i></i>
                </span>
              </div>
              <div class="kp-device-home"></div>
            </div>
          </div>

          <h2 id="kpRotateTitle" class="kp-rotate-title">Rotate your device for the best gaming experience!</h2>
          <p id="kpRotateSub" class="kp-rotate-sub">Turn your device sideways to start playing.</p>

          <div class="kp-rotate-actions">
            <button type="button" class="kp-rotate-btn-primary" id="kpRotateLockBtn">
              <span aria-hidden="true">📱</span>
              <span>Play Fullscreen</span>
            </button>
            <button type="button" class="kp-rotate-btn-secondary" id="kpRotateBackBtn">
              <span aria-hidden="true">←</span>
              <span>Back to Games</span>
            </button>
          </div>
          <p class="kp-rotate-hint" id="kpRotateHint">Your game is paused safely — it resumes right where you left off!</p>
        </div>
      `;

      document.body.appendChild(overlay);
      this.overlayEl = overlay;

      const lockBtn = overlay.querySelector("#kpRotateLockBtn");
      const backBtn = overlay.querySelector("#kpRotateBackBtn");
      const hintEl = overlay.querySelector("#kpRotateHint");

      if (lockBtn) {
        lockBtn.addEventListener("click", async () => {
          await this.enterLandscapeMode();
          if (isPortrait() && hintEl) {
            hintEl.textContent = "Auto-rotate may be locked or unsupported — just turn your device sideways!";
          }
        });
      }

      if (backBtn) {
        backBtn.addEventListener("click", () => {
          this.exit(this.exitUrl);
        });
      }
    },

    _bindEvents() {
      const handleChange = () => {
        clearTimeout(this._resizeTimer);
        this._resizeTimer = setTimeout(() => {
          this.syncState();
        }, 90);
      };

      window.addEventListener("resize", handleChange, { passive: true });
      window.addEventListener("orientationchange", handleChange, { passive: true });

      const orient = getOrientationApi();
      if (orient && typeof orient.addEventListener === "function") {
        orient.addEventListener("change", handleChange);
      } else if (window.matchMedia) {
        const mq = window.matchMedia("(orientation: portrait)");
        if (mq.addEventListener) mq.addEventListener("change", handleChange);
        else if (mq.addListener) mq.addListener(handleChange);
      }

      const onFsChange = () => {
        document.body.classList.toggle("kp-ls-fullscreen", isFullscreen());
        triggerResizeEvents();
      };
      document.addEventListener("fullscreenchange", onFsChange);
      document.addEventListener("webkitfullscreenchange", onFsChange);

      // Cleanly unlock orientation if navigating away
      window.addEventListener("pagehide", () => {
        unlockOrientation();
      });

      // Bind any declarative exit links/buttons
      document.addEventListener("click", (e) => {
        const exitEl = e.target && e.target.closest ? e.target.closest("[data-kp-exit]") : null;
        if (!exitEl) return;
        const href = exitEl.getAttribute("href");
        if (href) {
          e.preventDefault();
          this.exit(href);
        } else {
          this.releaseMode();
        }
      });
    },

    async enterLandscapeMode(targetEl) {
      this.active = true;
      await requestFullscreen(targetEl);
      const locked = await lockLandscape();
      document.body.classList.toggle("kp-ls-fullscreen", isFullscreen());
      this.syncState();
      triggerResizeEvents();
      return locked;
    },

    startSession(options = {}) {
      this.active = true;
      const shouldRequestFs = options.fullscreen !== false && isMobileOrTablet();
      if (shouldRequestFs) {
        // Call synchronously inside user gesture callstack so browsers allow fullscreen
        this.enterLandscapeMode(options.targetEl);
      } else {
        this.syncState();
      }
    },

    endSession(options = {}) {
      this.active = false;
      this.pausedByOrientation = false;
      this._hideOverlay();
      document.body.classList.remove("kp-ls-active", "kp-ls-portrait-blocked");
      if (options.exitFullscreen !== false) {
        this.releaseMode();
      }
    },

    async releaseMode() {
      unlockOrientation();
      await exitFullscreen();
      document.body.classList.remove("kp-ls-fullscreen");
    },

    async exit(targetHref) {
      if (this._navigating) return;
      this._navigating = true;
      this.active = false;
      this._hideOverlay();
      document.body.classList.remove("kp-ls-active", "kp-ls-portrait-blocked");
      try {
        unlockOrientation();
        await exitFullscreen();
      } catch (_) {}
      if (targetHref) {
        window.location.href = targetHref;
      } else {
        this._navigating = false;
      }
    },

    toggleFullscreen() {
      if (isFullscreen()) {
        this.releaseMode();
      } else {
        this.enterLandscapeMode();
      }
    },

    _showOverlay() {
      if (!this.overlayEl) return;
      this.overlayEl.hidden = false;
      this.overlayEl.classList.add("is-visible");
      document.body.classList.add("kp-ls-portrait-blocked");
    },

    _hideOverlay() {
      if (!this.overlayEl) return;
      this.overlayEl.classList.remove("is-visible");
      this.overlayEl.hidden = true;
      document.body.classList.remove("kp-ls-portrait-blocked");
    },

    syncState() {
      const mobileOrTablet = isMobileOrTablet();
      const portrait = isPortrait();
      const profile = getDeviceProfile(); // desktop | mobile | tablet

      document.body.classList.toggle("kp-ls-active", this.active && mobileOrTablet);
      document.body.classList.toggle("kp-ls-mobile", profile === "mobile");
      document.body.classList.toggle("kp-ls-tablet", profile === "tablet");
      document.body.classList.toggle("kp-ls-desktop", profile === "desktop");
      document.body.classList.toggle("kp-ls-fullscreen", isFullscreen());

      const shouldBlock = this.active && this.requireLandscape && mobileOrTablet && portrait;

      if (shouldBlock) {
        if (!this.pausedByOrientation) {
          this.pausedByOrientation = true;
          this._showOverlay();
          if (this.onPause) {
            try { this.onPause("orientation"); } catch (_) {}
          }
        } else {
          this._showOverlay();
        }
      } else {
        this._hideOverlay();
        if (this.pausedByOrientation) {
          this.pausedByOrientation = false;
          triggerResizeEvents();
          if (this.onResume) {
            try { this.onResume("orientation"); } catch (_) {}
          }
        } else if (this.active && mobileOrTablet && !portrait) {
          triggerResizeEvents();
        }
      }

      if (this.onOrientationChange) {
        try {
          this.onOrientationChange({
            profile,
            portrait,
            blocked: shouldBlock,
            fullscreen: isFullscreen(),
          });
        } catch (_) {}
      }
    },

    isBlocked() {
      return this.pausedByOrientation;
    },

    isMobileOrTablet,
    isPortrait,
    isFullscreen,
    getDeviceProfile,
    requestFullscreen,
    exitFullscreen,
    lockLandscape,
    unlockOrientation,
  };

  window.KiddoLandscape = controller;
})();
