const themeVals = (self, v) => {
  if (self.state.theme === undefined) {
    self.state.theme = window.KATCODEPublicTheme.getTheme();
    if (!self.kcThemeUnsubscribe) {
      self.kcThemeUnsubscribe = window.KATCODEPublicTheme.subscribe((theme) =>
        self.setState({ theme }),
      );
    }
  }
  const dark = self.state.theme === "dark";
  v.themeNow = dark ? "dark" : "light";
  v.isDark = dark;
  v.isLight = !dark;
  v.themeTip = dark ? "Switch to light" : "Switch to dark";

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
