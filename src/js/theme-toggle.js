(function () {
  "use strict";

  const KEY = "katcode-theme";
  const valid = ["system", "light", "dark"];

  const system = matchMedia("(prefers-color-scheme: dark)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const listeners = new Set();

  let mode = "system";

  try {
    const saved = localStorage.getItem(KEY);
    if (valid.includes(saved)) mode = saved;
  } catch (_) {}

  function resolved() {
    return mode === "system"
      ? (system.matches ? "dark" : "light")
      : mode;
  }

  function publish() {
    document.documentElement.dataset.katcodeMode = mode;
    document.documentElement.dataset.katcodeTheme = resolved();

    document.querySelectorAll("[data-katcode-mode]")
      .forEach(button => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.katcodeMode === mode)
        );
      });

    listeners.forEach(callback => callback(resolved()));
  }

  function closeMenus() {
    document.querySelectorAll(".kc-theme-menu")
      .forEach(menu => menu.hidden = true);

    document.querySelectorAll("[data-katcode-theme-trigger]")
      .forEach(button =>
        button.setAttribute("aria-expanded", "false")
      );
  }

  function signal(button) {
    const rect = button.getBoundingClientRect();
    const point = document.createElement("div");

    point.className = "kc-theme-signal";
    point.style.left = (rect.left + rect.width / 2) + "px";
    point.style.top = (rect.top + rect.height / 2) + "px";

    point.innerHTML = "<i></i><i></i><i></i><i></i>";

    document.body.appendChild(point);

    setTimeout(() => point.remove(), 400);
  }

  function setMode(next, trigger) {
    if (!valid.includes(next)) return;

    closeMenus();

    if (next === mode) return;

    const previous = resolved();

    const nextResolved = next === "system"
      ? (system.matches ? "dark" : "light")
      : next;

    const apply = () => {
      mode = next;

      try {
        localStorage.setItem(KEY, mode);
      } catch (_) {}

      publish();
    };

    if (
      previous === nextResolved ||
      reduced.matches ||
      !document.startViewTransition ||
      !trigger
    ) {
      apply();
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );

    signal(trigger);

    const transition = document.startViewTransition(apply);

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" + radius + "px at " + x + "px " + y + "px)"
          ]
        },
        {
          duration: 560,
          easing: "cubic-bezier(.2,.8,.2,1)",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    }).catch(() => {});
  }

  document.addEventListener("click", event => {
    const choice = event.target.closest("[data-katcode-mode]");

    if (choice) {
      const control = choice.closest("[data-katcode-theme-control]");
      const trigger = control.querySelector(
        "[data-katcode-theme-trigger]"
      );

      setMode(choice.dataset.katcodeMode, trigger);
      return;
    }

    const trigger = event.target.closest(
      "[data-katcode-theme-trigger]"
    );

    if (trigger) {
      const menu = trigger.parentElement.querySelector(
        ".kc-theme-menu"
      );

      const opening = menu.hidden;
      closeMenus();
      menu.hidden = !opening;

      trigger.setAttribute(
        "aria-expanded",
        String(opening)
      );

      return;
    }

    closeMenus();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenus();
  });

  system.addEventListener?.("change", () => {
    if (mode === "system") publish();
  });

  publish();

  window.KATCODETheme = {
    getMode: () => mode,
    resolved,
    setMode,
    subscribe(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    }
  };
})();
