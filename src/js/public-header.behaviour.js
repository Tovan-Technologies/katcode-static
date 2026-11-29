
"use strict";

(() => {
  const HIDDEN_CLASS = "kc-header-hidden";
  const THRESHOLD = 8;

  function init() {
    const header = document.querySelector(".kc-public-shell");

    if (!header) {
      console.warn("KATCODE: Public header not found.");
      return;
    }

    let lastScrollY = window.scrollY;
    let lastTouchY = null;
    let distance = 0;
    let direction = 0;

    function menuIsOpen() {
      return !!header.querySelector(
        '.kc-menu[aria-expanded="true"]'
      );
    }

    function showHeader() {
      header.classList.remove(HIDDEN_CLASS);
    }

    function hideHeader() {
      if (menuIsOpen()) return;

      header.classList.add(HIDDEN_CLASS);
    }

    function handleMovement(delta) {
      if (!Number.isFinite(delta) || delta === 0) return;

      const nextDirection = Math.sign(delta);

      // Reset accumulated movement when direction changes.
      if (nextDirection !== direction) {
        direction = nextDirection;
        distance = 0;
      }

      distance += Math.abs(delta);

      // Ignore tiny accidental movements.
      if (distance < THRESHOLD) return;

      distance = 0;

      if (direction > 0) {
        // DOWN: hide the header.
        hideHeader();
      } else {
        // UP: reveal the header.
        showHeader();
      }
    }

    // 1. Native scrolling
    window.addEventListener(
      "scroll",
      () => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY;

        lastScrollY = currentY;

        if (delta !== 0) {
          handleMovement(delta);
        }

        // Returning to the absolute top reveals the header.
        if (currentY <= 0 && delta < 0) {
          showHeader();
        }
      },
      { passive: true }
    );

    // 2. Wheel / trackpad gestures
    // Capture works even when cinematic pages intercept
    // scrolling or the document cannot move further.
    document.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
          return;
        }

        const multiplier =
          event.deltaMode === 1 ? 16 :
          event.deltaMode === 2 ? window.innerHeight :
          1;

        handleMovement(event.deltaY * multiplier);
      },
      { passive: true, capture: true }
    );

    // 3. Mobile swipe gestures
    document.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) return;

        lastTouchY = event.touches[0].clientY;
      },
      { passive: true, capture: true }
    );

    document.addEventListener(
      "touchmove",
      (event) => {
        if (
          lastTouchY === null ||
          event.touches.length !== 1
        ) {
          return;
        }

        const currentY = event.touches[0].clientY;

        // Finger moving UP = scrolling DOWN.
        const delta = lastTouchY - currentY;

        lastTouchY = currentY;

        handleMovement(delta);
      },
      { passive: true, capture: true }
    );

    document.addEventListener(
      "touchend",
      () => {
        lastTouchY = null;
      },
      { passive: true }
    );

    // 4. Keyboard navigation
    document.addEventListener("keydown", (event) => {
      if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.target.closest(
          "input, textarea, select, [contenteditable]"
        )
      ) {
        return;
      }

      if (
        ["ArrowUp", "PageUp", "Home"].includes(event.key) ||
        (event.key === " " && event.shiftKey)
      ) {
        showHeader();
      }

      if (
        ["ArrowDown", "PageDown", "End"].includes(event.key) ||
        (event.key === " " && !event.shiftKey)
      ) {
        hideHeader();
      }
    });

    // Initially visible.
    showHeader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }
})();

