// KATCODE public profile: what anyone sees at learn.katcode.co.za/u/<username>.
// Scores stay private: skills show a level, not a percentage.
const SKILLS = [
  ["Sequence", 0.9],
  ["Input and output", 0.75],
  ["Decisions", 0.55],
  ["Loops", 0.2],
  ["Methods", null],
];
// top and height of each symbol inside its 120 by 84 drawing, so the fill matches the shape
const BOX = [
  [16, 52],
  [16, 52],
  [6, 72],
  [16, 52],
  [16, 52],
];
const URL = "https://learn.katcode.co.za/u/thabo.m";
class Component extends DCLogic {
  constructor(props) {
    super(props);
    let theme = window.KATCODEPublicTheme.getTheme();
    let sys = theme === "dark";
    this.state = {
      theme: theme,
      sys: sys,
      owner: true,
      copied: false,
      toast: "",
      shown: false,
    };
    this.kcThemeUnsubscribe = window.KATCODEPublicTheme.subscribe((theme) =>
      this.setState({ theme, sys: theme === "dark" }),
    );
    this.t = setTimeout(() => this.setState({ shown: true }), 200);
  }
  componentWillUnmount() {
    this.kcThemeUnsubscribe?.();
    clearTimeout(this.t);
    clearTimeout(this.tT);
    clearTimeout(this.cT);
  }
  flash(msg) {
    clearTimeout(this.tT);
    this.setState({ toast: msg });
    this.tT = setTimeout(() => this.setState({ toast: "" }), 2400);
  }
  copy() {
    try {
      navigator.clipboard.writeText(URL);
    } catch (e) {}
    this.setState({ copied: true });
    this.flash("Profile link copied");
    clearTimeout(this.cT);
    this.cT = setTimeout(() => this.setState({ copied: false }), 2400);
  }
  renderVals() {
    const s = this.state,
      v = {};
    const dark = s.theme === "dark" || (s.theme === "system" && s.sys);
    v.themeNow = dark ? "dark" : "light";
    v.isDark = dark;
    v.isLight = !dark;
    v.themeTip = dark ? "Switch to light" : "Switch to dark";
    v.ownerBar = s.owner;
    v.hideOwner = () => this.setState({ owner: false });
    v.points = "1 980";
    v.badgeLine = "3 earned so far";
    SKILLS.forEach(([name, m], i) => {
      const lvl =
        m === null
          ? "Not started"
          : m >= 0.85
            ? "Strong"
            : m >= 0.5
              ? "Developing"
              : "Started";
      v["sk" + i + "_st"] =
        m === null ? "locked" : m >= 0.85 ? "strong" : "open";
      const [top, h] = BOX[i];
      v["sk" + i + "_ty"] =
        (s.shown && m !== null ? top + (1 - m) * h : 84).toFixed(1) + "px";
      v["sk" + i + "_t"] = lvl;
      v["sk" + i + "_sr"] = name + ": " + lvl;
    });
    const d = Math.ceil((new Date(2026, 10, 29, 9) - Date.now()) / 864e5);
    v.hkIn0 =
      d > 1
        ? "In " + d + " days"
        : d === 1
          ? "Tomorrow"
          : d === 0
            ? "Today"
            : "Finished";
    v.copyText = s.copied ? "Link copied" : "Copy link";
    v.copyLink = () => this.copy();
    // the phone's share sheet when there is one, otherwise copy the link
    v.share = () => {
      try {
        if (navigator.share) {
          navigator
            .share({ title: "Thabo Mokoena on KATCODE", url: URL })
            .catch(() => {});
          return;
        }
      } catch (e) {}
      this.copy();
    };
    v.toastOn = s.toast ? "true" : "false";
    v.toastText = s.toast;
    return v;
  }
}
