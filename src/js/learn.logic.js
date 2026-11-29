/*KATCODE_JS:_includes/fragments/js/themeVals-b0c98b09b4.js*/
/*KATCODE_JS:_includes/fragments/js/faqVals-316c8039de.js*/

// chapters follow the recording; clicking one jumps to it
/*KATCODE_JS:_includes/fragments/js/videoVals-9715b05888.js*/
const IMG = {
  start:
    "/assets/katcode/041f40231fdc5ce930fa446c4865319bc12acb73ffaab34c7c57dce95e7283e6.png",
  process:
    "/assets/katcode/4006697b37096c63bcc16a05ad82633321204262316e4acc8c828080f4863ec9.png",
  decision:
    "/assets/katcode/e12be3aa07e5dc43bf5944815b87d46d56c98ce2d2ac4a5363a42978a1370223.png",
  end: "/assets/katcode/246bb372dc2c02cd374bee9270c85c8dd211c0817d7e9ad8816128e737faa21a.png",
};
// Public Learn page: the modules and courses, Module 1's topics and lessons, and "get notified" for what is not open yet.
const TOPICS = [
  [
    "Sequence",
    "start",
    [
      "What a program is",
      "Steps in order",
      "Input and output",
      "Your first flowchart",
    ],
  ],
  [
    "Decisions",
    "decision",
    [
      "If this, then that",
      "Yes and no paths",
      "Comparing values",
      "Else",
      "Decisions inside decisions",
      "Edge cases: > or >=",
      "And, or and not",
      "Putting it together",
    ],
  ],
  [
    "Loops",
    "process",
    [
      "Repeat a step",
      "Counting with for",
      "Loop through a list",
      "While loops",
      "Stopping a loop",
      "Loops with decisions",
      "Tracing a loop by hand",
    ],
  ],
  [
    "Methods",
    "process",
    [
      "Why methods",
      "Your first method",
      "Parameters",
      "Return values",
      "Methods calling methods",
      "Designing with methods",
    ],
  ],
  [
    "Arrays",
    "process",
    [
      "A list of values",
      "Reading by position",
      "Looping over an array",
      "Finding the biggest",
      "Counting and totals",
      "Searching",
      "Changing values",
      "Arrays and methods",
    ],
  ],
  [
    "Final project",
    "end",
    [
      "Choose your project",
      "Map it as a flowchart",
      "Build it",
      "Test it",
      "Hand it over",
    ],
  ],
];
// the landing page's courses; Java Foundations and Java Fundamentals are modules 1 and 2
const SOON = [
  {
    id: "py",
    cat: "Python",
    title: "Python Basics",
    blurb:
      "Variables, decisions, loops and functions in Python, built from the same logic maps.",
    mark: ".py",
    code: "for mark in marks:",
    shape: "decision",
  },
  {
    id: "git",
    cat: "Git",
    title: "Git and GitHub Basics",
    blurb:
      "Save your work in steps, branch safely and push projects to your own GitHub.",
    mark: "git",
    code: "git push origin main",
    shape: "end",
  },
  {
    id: "sql",
    cat: "SQL",
    title: "SQL Basics",
    blurb: "Ask questions of data: select, filter, sort and join tables.",
    mark: ".sql",
    code: "SELECT name FROM students;",
    shape: "process",
  },
];
const NAMES = {
  jfu: "Java Fundamentals",
  py: "Python Basics",
  git: "Git and GitHub Basics",
  sql: "SQL Basics",
};

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      topic: 1,
      cat: "All",
      notifyFor: null,
      notify: "closed",
      done: {},
    };
  }
  ask(id) {
    this.setState({
      notifyFor: id,
      notify: this.state.done[id] ? "done" : "open",
    });
    try {
      setTimeout(() => {
        const el = document.getElementById("lp-notify");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        const i = document.getElementById("lp-nin");
        if (i) i.focus();
      }, 60);
    } catch (e) {}
  }
  componentWillUnmount() {
    this.kcThemeUnsubscribe?.();
  }
  renderVals() {
    const s = this.state,
      v = {};
    themeVals(this, v);
    faqVals(this, v, "faq", 4);
    videoVals(
      this,
      v,
      "lv",
      [
        ["Read the problem", 0],
        ["Map it in shapes", 1.8],
        ["Check the logic", 28],
        ["Write the code", 42],
      ],
      59.5,
    );
    const go = (id) => () => {
      try {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
    };
    v.toModules = go("lp-modules");
    v.toHow = go("lp-how");

    // Module 1: its topics and the lessons of the one picked
    v.topics = TOPICS.map(([n, sh, ls], i) => ({
      name: n,
      shape: sh,
      count: ls.length + " lessons",
      sel: s.topic === i ? "true" : "false",
      pick: () => this.setState({ topic: i }),
    }));
    const t = TOPICS[s.topic];
    v.tName = t[0];
    v.tCount = t[2].length + " lessons";
    v.lessons = t[2].map((l, i) => ({ n: String(i + 1), t: l }));
    v.lessonTotal = String(TOPICS.reduce((a, x) => a + x[2].length, 0));

    // filter, as on the landing page
    const cats = ["All", "Java", "Python", "Git", "SQL"];
    v.cats = cats.map((c) => ({
      label: c,
      pressed: s.cat === c ? "true" : "false",
      pick: () => this.setState({ cat: c }),
    }));
    v.showJava = s.cat === "All" || s.cat === "Java";
    v.soon = SOON.filter((c) => s.cat === "All" || s.cat === c.cat).map(
      (c) => ({
        title: c.title,
        blurb: c.blurb,
        mark: c.mark,
        code: c.code,
        shape: c.shape,
        img: IMG[c.shape],
        cat: c.cat === "Git" ? "Git and GitHub" : c.cat,
        cta: s.done[c.id] ? "On the list" : "Get notified",
        onList: s.done[c.id] ? "true" : "false",
        ask: () => this.ask(c.id),
      }),
    );
    v.showSoon = v.soon.length > 0;
    v.askJfu = () => this.ask("jfu");
    v.jfuCta = s.done.jfu ? "On the list" : "Get notified";
    v.jfuOn = s.done.jfu ? "true" : "false";

    // one email box for whichever course was asked about
    v.nShow = !!s.notifyFor;
    v.nName = s.notifyFor ? NAMES[s.notifyFor] : "";
    v.nForm = s.notify === "open" || s.notify === "err";
    v.nErr = s.notify === "err";
    v.nDone = s.notify === "done";
    v.nClose = () => this.setState({ notifyFor: null, notify: "closed" });
    v.nSend = () => {
      let val = "";
      try {
        val = (document.getElementById("lp-nin") || {}).value || "";
      } catch (e) {}
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
        this.setState({ notify: "err" });
        return;
      }
      this.setState({
        notify: "done",
        done: Object.assign({}, s.done, { [s.notifyFor]: true }),
      });
    };
    return v;
  }
}
