const ADDON = 49,
  BASE = 99;
// k: shapes for the little flowchart (ell, rect, dia, hex, par)
const PROJECTS = [
  {
    id: "marks",
    name: "Marks report",
    kind: "course",
    lvl: 1.5,
    opens: "Opens in Topic 1: Decisions",
    topics: "Sequence, Decisions",
    hours: "About 1 hour",
    level: "Starter",
    k: ["par", "rect", "dia"],
    cls: "MarksReport",
    desc: "Read a list of marks, work out the average and print Pass or Fail.",
    inp: "How many marks, then each mark",
    out: "The average and Pass or Fail",
    checks: [
      ["Reads the marks", "read"],
      ["Decides Pass or Fail from the average", "if"],
      ["Prints the average and the result", "print"],
    ],
  },
  {
    id: "shop",
    name: "Shop till",
    kind: "course",
    lvl: 2,
    opens: "Opens after the Topic 1 test",
    topics: "Decisions, Loops",
    hours: "About 2 hours",
    level: "Starter",
    k: ["rect", "dia", "rect"],
    cls: "ShopTill",
    desc: "Add up a basket and take 10% off totals of R500 or more.",
    inp: "Each price, ending with 0",
    out: "The total, the discount and what to pay",
    checks: [
      ["Reads prices until 0", "loop"],
      ["Gives 10% off totals of R500 or more", "if"],
      ["Prints what to pay", "print"],
    ],
  },
  {
    id: "tuck",
    name: "Tuck shop stock",
    kind: "course",
    lvl: 2.5,
    opens: "Opens in Topic 2: Loops",
    topics: "Loops",
    hours: "About 2 hours",
    level: "Core",
    k: ["rect", "hex", "rect"],
    cls: "TuckShop",
    desc: "Read each item and how many are left, warn when one runs low, and print the total in stock.",
    inp: "How many items, then a name and a count for each",
    out: "Each item, low-stock warnings and the total",
  },
  {
    id: "bus",
    name: "Bus fare splitter",
    kind: "course",
    lvl: 3,
    opens: "Opens after the Topic 2 test",
    topics: "Loops, Decisions",
    hours: "About 2 hours",
    level: "Core",
    k: ["par", "hex", "dia"],
    cls: "FareSplitter",
    desc: "Split a taxi or bus fare fairly between friends, with change.",
    inp: "The fare, then what each friend paid",
    out: "Who owes what, and the change",
    checks: [
      ["Reads what each friend paid", "loop"],
      ["Works out who still owes money", "if"],
      ["Prints each person and the amount", "print"],
    ],
  },
  {
    id: "final",
    name: "Final project",
    kind: "course",
    lvl: 5,
    opens: "Opens after all four topic tests",
    topics: "Everything",
    hours: "About 6 hours",
    level: "Stretch",
    k: ["ell", "dia", "ell"],
    cls: "MyProject",
    desc: "Your own idea: plan it, map it, build it and hand it in to finish the course.",
    inp: "You decide",
    out: "You decide",
    checks: [],
  },
  {
    id: "elec",
    name: "Electricity units calculator",
    kind: "plan",
    lvl: 1.5,
    opens: "Opens in Topic 1: Decisions",
    topics: "Decisions",
    hours: "About 1 hour",
    level: "Starter",
    k: ["par", "dia", "rect"],
    cls: "Electricity",
    desc: "Turn a rand amount into prepaid electricity units, with a cheaper first block.",
    inp: "The amount in rand",
    out: "How many units you get",
    checks: [
      ["Reads the amount", "read"],
      ["Uses the first-block price when it applies", "if"],
      ["Prints the units", "print"],
    ],
  },
  {
    id: "bursary",
    name: "Bursary eligibility checker",
    kind: "plan",
    lvl: 1.5,
    opens: "Opens in Topic 1: Decisions",
    topics: "Decisions",
    hours: "About 1 hour",
    level: "Starter",
    k: ["par", "dia", "dia"],
    cls: "Bursary",
    desc: "Check marks and household income against bursary rules and explain the answer.",
    inp: "Average mark and household income",
    out: "Eligible or not, and why",
    checks: [
      ["Reads the mark and the income", "read"],
      ["Applies both rules", "if"],
      ["Prints the answer with a reason", "print"],
    ],
  },
  {
    id: "data",
    name: "Data bundle chooser",
    kind: "plan",
    lvl: 2,
    opens: "Opens after the Topic 1 test",
    topics: "Decisions",
    hours: "About 1 hour",
    level: "Starter",
    k: ["par", "dia", "par"],
    cls: "DataBundle",
    desc: "Pick the cheapest bundle for how much data someone uses in a month.",
    inp: "Gigabytes used a month",
    out: "The cheapest bundle and its price",
    checks: [
      ["Reads the gigabytes", "read"],
      ["Compares the bundles", "if"],
      ["Prints the best bundle", "print"],
    ],
  },
  {
    id: "spaza",
    name: "Spaza shop price list",
    kind: "plan",
    lvl: 2.5,
    opens: "Opens in Topic 2: Loops",
    topics: "Loops, Decisions",
    hours: "About 2 hours",
    level: "Core",
    k: ["rect", "hex", "par"],
    cls: "SpazaPrices",
    desc: "Print a neat price list with VAT added, and flag anything over R100.",
    inp: "Each item and its price",
    out: "A price list with VAT",
    checks: [
      ["Reads every item and price", "loop"],
      ["Flags items over R100", "if"],
      ["Prints the list", "print"],
    ],
  },
  {
    id: "shed",
    name: "Load-shedding checker",
    kind: "plan",
    lvl: 2.5,
    opens: "Opens in Topic 2: Loops",
    topics: "Loops, Decisions",
    hours: "About 2 hours",
    level: "Core",
    k: ["par", "hex", "dia"],
    cls: "LoadShedding",
    desc: "Given a stage and a time, say whether your area is off and when power is back.",
    inp: "Stage, area and time",
    out: "On or off, and the next change",
    checks: [
      ["Reads stage, area and time", "read"],
      ["Checks each time slot", "loop"],
      ["Prints on or off and when it changes", "print"],
    ],
  },
  {
    id: "taxi",
    name: "Taxi rank queue",
    kind: "plan",
    lvl: 2.5,
    opens: "Opens in Topic 2: Loops",
    topics: "Loops",
    hours: "About 2 hours",
    level: "Core",
    k: ["ell", "hex", "rect"],
    cls: "TaxiQueue",
    desc: "Fill taxis of 15 seats from a queue and say how many leave full.",
    inp: "People arriving at the rank",
    out: "Taxis that left and people still waiting",
    checks: [
      ["Reads arrivals until the rank closes", "loop"],
      ["Sends a taxi when it is full", "if"],
      ["Prints the summary", "print"],
    ],
  },
  {
    id: "exam",
    name: "Exam timetable planner",
    kind: "plan",
    lvl: 3.5,
    opens: "Opens in Topic 3: Methods",
    topics: "Methods, Loops",
    hours: "About 3 hours",
    level: "Core",
    k: ["rect", "rect", "hex"],
    cls: "ExamPlanner",
    desc: "Plan study days before each exam and warn about clashes.",
    inp: "Each exam and its date",
    out: "A study plan and any clashes",
    checks: [
      ["Puts the planning in its own method", "method"],
      ["Goes through every exam", "loop"],
      ["Prints the plan", "print"],
    ],
  },
  {
    id: "netball",
    name: "Netball league table",
    kind: "plan",
    lvl: 4.5,
    opens: "Opens in Topic 4: Arrays",
    topics: "Arrays, Methods",
    hours: "About 3 hours",
    level: "Stretch",
    k: ["par", "rect", "rect"],
    cls: "LeagueTable",
    desc: "Keep a league table from match results and print it in order.",
    inp: "Each match result",
    out: "The table, top to bottom",
    checks: [
      ["Keeps the teams in an array", "array"],
      ["Goes through every result", "loop"],
      ["Prints the table", "print"],
    ],
  },
];
const KIND = {
  read: /in\.next(Int|Double|Line)?\s*\(\s*\)/,
  if: /\bif\s*\(/,
  loop: /\b(for|while)\s*\(/,
  print: /System\.out\.print(ln|f)?\s*\(/,
  method: /static\s+\w+(\[\])?\s+(?!main\b)\w+\s*\(/,
  array: /\w+\s*\[\s*\]\s+\w+|new\s+\w+\s*\[/,
};
const HINT = {
  read: "Nothing is read yet. Use in.nextInt(), in.nextDouble() or in.next().",
  if: "There is no decision yet. Which value decides what happens?",
  loop: "Nothing repeats yet. Use a for or while loop.",
  print: "Nothing is printed yet. Use System.out.println.",
  method: "Put this step in its own method, outside main.",
  array: "Keep the values together in an array.",
};
// Tuck shop stock has its own checks, run against sample input
const TUCK_CODE = [
  "import java.util.Scanner;",
  "",
  "public class TuckShop {",
  "    public static void main(String[] args) {",
  "        Scanner in = new Scanner(System.in);",
  "        int items = in.nextInt();",
  "        int total = 0;",
  "",
  "        for (int i = 1; i <= items; i++) {",
  "            String name = in.next();",
  "            int count = in.nextInt();",
  '            System.out.println(name + ": " + count);',
  "            if (count < 5) {",
  '                System.out.println("  Low: order more " + name);',
  "            }",
  "        }",
  '        System.out.println("Total in stock: " + total);',
  "    }",
  "}",
].join("\n");
const TUCK = [
  {
    what: "Reads how many items, then a name and a count for each",
    test: (c) =>
      /for\s*\(/.test(c) && /in\.next\(\)/.test(c) && /in\.nextInt\(\)/.test(c),
    fail: "Input: 2, Chips 5, Juice 12. The program stopped reading early. Read a name and a count inside the loop.",
  },
  {
    what: "Prints each item with its count",
    test: (c) => /println\(\s*name\s*\+/.test(c),
    fail: 'Input: Chips 5. Expected "Chips: 5". Print the name and the count for every item.',
  },
  {
    what: "Warns when an item has 5 or fewer left",
    test: (c) =>
      /count\s*<=\s*5\b/.test(c) ||
      /count\s*<\s*6\b/.test(c) ||
      /5\s*>=\s*count/.test(c),
    fail: "Input: Chips 5. Expected a low-stock warning, got none. Is 5 itself low? Look at your comparison.",
  },
  {
    what: "Prints the total number of items in stock at the end",
    test: (c) =>
      /total\s*\+=\s*count/.test(c) ||
      /total\s*=\s*total\s*\+\s*count/.test(c) ||
      /total\s*=\s*count\s*\+\s*total/.test(c),
    fail: 'Input: Chips 5, Juice 12. Expected "Total in stock: 17", got 0. Is total updated inside the loop?',
  },
];
const starter = (p) =>
  [
    "import java.util.Scanner;",
    "",
    "public class " + p.cls + " {",
    "    public static void main(String[] args) {",
    "        Scanner in = new Scanner(System.in);",
    "        // " + p.inp + " comes in.",
    "        // " + p.out + " goes out.",
    "    }",
    "}",
  ].join("\n");
const strip = (c) =>
  c.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
const byId = (id) => PROJECTS.find((p) => p.id === id);

const slug = (n) =>
  n
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
// a project is worked through as milestones: each one has its own logic and code, and the last one is Hand in
const TUCK_MS = [
  "Read the stock",
  "Print each item",
  "Warn when stock is low",
  "Add up the total",
];
const TUCK_Q = [
  "How does the program know how many items to read, and what does it read for each one?",
  "What should one line of output look like for an item?",
  "Is 5 itself low? Which comparison includes it?",
  "Where does the total change: before the loop, inside it, or after it?",
];
const KQ = {
  read: "What comes in first, and is it a whole number, a decimal or a word?",
  if: "What one question decides the path? What happens on yes, and what on no?",
  loop: "What repeats, and what makes it stop?",
  print: "What exactly should the person see at the end?",
  method: "Which steps belong together and could have a name of their own?",
  array: "Which values belong together in one list?",
};
const KGOAL = {
  read: "Read the input with a Scanner, in the order the brief gives it.",
  if: "Use an if so each case takes the right path.",
  loop: "Use a loop so it works for any number of inputs.",
  print: "Print the result the way the brief shows it.",
  method: "Move this step into its own method and call it from main.",
  array: "Keep the values together in an array.",
};
const KLABEL = {
  read: "Read the input",
  if: "Decide",
  loop: "Repeat",
  print: "Print the result",
  method: "A method",
  array: "Keep an array",
};
const KSHAPE = {
  read: "par",
  if: "dia",
  loop: "hex",
  print: "par",
  method: "rect",
  array: "rect",
};
const milestones = (p) => {
  const list =
    p.id === "tuck"
      ? TUCK.map((k, i) => ({
          name: TUCK_MS[i],
          goal: k.what,
          q: TUCK_Q[i],
          test: k.test,
          fail: k.fail,
        }))
      : (p.checks || []).map(([t, kind]) => ({
          name: t,
          goal: KGOAL[kind],
          q: KQ[kind],
          kind: kind,
          test: (c) => KIND[kind].test(strip(c)),
          fail: HINT[kind],
        }));
  if (!list.length)
    list.push({
      name: "Write your own brief",
      goal: "Decide what goes in, what comes out and how you will check it.",
      q: "What problem does your program solve, and for whom?",
      test: () => true,
      fail: "",
    });
  list.push({
    name: "Hand in",
    goal: "Hand the project in for marking. If GitHub is connected, the repository is pushed there too.",
    hand: true,
  });
  return list;
};
const hex7 = () =>
  Math.floor(Math.random() * 0xfffffff)
    .toString(16)
    .padStart(7, "0");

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
// Public Projects page: browse the catalog, open a project to see its milestones.
// Each project leads with the KATCODE shape for the idea it is built around: green start (input), blue process, yellow decision, red end (output).
const LEAD = {
  marks: "decision",
  shop: "process",
  tuck: "process",
  bus: "end",
  final: "start",
  elec: "decision",
  bursary: "decision",
  data: "start",
  spaza: "end",
  shed: "start",
  taxi: "process",
  exam: "process",
  netball: "end",
};
const CODE = {
  marks: 'if (avg >= 50) result = "Pass";',
  shop: "total += price;",
  tuck: "if (count <= 5) warn(name);",
  bus: 'printf("R%.2f", owed);',
  final: "// your idea starts here",
  elec: "if (units <= 350) rate = low;",
  bursary: "if (avg >= 65 && income <= cap)",
  data: "int mb = in.nextInt();",
  spaza: "price * 1.15",
  shed: "int stage = in.nextInt();",
  taxi: "full = waiting / 15;",
  exam: "int days = daysUntil(exam);",
  netball: "Arrays.sort(teams);",
};
const ORDER = [
  "tuck",
  "marks",
  "shop",
  "bus",
  "final",
  "elec",
  "bursary",
  "data",
  "spaza",
  "shed",
  "taxi",
  "exam",
  "netball",
];
const TUCK_KIND = ["read", "print", "if", "loop"];
const msShape = (m, i, last) =>
  m.hand
    ? "end"
    : i === 0
      ? "start"
      : (m.kind || TUCK_KIND[i]) === "if"
        ? "decision"
        : "process";
const PORTFOLIO = [
  [
    "marks-report",
    "Reads marks, works out the average and prints Pass or Fail.",
    6,
    "decision",
  ],
  [
    "shop-till",
    "Adds up a basket and takes 10% off totals of R500 or more.",
    7,
    "process",
  ],
  [
    "tuck-shop-stock",
    "Prints the stock, warns when an item runs low and totals it.",
    9,
    "process",
  ],
  [
    "bus-fare-splitter",
    "Splits a fare fairly between friends, with change.",
    7,
    "end",
  ],
  [
    "final-project",
    "Your own idea, planned, mapped and built from the brief up.",
    12,
    "start",
  ],
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { view: "list", filter: "all", pid: null, hTab: "logic" };
  }
  open(id) {
    this.setState({ view: "detail", pid: id });
    try {
      window.scrollTo({ top: 0 });
    } catch (e) {}
  }
  toList(scroll) {
    this.setState({ view: "list" });
    try {
      setTimeout(() => {
        const el = document.getElementById(scroll || "pp-top");
        if (el) el.scrollIntoView({ block: "start" });
      }, 30);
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
      "pv",
      [
        ["Pick up where you left off", 0],
        ["Map the logic", 6.3],
        ["Write the code", 11.6],
        ["Run the checks", 22.4],
        ["Commit the milestone", 26.2],
      ],
      33.7,
    );
    v.inList = s.view === "list";
    v.inDetail = s.view === "detail";
    v.browse = () => {
      try {
        const el = document.getElementById("pp-all");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
    };
    v.howGo = () => {
      try {
        const el = document.getElementById("pp-how");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
    };
    v.openTuck = () => this.open("tuck");

    // filters
    const course = PROJECTS.filter((p) => p.kind === "course").length,
      plan = PROJECTS.length - course;
    [
      ["all", "All " + PROJECTS.length],
      ["course", "Java Foundations " + course],
      ["plan", "Projects plan " + plan],
    ].forEach(([k, l]) => {
      v["f_" + k] = s.filter === k ? "true" : "false";
      v["fl_" + k] = l;
      v["setF_" + k] = () => this.setState({ filter: k });
    });
    v.allN = String(PROJECTS.length);
    v.courseN = String(course);
    v.planN = String(plan);
    v.showFeat = s.filter !== "plan";
    // Tuck shop stock is the wide featured card, so the grid leaves it out
    const list = ORDER.map(byId)
      .filter((p) => p.id !== "tuck")
      .filter((p) => s.filter === "all" || p.kind === s.filter);
    v.cards = list.map((p, i) => ({
      name: p.name,
      desc: p.desc,
      topics: p.topics,
      hours: p.hours,
      level: p.level,
      ms: String(milestones(p).length),
      shape: LEAD[p.id],
      img: IMG[LEAD[p.id]],
      code: CODE[p.id],
      kind: p.kind,
      badge: p.kind === "course" ? "In Java Foundations" : "Projects plan",
      price: p.kind === "course" ? "Included" : "Projects plan",
      d: (0.04 * (i % 6)).toFixed(2) + "s",
      open: () => this.open(p.id),
    }));
    // a closing tile keeps the grid's last row full
    v.showStart = s.filter !== "course";
    v.startSpan = "1";
    v.count = list.length + (v.showFeat ? 1 : 0) + " projects";
    v.tuckMs = milestones(byId("tuck")).map((m, i, a) => ({
      n: String(i + 1),
      t: m.name,
      shape: msShape(m, i, i === a.length - 1),
    }));
    v.portfolio = PORTFOLIO.map(([n, d, c, sh], i) => ({
      name: n,
      desc: d,
      commits: c + " commits",
      shape: sh,
      wide: i === 4 ? "true" : "false",
    }));

    // the milestone preview in "How a project works"
    v.tLogic = s.hTab === "logic";
    v.tCode = s.hTab === "code";
    v.tLogicS = v.tLogic ? "true" : "false";
    v.tCodeS = v.tCode ? "true" : "false";
    v.goLogic = () => this.setState({ hTab: "logic" });
    v.goCode = () => this.setState({ hTab: "code" });

    // a project's own page
    const p = s.pid ? byId(s.pid) : null;
    if (p) {
      const ms = milestones(p);
      v.dName = p.name;
      v.dDesc = p.desc;
      v.dIn = p.inp;
      v.dOut = p.out;
      v.dTopics = p.topics;
      v.dHours = p.hours;
      v.dLevel = p.level;
      v.dMsN = String(ms.length);
      v.dShape = LEAD[p.id];
      v.dImg = IMG[LEAD[p.id]];
      v.dCode = CODE[p.id];
      v.dRepo = "your-github / " + slug(p.name);
      v.dCourse = p.kind === "course";
      v.dPlan = p.kind === "plan";
      v.dBadge = p.kind === "course" ? "In Java Foundations" : "Projects plan";
      v.dKind = p.kind;
      v.dOpens = p.opens;
      v.dMs = ms.map((m, i) => ({
        n: String(i + 1),
        t: m.name,
        g: m.goal,
        shape: msShape(m, i, i === ms.length - 1),
      }));
      const others = ORDER.map(byId)
        .filter((q) => q.id !== p.id && q.kind === p.kind)
        .slice(0, 3);
      v.dMore = others.map((q) => ({
        name: q.name,
        desc: q.desc,
        shape: LEAD[q.id],
        img: IMG[LEAD[q.id]],
        open: () => this.open(q.id),
      }));
    }
    v.back = () => this.toList("pp-all");
    return v;
  }
}
