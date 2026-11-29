/* One system-only theme controller for every public page. */
(() => {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const listeners = new Set();
  const getTheme = () => (query.matches ? "dark" : "light");
  const apply = () => {
    const theme = getTheme();
    document.documentElement.setAttribute("data-theme", theme);
    for (const notify of [...listeners]) notify(theme);
  };
  window.KATCODEPublicTheme = {
    getTheme,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
  apply();
  if (query.addEventListener) query.addEventListener("change", apply);
  else query.addListener(apply);
})();
