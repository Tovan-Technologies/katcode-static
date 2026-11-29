const themeVals = (self, v) => {
  if (self.state.theme === undefined) {
    let t = "light";
    try {
      t = localStorage.getItem("katcode-theme") || "light";
    } catch (e) {}
    let sys = false;
    try {
      sys = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) {}
    self.state.theme = t === "system" ? (sys ? "dark" : "light") : t;
  }
  const dark = self.state.theme === "dark";
  v.themeNow = dark ? "dark" : "light";
  v.isDark = dark;
  v.isLight = !dark;
  v.themeTip = dark ? "Switch to light" : "Switch to dark";
  v.flipTheme = () => {
    const t = dark ? "light" : "dark";
    try {
      localStorage.setItem("katcode-theme", t);
    } catch (e) {}
    self.setState({ theme: t });
  };
  v.menuOpen = !!self.state.menu;
  v.menuOpenS = self.state.menu ? "true" : "false";
  v.toggleMenu = () => self.setState({ menu: !self.state.menu });
  // the footer's email box, as on the landing page
  const ns = self.state.news || "open";
  v.newsOpen = ns !== "done";
  v.newsDone = ns === "done";
  v.newsErr = ns === "err";
  v.newsGo = () => {
    let val = "";
    try {
      val = (document.getElementById("kc-news") || {}).value || "";
    } catch (e) {}
    self.setState({
      news: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "done" : "err",
    });
  };
};
