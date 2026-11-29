/*KATCODE_JS:_includes/fragments/js/themeVals-b0c98b09b4.js*/
/*KATCODE_JS:_includes/fragments/js/faqVals-316c8039de.js*/

// chapters follow the recording; clicking one jumps to it
/*KATCODE_JS:_includes/fragments/js/videoVals-9715b05888.js*/
// Public Hackathons page: the hackathon window's clock, the "get notified" email boxes, the mini hackathon video.
const START_LEFT = 5 * 3600 + 42 * 60 + 15,
  LENGTH = 8 * 3600;
const pad = (n) => String(n).padStart(2, "0");
const okEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((s || "").trim());

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { left: START_LEFT, notify: "closed", vidOn: true };
  }
  componentDidMount() {
    this.startClock();
  }
  componentWillUnmount() {
    this.kcThemeUnsubscribe?.();
    clearInterval(this.iv);
  }
  startClock() {
    if (this.iv) return;
    try {
      this.iv = setInterval(
        () =>
          this.setState({
            left: this.state.left > 0 ? this.state.left - 1 : START_LEFT,
          }),
        1000,
      );
    } catch (e) {}
  }
  sendNotify(id) {
    let val = "";
    try {
      val = (document.getElementById(id) || {}).value || "";
    } catch (e) {}
    this.setState({ notify: okEmail(val) ? "done" : "err" });
  }
  renderVals() {
    const s = this.state,
      v = {};
    themeVals(this, v);
    faqVals(this, v, "faq", 4);
    this.startClock();
    const L = s.left;
    v.clock =
      pad(Math.floor(L / 3600)) +
      ":" +
      pad(Math.floor(L / 60) % 60) +
      ":" +
      pad(L % 60);
    v.clockW = (100 * (1 - L / LENGTH)).toFixed(1) + "%";
    v.clockLabel =
      "Time left: " +
      Math.floor(L / 3600) +
      " hours " +
      (Math.floor(L / 60) % 60) +
      " minutes";

    // one email list for both boxes on the page
    v.nClosed = s.notify === "closed";
    v.nForm = s.notify === "open" || s.notify === "err";
    v.nDone = s.notify === "done";
    v.nErr = s.notify === "err";
    v.openNotify = () => {
      this.setState({ notify: "open" });
      try {
        setTimeout(() => {
          const el = document.getElementById("kc-hn1");
          if (el) el.focus();
        }, 40);
      } catch (e) {}
    };
    v.send1 = () => this.sendNotify("kc-hn1");
    v.send2 = () => this.sendNotify("kc-hn2");
    v.nForm2 = s.notify !== "done";

    v.toMini = () => {
      try {
        const el = document.getElementById("hk-mini");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
    };
    v.vidLabel = s.vidOn ? "Pause video" : "Play video";
    v.vidOn = s.vidOn;
    v.vidOff = !s.vidOn;
    v.toggleVid = () => {
      try {
        const el = document.getElementById("hk-vid");
        if (el) {
          if (s.vidOn) el.pause();
          else el.play();
        }
      } catch (e) {}
      this.setState({ vidOn: !s.vidOn });
    };
    return v;
  }
}
