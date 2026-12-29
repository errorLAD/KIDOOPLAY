/**
 * KiddoPlay – Shared Accessible Hamburger Menu, Collapsible Mobile Footer & Landing Filters
 * Zero dependencies, lightweight Vanilla JS.
 */
(function () {
  "use strict";

  function initHamburgerNav() {
    document.querySelectorAll("[data-kp-nav-toggle]").forEach((btn) => {
      const targetId = btn.getAttribute("aria-controls");
      const nav = targetId ? document.getElementById(targetId) : null;
      if (!nav) return;

      const setOpen = (open) => {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        nav.classList.toggle("is-open", open);
      };

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        setOpen(!isOpen);
      });

      // Close menu when a link is chosen on mobile
      nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 960) setOpen(false);
        });
      });

      // Close on Escape
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          btn.focus();
        }
      });

      // Close when tapping outside header
      document.addEventListener("click", (e) => {
        if (
          btn.getAttribute("aria-expanded") === "true" &&
          !nav.contains(e.target) &&
          !btn.contains(e.target)
        ) {
          setOpen(false);
        }
      });

      // Reset cleanly when resizing back to desktop
      window.addEventListener("resize", () => {
        if (window.innerWidth > 960) setOpen(false);
      });
    });
  }

  function initFooterAccordions() {
    const cols = document.querySelectorAll(".kp-footer-col[data-kp-footer-col]");
    if (!cols.length) return;

    cols.forEach((col) => {
      const btn = col.querySelector(".kp-footer-toggle");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const isOpen = col.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        const icon = btn.querySelector(".kp-footer-caret");
        if (icon) icon.textContent = isOpen ? "−" : "+";
      });
    });
  }

  function initGameSearchAndFilters() {
    const searchInput = document.getElementById("kpGameSearch");
    const chips = document.querySelectorAll("[data-kp-cat]");
    const cards = document.querySelectorAll("#more-games .lc-mode-card[data-game-cat]");
    const twCard = document.getElementById("card_table_world");
    const emptyMsg = document.getElementById("kpNoGamesMsg");
    if (!searchInput && !chips.length) return;

    let activeCat = "all";
    const apply = () => {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visibleCount = 0;

      const matches = (el, catAttr) => {
        const cats = (catAttr || "").split(/\s+/);
        const catOk = activeCat === "all" || cats.includes(activeCat);
        const textOk = !q || el.textContent.toLowerCase().includes(q);
        return catOk && textOk;
      };

      if (twCard) {
        const showTw = matches(twCard, "maths ages");
        twCard.hidden = !showTw;
        if (showTw) visibleCount += 1;
      }

      cards.forEach((card) => {
        const show = matches(card, card.getAttribute("data-game-cat"));
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
    };

    if (searchInput) {
      searchInput.addEventListener("input", apply);
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeCat = chip.getAttribute("data-kp-cat") || "all";
        chips.forEach((c) => {
          const isActive = c === chip;
          c.classList.toggle("is-active", isActive);
          c.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        apply();
      });
    });
  }

  function boot() {
    initHamburgerNav();
    initFooterAccordions();
    initGameSearchAndFilters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
