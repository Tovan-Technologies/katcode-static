
window.KATCODELoader = {
  show() {
    const el = document.querySelector(".kc-loader");
    if (!el) return;

    el.classList.remove("kc-done");
    el.setAttribute("aria-hidden", "false");
  },

  hide() {
    const el = document.querySelector(".kc-loader");
    if (!el) return;

    el.classList.add("kc-done");
    el.setAttribute("aria-hidden", "true");
  }
};
