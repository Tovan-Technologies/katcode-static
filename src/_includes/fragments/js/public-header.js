/* Shared KATCODE public header — one controller on all five public pages.
   Event delegation survives DCLogic re-renders; scroll visibility does not
   depend on whether the mobile button/panel is available. */
(() => {
  if (window.__KATCODE_PUBLIC_MENU_BOUND__) return;
  window.__KATCODE_PUBLIC_MENU_BOUND__ = true;

  const SHELL = "[data-kc-public-shell]";
  const BUTTON = "[data-kc-menu]";
  const PANEL = "#kc-mobile-navigation";
  const mobile = window.matchMedia("(max-width: 1000px)");
  const getShell = () => document.querySelector(SHELL);
  const getMenu = () => {
    const shell = getShell();
    if (!shell) return null;
    const button = shell.querySelector(BUTTON);
    const panel = shell.querySelector(PANEL);
    return button && panel ? { shell, button, panel } : null;
  };

  const setOpen = (value, restoreFocus = false) => {
    const parts = getMenu();
    if (!parts) return;
    const { shell, button, panel } = parts;
    const wasOpen = shell.classList.contains("kc-menu-open");
    const open = Boolean(value && mobile.matches);
    if (open) shell.classList.remove("kc-header-hidden");
    shell.classList.toggle("kc-menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.setAttribute("aria-hidden", String(!open));
    if (wasOpen && !open && restoreFocus) button.focus();
  };

  // Capture phase handles clicks even if the header is replaced after mount.
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest(BUTTON);
      if (button && button.closest(SHELL)) {
        event.preventDefault();
        event.stopPropagation();
        const shell = getShell();
        setOpen(!shell?.classList.contains("kc-menu-open"));
        return;
      }
      const menu = getMenu();
      if (!menu || !menu.shell.classList.contains("kc-menu-open")) return;
      if (target.closest(PANEL + " a") || !menu.shell.contains(target))
        setOpen(false);
    },
    true,
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        getShell()?.classList.contains("kc-menu-open")
      ) {
        event.preventDefault();
        setOpen(false, true);
      }
    },
    true,
  );

  const onBreakpoint = () => {
    if (!mobile.matches) setOpen(false);
  };
  if (mobile.addEventListener) mobile.addEventListener("change", onBreakpoint);
  else mobile.addListener(onBreakpoint);

  // This MUST operate on the shell alone. The previous version required
  // a working hamburger/panel to change header visibility, so a menu DOM
  // issue made the header appear permanently sticky on every page.
  const MIN_DELTA = 4;
  const showForDirection = (delta) => {
    if (!Number.isFinite(delta) || Math.abs(delta) < MIN_DELTA) return;
    const shell = getShell();
    if (!shell) return;
    if (shell.classList.contains("kc-menu-open")) setOpen(false);
    shell.classList.toggle("kc-header-hidden", delta > 0);
  };

  let lastY = Math.max(0, window.scrollY || 0);
  window.addEventListener(
    "scroll",
    () => {
      const nextY = Math.max(0, window.scrollY || 0);
      const delta = nextY - lastY;
      lastY = nextY;
      if (nextY <= 2) {
        getShell()?.classList.remove("kc-header-hidden");
      } else {
        showForDirection(delta);
      }
    },
    { passive: true, capture: true },
  );

  // Landing's cinematic phases intercept wheel/touch without native scroll.
  window.addEventListener("wheel", (event) => showForDirection(event.deltaY), {
    passive: true,
    capture: true,
  });
  let touchY = null;
  window.addEventListener(
    "touchstart",
    (event) => {
      touchY = event.touches[0]?.clientY ?? null;
    },
    { passive: true, capture: true },
  );
  window.addEventListener(
    "touchmove",
    (event) => {
      const y = event.touches[0]?.clientY;
      if (y === undefined || touchY === null) return;
      showForDirection(touchY - y);
      touchY = y;
    },
    { passive: true, capture: true },
  );
  window.addEventListener(
    "touchend",
    () => {
      touchY = null;
    },
    { passive: true },
  );
})();
