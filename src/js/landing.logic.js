class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      lang: 0,
      step: -1,
      x: "0%",
      ry: "0deg",
      o: 1,
      tr: "none",
      navShown: false,
      mx: 0,
      my: 0,
      shotN: 0,
      from: null,
      to: null,
      wheel: 0,
      phase: "hero",
      menu: false,
      loopIn: false,
      loop2: false,
      seen: {},
      openFaq: 0,
      clock: 20538,
      fast: false,
      vidPaused: false,
      loaded: true,
      crPrev: false,
      crNext: true,
    };
    this.lastY = 0;
    this.raf = 0;
    this.next = null;
    this.pauseUntil = 0;
  }
  componentDidMount() {
    let reduce = false;
    try {
      reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {}
    this.reduce = reduce;
    this.lock = 0;
    const SEQ = ["hero", "statement", "learn", "build", "compete"];
    const atTop = () => (window.scrollY || 0) <= 2;
    const LAST = SEQ[SEQ.length - 1];
    this.lastStep = 0;
    this.acc = 0;
    this.accDir = 0;
    this.lastWheelT = 0;
    // fast scrolling: steps closer than 0.7s switch to quick transitions
    const markFast = () => {
      const now = Date.now();
      const fast = now - this.lastStep < 700;
      this.lastStep = now;
      clearTimeout(this.fastT);
      this.fastT = setTimeout(() => this.setState({ fast: false }), 800);
      return fast;
    };
    this.jump = (ph) => {
      try {
        window.scrollTo(0, 0);
      } catch (e) {}
      const fast = markFast();
      this.setState({ phase: ph, menu: false, fast: fast });
    };
    this.toSection = (id) => {
      this.setState({ phase: LAST, menu: false });
      const el = document.getElementById(id);
      if (el) {
        try {
          el.scrollIntoView({ behavior: this.reduce ? "auto" : "smooth" });
        } catch (e) {
          el.scrollIntoView();
        }
      }
    };
    this.step = (dir) => {
      const i = SEQ.indexOf(this.state.phase);
      const j = Math.max(0, Math.min(SEQ.length - 1, i + dir));
      if (j === i) return false;
      const fast = markFast();
      this.setState({ phase: SEQ[j], fast: fast });
      return true;
    };
    this.setNav = (show) => {
      if (show !== this.state.navShown) this.setState({ navShown: show });
    };
    this.intent = (dir, e) => {
      if (e && e.cancelable) e.preventDefault();
      if (Date.now() - this.lastStep >= 380) this.step(dir);
    };
    // wheel and trackpad: a new gesture moves one screen at once; a long or fast scroll keeps going,
    // one screen for every ~480px of scrolling, no faster than one every 0.38s (so a gentle flick's tail is absorbed)
    // leaving the fade screens: a controlled glide to the courses (and back up to the top), never a free fling
    this.coursesTop = () => {
      const el = document.getElementById("kc-catalog");
      return el
        ? Math.round(el.getBoundingClientRect().top + (window.scrollY || 0))
        : 0;
    };
    this.glide = (to) => {
      const from = window.scrollY || 0,
        d = to - from;
      this.absorbing = true;
      const dur = this.reduce ? 0 : Math.min(950, 600 + Math.abs(d) * 0.25);
      this.glideUntil = Date.now() + dur + 250;
      if (this.glideRaf) cancelAnimationFrame(this.glideRaf);
      if (!dur || Math.abs(d) < 2) {
        window.scrollTo(0, to);
        return;
      }
      const t0 = Date.now();
      const ease = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const tick = () => {
        const p = Math.min(1, (Date.now() - t0) / dur);
        window.scrollTo(0, Math.round(from + d * ease(p)));
        if (p < 1) this.glideRaf = requestAnimationFrame(tick);
        else this.glideRaf = 0;
      };
      tick();
    };
    this.onWheel = (e) => {
      if (!this.state.loaded) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      // swallow the rest of the gesture that started a glide, until the wheel has rested for 0.2s
      if (this.absorbing) {
        const n = Date.now(),
          gp = n - this.lastWheelT;
        if (n < this.glideUntil || gp < 200) {
          if (e.cancelable) e.preventDefault();
          this.lastWheelT = n;
          return;
        }
        this.absorbing = false;
      }
      const dy =
        e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1);
      if (Math.abs(dy) < 1) return;
      const now = Date.now();
      const dir = dy > 0 ? 1 : -1;
      const gap = now - this.lastWheelT;
      this.lastWheelT = now;
      let fresh = false;
      if (gap > 200 || dir !== this.accDir) {
        this.acc = 0;
        this.accDir = dir;
        fresh = true;
        this.fromBelow = !atTop();
      }
      // the page itself is scrolling: below the beats, past the last beat, or the tail of a scroll that came up from below
      if (!atTop() || this.fromBelow) {
        // from the top of the courses (or anywhere above them), scrolling up glides back to the fade screens
        if (
          !atTop() &&
          dir < 0 &&
          fresh &&
          (window.scrollY || 0) <= this.coursesTop() + 4
        ) {
          if (e.cancelable) e.preventDefault();
          this.setNav(false);
          this.glide(0);
          return;
        }
        this.setNav(atTop() ? false : dir > 0);
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (dir > 0 && this.state.phase === LAST) {
        // past the last fade screen: glide to the courses, but only once Compete has had a moment on screen
        if (fresh || now - this.lastStep >= 650) this.glide(this.coursesTop());
        return;
      }
      this.acc += Math.abs(dy);
      const since = now - this.lastStep;
      if ((fresh && since >= 200) || (this.acc >= 420 && since >= 280)) {
        this.acc = 0;
        this.step(dir);
      }
    };
    // touch: one screen per swipe, and the next swipe can follow straight away
    this.onTouchStart = (e) => {
      this.touchY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
      this.touchUsed = false;
      this.touchDecided = false;
      const y = window.scrollY || 0;
      this.touchMode = atTop()
        ? "beats"
        : y <= this.coursesTop() + 4
          ? "edge"
          : "native";
    };
    this.onTouchMove = (e) => {
      if (Date.now() < (this.glideUntil || 0)) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (
        this.touchMode === "native" ||
        this.touchY == null ||
        !e.touches ||
        !e.touches[0]
      )
        return;
      const dy = this.touchY - e.touches[0].clientY;
      if (!this.touchDecided) {
        if (Math.abs(dy) < 3) return;
        this.touchDecided = true;
        if (this.touchMode === "edge") {
          if (dy < 0) {
            if (e.cancelable) e.preventDefault();
            this.touchUsed = true;
            this.glide(0);
          } else this.touchMode = "native";
          return;
        }
        if (dy > 0 && this.state.phase === LAST) {
          if (e.cancelable) e.preventDefault();
          this.touchUsed = true;
          this.glide(this.coursesTop());
          return;
        }
      }
      if (this.touchMode === "edge") {
        if (this.touchUsed && e.cancelable) e.preventDefault();
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (this.touchUsed) return;
      if (Math.abs(dy) > 28 && Date.now() - this.lastStep >= 300) {
        this.touchUsed = true;
        this.step(dy > 0 ? 1 : -1);
      }
    };
    this.onScroll = () => {
      const y = window.scrollY || 0;
      if (y <= 60) this.setNav(false);
      else if (y !== this.lastY) this.setNav(y > this.lastY);
      this.lastY = y;
    };
    this.onKey = (e) => {
      const t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA") return;
      const k = e.key;
      if (Date.now() < (this.glideUntil || 0)) {
        if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " "].indexOf(k) >= 0)
          e.preventDefault();
        return;
      }
      if (!atTop()) {
        if (
          (k === "ArrowUp" || k === "PageUp") &&
          (window.scrollY || 0) <= this.coursesTop() + 4
        ) {
          e.preventDefault();
          this.glide(0);
        }
        return;
      }
      if (
        this.state.phase === LAST &&
        (k === "ArrowDown" ||
          k === "PageDown" ||
          (k === " " && t !== "BUTTON" && t !== "A"))
      ) {
        e.preventDefault();
        this.glide(this.coursesTop());
        return;
      }
      if (this.state.phase === LAST && k === "End") return;
      if (
        k === "ArrowDown" ||
        k === "PageDown" ||
        (k === " " && t !== "BUTTON" && t !== "A")
      ) {
        e.preventDefault();
        if (Date.now() - this.lastStep >= 240) this.step(1);
      } else if (k === "ArrowUp" || k === "PageUp") {
        e.preventDefault();
        if (Date.now() - this.lastStep >= 240) this.step(-1);
      } else if (k === "Home") {
        e.preventDefault();
        this.jump("hero");
      }
    };
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("touchstart", this.onTouchStart, { passive: true });
    window.addEventListener("touchmove", this.onTouchMove, { passive: false });
    window.addEventListener("scroll", this.onScroll, { passive: true });
    this.checkLoop = () => {
      if (this.state.loopIn) return;
      const el = document.getElementById("kc-loop");
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.8) {
        this.setState({ loopIn: true });
        if (!reduce)
          this.loopT = setTimeout(() => this.setState({ loop2: true }), 2100);
      }
    };
    this.checkSeen = () => {
      const ids = [
        "kc-catalog",
        "kc-projects",
        "kc-hackmini",
        "kc-faq",
        "kc-cta",
      ];
      let changed = false;
      const seen = Object.assign({}, this.state.seen);
      ids.forEach((id) => {
        if (seen[id]) return;
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.85) {
          seen[id] = true;
          changed = true;
        }
      });
      if (changed) this.setState({ seen: seen });
    };
    window.addEventListener("scroll", this.checkSeen, { passive: true });
    setTimeout(this.checkSeen, 80);
    window.addEventListener("scroll", this.checkLoop, { passive: true });
    setTimeout(this.checkLoop, 60);
    this.crUpdate = () => {
      const el = document.getElementById("kc-crow");
      if (!el) return;
      const p = el.scrollLeft > 4,
        n = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      if (p !== this.state.crPrev || n !== this.state.crNext)
        this.setState({ crPrev: p, crNext: n });
    };
    this.crT = setTimeout(() => {
      const el = document.getElementById("kc-crow");
      if (el) {
        el.addEventListener("scroll", this.crUpdate, { passive: true });
        this.crUpdate();
      }
    }, 300);
    window.addEventListener("resize", this.crUpdate);
    this.toggleVid = () => {
      const el = document.getElementById("kc-hvid");
      if (!el) return;
      if (el.paused) {
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
        this.setState({ vidPaused: false });
      } else {
        el.pause();
        this.setState({ vidPaused: true });
      }
    };
    this.vidT = setTimeout(() => {
      const el = document.getElementById("kc-hvid");
      if (!el) return;
      el.muted = true;
      if (reduce) {
        el.pause();
        this.setState({ vidPaused: true });
      } else {
        const p = el.play();
        if (p && p.catch) p.catch(() => this.setState({ vidPaused: true }));
      }
    }, 200);
    this.clockT = setInterval(() => {
      if (this.state.phase === "compete" && this.state.clock > 0)
        this.setState({ clock: this.state.clock - 1 });
    }, 1000);
    // Page loader intentionally excluded; start cinematic language cycle directly.
    this.startT = setTimeout(
      () => {
        this.timer = setInterval(() => this.tick(), reduce ? 2600 : 1200);
      },
      reduce ? 0 : 3600,
    );
  }
  componentWillUnmount() {
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("scroll", this.checkLoop);
    window.removeEventListener("scroll", this.checkSeen);
    window.removeEventListener("keydown", this.onKey);
    clearTimeout(this.loopT);
    clearInterval(this.clockT);
    clearTimeout(this.crT);
    window.removeEventListener("resize", this.crUpdate);
    if (this.glideRaf) cancelAnimationFrame(this.glideRaf);
    clearTimeout(this.vidT);
    clearTimeout(this.fastT);
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("touchstart", this.onTouchStart);
    window.removeEventListener("touchmove", this.onTouchMove);
    clearTimeout(this.startT);
    clearInterval(this.timer);
    clearTimeout(this.t1);
    clearTimeout(this.t2);
    if (this.raf) cancelAnimationFrame(this.raf);
  }
  goStep(s) {
    const order = ["start", "process", "decision", "end"];
    const prev =
      this.state.step >= 0 ? order[this.state.step] : this.lastKind || null;
    const to = order[s];
    const shot = !this.reduce && prev && prev !== to;
    this.lastKind = to;
    this.setState({
      step: s,
      from: shot ? prev : this.state.from,
      to: shot ? to : this.state.to,
      shotN: shot ? this.state.shotN + 1 : this.state.shotN,
    });
  }
  tick() {
    if (Date.now() < this.pauseUntil) return;
    const s = this.state.step + 1;
    if (s > 3) {
      this.lastKind = "end";
      this.setState({ step: -1 });
      this.swipeTo((this.state.lang + 1) % 5);
    } else this.goStep(s);
  }
  swipeTo(i) {
    if (this.reduce) {
      this.setState({ lang: i, wheel: this.state.wheel + 1 });
      return;
    }
    clearTimeout(this.t1);
    clearTimeout(this.t2);
    this.setState({
      wheel: this.state.wheel + 1,
      x: "-108%",
      ry: "24deg",
      o: 0.35,
      tr: "transform 0.45s cubic-bezier(0.6,0,0.35,1), opacity 0.45s",
    });
    this.t1 = setTimeout(() => {
      this.setState({ lang: i, x: "108%", ry: "-24deg", o: 0.35, tr: "none" });
      this.t2 = setTimeout(
        () =>
          this.setState({
            x: "0%",
            ry: "0deg",
            o: 1,
            tr: "transform 0.6s cubic-bezier(0.2,0.8,0.2,1), opacity 0.45s",
          }),
        40,
      );
    }, 460);
  }
  renderVals() {
    const order = ["start", "process", "decision", "end"];
    const COL = {
      start: "#1E9E62",
      process: "#2F55D4",
      decision: "#E6A01A",
      end: "#D23B32",
    };
    const LANGS = [
      ["Java", "StudentResult.java"],
      ["Python", "student_result.py"],
      ["JavaScript", "studentResult.js"],
      ["C#", "StudentResult.cs"],
      ["C++", "student_result.cpp"],
    ];
    const DEPTH = [30, 10, 22, 26, 14, 30, 6, 8];
    const BC = {
      process: [711.8, 146.8],
      decision: [398.0, 743.2],
      end: [978.4, 105.4],
      start: [303.6, 159.0],
    };
    const PULSE = {
      process: "M55 62 V108",
      decision: "M55 152 V194",
      end: "M55 270 V370",
      start: "M55 4 V6",
    };
    const act = this.state.step >= 0 ? order[this.state.step] : null;
    const go = (k) => () => {
      this.pauseUntil = Date.now() + 5200;
      this.goStep(order.indexOf(k));
    };
    const mx = this.state.mx,
      my = this.state.my;
    const v = {
      file: LANGS[this.state.lang][1],
      x: this.state.x,
      ry: this.state.ry,
      o: String(this.state.o),
      tr: this.state.tr,
      navY: this.state.navShown ? "0" : "-110%",
      lx: (-mx * 8).toFixed(1),
      ly: (-my * 8).toFixed(1),
      move: (e) => {
        if (this.reduce) return;
        try {
          const r = e.currentTarget.getBoundingClientRect();
          this.next = {
            mx: (e.clientX - r.left) / r.width - 0.5,
            my: (e.clientY - r.top) / r.height - 0.5,
          };
          if (!this.raf)
            this.raf = requestAnimationFrame(() => {
              this.raf = 0;
              if (this.next) this.setState(this.next);
            });
        } catch (err) {}
      },
      leave: () => this.setState({ mx: 0, my: 0 }),
    };
    LANGS.forEach((l, i) => {
      v["lang" + i] = i === this.state.lang;
      v["wo" + i] = this.state.wheel % LANGS.length === i ? "1" : "0";
    });
    v.wa = this.state.wheel * 72;
    v.menuShow = this.state.menu;
    v.menuOpen = this.state.menu ? "true" : "false";
    v.toggleMenu = () => this.setState({ menu: !this.state.menu });
    // hero beat 2: same section, no page movement
    const ph = this.state.phase;
    v.fastCl = this.state.fast ? "kc-fast" : "";
    const off = ph !== "hero";
    v.heroO = off ? "0" : "1";
    v.heroS = off ? "0.96" : "1";
    v.heroB = off ? "8" : "0";
    v.heroV = off ? "hidden" : "visible";
    v.heroVD = off ? "0.7s" : "0s";
    v.heroXL = off ? "-90px" : "0px";
    v.heroXR = off ? "90px" : "0px";
    ["learn", "build", "compete", "path", "faq", "end"].forEach((b) => {
      v["cl_" + b] = ph === b ? "kc-play" : "";
      v["ah_" + b] = ph === b ? "false" : "true";
    });
    const secs = this.state.clock || 0;
    const hh = Math.floor(secs / 3600),
      mm = Math.floor((secs % 3600) / 60),
      ss = secs % 60;
    v.clock =
      String(hh).padStart(2, "0") +
      ":" +
      String(mm).padStart(2, "0") +
      ":" +
      String(ss).padStart(2, "0");
    v.clockW = ((secs / (6 * 3600)) * 100).toFixed(2) + "%";
    const on = ph === "statement";
    v.stO = on ? "1" : "0";
    v.stPE = on ? "auto" : "none";
    v.stD = on ? "0.35s" : "0s";
    v.stHidden = on ? "false" : "true";
    const DIR = {
      start: [-1, -1],
      process: [1, -1],
      decision: [-1, 1],
      end: [1, 1],
    };
    ["start", "process", "decision", "end"].forEach((k, i) => {
      v["so_" + k] = on ? "1" : "0";
      v["sx_" + k] = on ? "0" : String(DIR[k][0] * 160);
      v["sy_" + k] = on ? "0" : String(DIR[k][1] * 110);
      v["ss_" + k] = on ? "1" : "0.7";
      v["sd_" + k] = on ? (0.35 + i * 0.08).toFixed(2) + "s" : "0s";
    });
    [1, 2, 3, 4].forEach((n) => {
      v["l" + n + "o"] = on ? "1" : "0";
      v["l" + n + "y"] = on ? "0" : "28";
      v["d" + n] = on ? (0.45 + n * 0.22).toFixed(2) + "s" : "0s";
    });
    // shot: blurred shape (from) -> blurred shape (to); keyframe name alternates so it replays every step
    const n = this.state.shotN,
      f = this.state.from,
      t = this.state.to;
    const odd = n % 2 === 1;
    v.shotAn = n === 0 ? "none" : odd ? "kcShotA" : "kcShotB";
    v.burstAn = n === 0 ? "none" : odd ? "kcBurstA" : "kcBurstB";
    if (f && t) {
      const a = BC[f],
        b = BC[t];
      const mxp = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18,
        myp = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18;
      v.shotD1 =
        "M" +
        a[0] +
        " " +
        a[1] +
        " Q " +
        mxp.toFixed(1) +
        " " +
        myp.toFixed(1) +
        " " +
        b[0] +
        " " +
        b[1];
      v.sx1_1 = a[0];
      v.sy1_1 = a[1];
      v.sx2_1 = b[0];
      v.sy2_1 = b[1];
      v.pd1 = PULSE[t];
      v.shotA = COL[f];
      v.shotC = COL[t];
    } else {
      v.shotD1 = "M0 0";
      v.sx1_1 = 0;
      v.sy1_1 = 0;
      v.sx2_1 = 1;
      v.sy2_1 = 1;
      v.pd1 = "M0 0";
      v.shotA = "#FFFFFF";
      v.shotC = "#FFFFFF";
    }
    DEPTH.forEach((d, i) => {
      v["sx" + i] = (-mx * d).toFixed(1);
      v["sy" + i] = (-my * d).toFixed(1);
    });
    order.forEach((k) => {
      const on = act === k;
      v["s_" + k] = on ? "scale(1.16) translateY(-12px) rotate(-4deg)" : "none";
      v["f_" + k] = "none";
      v["sh_" + k] = on ? "0.72" : "1";
      v["nf_" + k] = on ? COL[k] + "26" : "var(--kc-hero-node-fill)";
      v["ns_" + k] = on ? COL[k] : "var(--kc-hero-node-ink)";
      v["nw_" + k] = on ? "2.2" : "1.5";
      v["np_" + k] = on ? "true" : "false";
      v["mk_" + k] = on ? COL[k] : "transparent";
      v["bg_" + k] = on ? COL[k] + "33" : "transparent";
      v["g_" + k] = go(k);
    });
    const L = this.state.loopIn;
    [0, 1, 2].forEach((i) => {
      v["lo" + i] = L ? "1" : "0";
      v["lt" + i] = L ? "none" : "translateY(60px) scale(0.6)";
      v["wo" + i + "_"] = L ? "1" : "0";
      v["wt" + i + "_"] = L ? "none" : "translateY(18px)";
    });
    v.bob = this.state.loop2 ? "kcBob" : "none";
    const NAVTO = {
      Learn: "learn",
      Hackathons: "compete",
      About: "statement",
      Home: "hero",
    };
    Object.keys(NAVTO).forEach((n) => {
      v["go" + n] = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        this.jump(NAVTO[n]);
      };
    });
    const COURSES = [
      {
        id: "jf",
        mark: ".java",
        cat: "Java",
        catLabel: "Java",
        title: "Java Foundations",
        blurb:
          "Go from mapping your first flowchart to building complete console applications on your own.",
        level: "Beginner",
        extra: "6 skills",
        learn:
          "You will learn logic mapping, algorithm design, Java syntax, data handling, structured code and debugging. Every project ends in your GitHub.",
        status: "Free",
        sb: "#127A4A",
        sbg: "#E2F5EB",
        price: "Free",
        cta: "Start course",
        primary: true,
        img: "/assets/katcode/041f40231fdc5ce930fa446c4865319bc12acb73ffaab34c7c57dce95e7283e6.png",
        code: 'if (avg >= 50) result = "Pass";',
        bg: "linear-gradient(140deg, #E3F3EA 0%, #CFE9DB 100%)",
        ink: "#0E5E3A",
      },
      {
        id: "jfu",
        mark: ".java",
        cat: "Java",
        catLabel: "Java",
        title: "Java Fundamentals",
        blurb:
          "The next step after Foundations: classes, objects and bigger programs, still logic first.",
        level: "After Java Foundations",
        extra: "",
        status: "In development",
        sb: "#8A5600",
        sbg: "#FBF0DC",
        price: "Module 2",
        cta: "Get notified",
        primary: false,
        img: "/assets/katcode/4006697b37096c63bcc16a05ad82633321204262316e4acc8c828080f4863ec9.png",
        code: "class Student { double avg; }",
        bg: "linear-gradient(140deg, #E4E9FB 0%, #D2DBF7 100%)",
        ink: "#2A3F9A",
      },
      {
        id: "py",
        mark: ".py",
        cat: "Python",
        catLabel: "Python",
        title: "Python Basics",
        blurb:
          "Variables, decisions, loops and functions in Python, built from the same logic maps.",
        level: "Beginner",
        extra: "",
        status: "Coming soon",
        sb: "#55556E",
        sbg: "#FFFFFFCC",
        price: "Coming soon",
        cta: "Get notified",
        primary: false,
        img: "/assets/katcode/e12be3aa07e5dc43bf5944815b87d46d56c98ce2d2ac4a5363a42978a1370223.png",
        code: "for mark in marks:",
        bg: "linear-gradient(140deg, #FBF1DC 0%, #F6E3BC 100%)",
        ink: "#7A5200",
      },
      {
        id: "git",
        mark: "git",
        cat: "Git",
        catLabel: "Git and GitHub",
        title: "Git and GitHub Basics",
        blurb:
          "Save your work in steps, branch safely and push projects to your own GitHub.",
        level: "Beginner",
        extra: "",
        status: "Coming soon",
        sb: "#55556E",
        sbg: "#FFFFFFCC",
        price: "Coming soon",
        cta: "Get notified",
        primary: false,
        img: "/assets/katcode/246bb372dc2c02cd374bee9270c85c8dd211c0817d7e9ad8816128e737faa21a.png",
        code: "git push origin main",
        bg: "linear-gradient(140deg, #FBE6E4 0%, #F5D2CE 100%)",
        ink: "#8E2A20",
      },
      {
        id: "sql",
        mark: ".sql",
        cat: "SQL",
        catLabel: "SQL",
        title: "SQL Basics",
        blurb: "Ask questions of data: select, filter, sort and join tables.",
        level: "Beginner",
        extra: "",
        status: "Coming soon",
        sb: "#55556E",
        sbg: "#FFFFFFCC",
        price: "Coming soon",
        cta: "Get notified",
        primary: false,
        img: "/assets/katcode/4006697b37096c63bcc16a05ad82633321204262316e4acc8c828080f4863ec9.png",
        code: "SELECT name FROM students;",
        bg: "linear-gradient(140deg, #ECE8F8 0%, #DCD5F2 100%)",
        ink: "#4B3A93",
      },
    ];
    const cat = this.state.cat || "All";
    v.cats = ["All", "Java", "Python", "Git", "SQL"].map((c) => ({
      label: c === "Git" ? "Git and GitHub" : c,
      pressed: c === cat ? "true" : "false",
      bg: c === cat ? "var(--btn)" : "var(--kc-chip-bg)",
      fg: c === cat ? "var(--btn-ink)" : "var(--ink)",
      bd: c === cat ? "var(--btn)" : "var(--kc-action-secondary-border)",
      pick: () => {
        this.setState({ cat: c });
        setTimeout(() => {
          const el = document.getElementById("kc-crow");
          if (el) el.scrollLeft = 0;
          this.crUpdate();
        }, 60);
      },
    }));
    v.courses = COURSES.filter((c) => cat === "All" || c.cat === cat).map(
      (c, i) =>
        Object.assign({}, c, {
          d: (i * 0.07).toFixed(2) + "s",
          featCl: cat === "All" && i === 0 ? "kc-cfeat" : "",
          hasExtra: !!c.extra,
          learn: c.learn || "",
          priceC: c.primary ? "var(--kc-landing-green)" : "var(--muted)",
          btnBg: c.primary ? "var(--btn)" : "var(--kc-action-secondary-bg)",
          btnFg: c.primary ? "var(--btn-ink)" : "var(--ink)",
          btnBd: c.primary
            ? "var(--kc-action-shadow)"
            : "inset 0 0 0 1px var(--kc-action-secondary-border)",
        }),
    );
    const crBy = (dir) => () => {
      const el = document.getElementById("kc-crow");
      if (!el) return;
      el.scrollBy({
        left: dir * el.clientWidth * 0.9,
        behavior: this.reduce ? "auto" : "smooth",
      });
    };
    v.crBack = crBy(-1);
    v.crFwd = crBy(1);
    v.crPrevO = this.state.crPrev ? "1" : "0.35";
    v.crNextO = this.state.crNext ? "1" : "0.35";
    v.crPrevDis = this.state.crPrev ? "false" : "true";
    v.crNextDis = this.state.crNext ? "false" : "true";
    v.crPrevF = this.state.crPrev ? "1" : "0";
    v.crNextF = this.state.crNext ? "1" : "0";
    v.toggleVid = this.toggleVid;
    v.vidLabel = this.state.vidPaused ? "Play video" : "Pause video";
    v.vidPauseO = this.state.vidPaused ? "0" : "1";
    v.vidPlayO = this.state.vidPaused ? "1" : "0";
    const sec = (id) => (e) => {
      if (e && e.preventDefault) e.preventDefault();
      this.toSection(id);
    };
    v.goProjects = sec("kc-projects");
    v.goProjectsSec = v.goProjects;
    v.goCourses = sec("kc-catalog");
    v.goHackSec = sec("kc-hackmini");
    v.goAbout =
      v.goAbout ||
      ((e) => {
        if (e && e.preventDefault) e.preventDefault();
        this.jump("statement");
      });
    v.newsOpen = this.state.news !== "done";
    v.newsDone = this.state.news === "done";
    v.newsErr = this.state.news === "err";
    v.newsGo = () => {
      const el = document.getElementById("kc-news");
      const val = el ? String(el.value || "").trim() : "";
      this.setState({
        news: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "done" : "err",
      });
    };
    v.goFAQ = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      this.toSection("kc-faq");
    };
    ["kc-catalog", "kc-projects", "kc-hackmini", "kc-faq", "kc-cta"].forEach(
      (id) => {
        v["sv_" + id.replace("-", "")] =
          this.state.seen[id] || this.reduce ? "kc-seen" : "";
      },
    );
    const FAQ = [
      [
        "Do I need programming experience?",
        "No. KATCODE starts with logic and flowcharts, then guides you step by step to complete Java projects.",
      ],
      [
        "How is this different from video tutorials?",
        "You map the logic and plan the structure before you build, then work in small steps. The goal is to build on your own when there is no tutorial.",
      ],
      [
        "What is repository handover?",
        "When you complete a guided project, it is pushed to your personal GitHub account, so you own it and can keep developing it as portfolio evidence.",
      ],
      [
        "Will I get a certificate?",
        "KATCODE focuses on proof of execution: a public GitHub portfolio of real projects that recruiters can look at and run.",
      ],
    ];
    const o = this.state.openFaq;
    v.faqs = FAQ.map((f, i) => ({
      q: f[0],
      a: f[1],
      open: i === o,
      expanded: i === o ? "true" : "false",
      plus: i === o ? "0" : "1",
      toggle: () => this.setState({ openFaq: o === i ? -1 : i }),
    }));
    return v;
  }
}
