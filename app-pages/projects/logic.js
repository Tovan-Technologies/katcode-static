
// KATCODE dashboard: continue where you stopped, this week's goal, what is next
const NAV = ['home', 'courses', 'practice', 'projects', 'hack', 'board', 'profile'];
const CIRC = 2 * Math.PI * 36;
const MINUTES = [50, 40, 65, 55, 0, 0, 0];   // Monday to Sunday, sample data
class DashBase extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { page: 'home', gh: this.loadGh(), nt: false, ntRead: this.loadNt(), drawer: false, out: false, leaving: false, theme: this.loadTheme(), sysDark: this.sysDark(), ds: false, goalEdit: false, goal: 5, hours: 3.5, reg: false, shown: false, now: Date.now() };
    this.t = setTimeout(() => this.setState({ shown: true }), 150);
    this.iv = setInterval(() => this.setState({ now: Date.now() }), 30000);
    // the hackathon starts next Saturday at 09:00
    const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); d.setHours(9, 0, 0, 0); this.hackAt = d.getTime();
  }
  componentWillUnmount() { clearTimeout(this.oT); clearTimeout(this.t); clearInterval(this.iv); try { this.mq && this.mq.removeEventListener('change', this.onMq); } catch (e) {} }
  // GitHub connection, set on the GitHub page and shown in the account panel
  loadGh() { try { return JSON.parse(localStorage.getItem('katcode-github') || 'null'); } catch (e) { return null; } }
  // notifications read on one page stay read on the others (remembered in this browser)
  loadNt() { try { return JSON.parse(localStorage.getItem('katcode-nt-read') || '{}'); } catch (e) { return {}; } }
  readNt(ids) { const r = Object.assign({}, this.state.ntRead); ids.forEach((i) => { r[i] = 1; }); try { localStorage.setItem('katcode-nt-read', JSON.stringify(r)); } catch (e) {} this.setState({ ntRead: r }); }
  // theme: light, dark or follow the device; remembered in this browser
  loadTheme() { try { return localStorage.getItem('katcode-theme') || 'light'; } catch (e) { return 'light'; } }
  sysDark() {
    try { this.mq = window.matchMedia('(prefers-color-scheme: dark)'); this.onMq = () => this.setState({ sysDark: this.mq.matches }); this.mq.addEventListener('change', this.onMq); return this.mq.matches; } catch (e) { return false; }
  }
  setTheme(t) { try { localStorage.setItem('katcode-theme', t); } catch (e) {} this.setState({ theme: t }); }
  renderVals() {
    const s = this.state, v = {};
    const now = new Date(s.now), h = now.getHours();
    v.greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    v.today = now.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });
    NAV.forEach((k) => {
      const on = s.page === k;
      v['nav_' + k] = (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ page: k, drawer: false }); };
      v['cur_' + k] = on ? 'page' : 'false';
      v['nb_' + k] = on ? 'var(--ink)' : 'transparent'; v['nc_' + k] = on ? 'var(--on-ink)' : 'var(--ink2)';
      v['ns_' + k] = on ? '0 12px 24px -14px var(--shadow)' : 'none';
      v['tc_' + k] = on ? 'var(--ink)' : 'var(--faint)';
    });
    v.ns_profile = s.page === 'profile' ? '0 0 0 2px var(--hi), 0 0 0 4px var(--ink)' : 'none';
    const dark = s.theme === 'dark' || (s.theme === 'system' && s.sysDark);
    v.themeNow = dark ? 'dark' : 'light'; v.isDark = dark; v.isLight = !dark;
    v.themeTip = dark ? 'Switch to light' : 'Switch to dark';
    v.flipTheme = () => this.setTheme(dark ? 'light' : 'dark');
    ['light', 'dark', 'system'].forEach((t) => { v['th_' + t] = () => this.setTheme(t); v['thp_' + t] = s.theme === t ? 'true' : 'false'; });
    v.dsOn = s.ds ? 'true' : 'false'; v.toggleDs = (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ ds: !this.state.ds }); };
    // account drawer from the avatar at the top right; Escape or the scrim closes it and focus goes back to the avatar
    const focus = (id) => setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 40);
    // notifications: the bell opens a panel; Escape, the close button or a click outside closes it and focus goes back to the bell
    const NEW = [0, 1], rd = s.ntRead || {}, unread = NEW.filter((i) => !rd[i]).length;
    v.ntOpen = !!s.nt; v.ntExp = s.nt ? 'true' : 'false'; v.ntDot = unread > 0;
    v.ntLabel = unread ? 'Notifications, ' + unread + ' new' : 'Notifications';
    v.ntCount = unread ? unread + ' new' : ''; v.ntNoneNew = unread ? 'false' : 'true';
    v.ntToggle = () => { const o = !this.state.nt; this.setState({ nt: o, drawer: false }); if (o) focus('nt-h'); };
    v.ntClose = () => { this.setState({ nt: false }); focus('nt-btn'); };
    v.ntKey = (e) => { if (e && e.key === 'Escape') { this.setState({ nt: false }); focus('nt-btn'); } };
    v.ntAll = () => { if (unread) this.readNt(NEW); };
    for (let i = 0; i < 5; i++) {
      const isNew = NEW.indexOf(i) >= 0 && !rd[i];
      v['nt' + i + 'u'] = isNew ? 'true' : 'false'; v['nt' + i + 'n'] = isNew;
      v['ntGo' + i] = () => { this.readNt([i]); this.setState({ nt: false }); };
    }
    v.ghOn = s.gh ? 'true' : 'false'; v.ghPill = s.gh ? 'Connected' : 'Not connected';
    v.ghSub = s.gh ? 'Connected as ' + s.gh.user : 'Hand in your projects';
    v.drawerShow = s.drawer; v.drawerExp = s.drawer ? 'true' : 'false';
    v.openDrawer = () => { this.setState({ drawer: true }); focus('db-dclose'); };
    v.closeDrawer = () => { this.setState({ drawer: false }); focus('db-avbtn'); };
    v.drawerKey = (e) => { if (e && e.key === 'Escape') { this.setState({ drawer: false }); focus('db-avbtn'); } };
    // sign out always asks first
    v.outShow = s.out; v.outText = s.leaving ? 'Signing out' : 'Sign out';
    v.askOut = () => { this.setState({ out: true }); focus('db-ocancel'); };
    v.cancelOut = () => { if (!this.state.leaving) this.setState({ out: false }); };
    v.outKey = (e) => { if (e && e.key === 'Escape' && !this.state.leaving) this.setState({ out: false }); };
    // the real product ends the session here and returns to the sign-in page
    v.doOut = () => {
      if (this.state.leaving) return;
      this.setState({ leaving: true, outPhase: 'shatter', drawer: false, out: false });
    };
    v.outScreen = !!s.outPhase; v.outSaving = s.outPhase === 'saving'; v.outShatter = s.outPhase === 'shatter';
    // the real product opens the sign-in page here; the preview just comes back to the dashboard
    v.signBackIn = () => this.setState({ outPhase: null, leaving: false, out: false });
    // weekly goal
    const pct = Math.min(1, s.hours / s.goal);
    v.ringOff = (CIRC * (1 - (s.shown ? pct : 0))).toFixed(1);
    v.hrsText = String(s.hours) + 'h'; v.goal = String(s.goal);
    const left = Math.max(0, s.goal - s.hours);
    v.goalLine = left > 0 ? left + (left === 1 ? ' hour' : ' hours') + ' to reach your goal' : 'Goal reached. Well done.';
    v.editGoal = () => this.setState({ goalEdit: !s.goalEdit }); v.goalEdit = s.goalEdit; v.goalEditS = s.goalEdit ? 'true' : 'false';
    v.goals = [2, 5, 8].map((g) => ({ label: g + ' hours a week', on: s.goal === g ? 'true' : 'false', bg: s.goal === g ? 'var(--ink)' : 'var(--chip)', fc: s.goal === g ? 'var(--on-ink)' : 'var(--ink)', pick: () => this.setState({ goal: g, goalEdit: false }) }));
    const todayIdx = (now.getDay() + 6) % 7, max = Math.max.apply(null, MINUTES.concat([60]));
    v.days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => ({
      l: l, h: Math.round(MINUTES[i] / max * 100) + '%', c: i === todayIdx ? '#1E9E62' : 'var(--ink)', dl: (0.4 + i * 0.05).toFixed(2) + 's',
      fw: i === todayIdx ? '700' : '500', tc: i === todayIdx ? 'var(--ink)' : 'var(--faint)'
    }));
    // hackathon countdown
    const ms = Math.max(0, this.hackAt - s.now), D = Math.floor(ms / 864e5), H = Math.floor(ms / 36e5) % 24, M = Math.floor(ms / 6e4) % 60;
    v.cd = [[D, D === 1 ? 'day' : 'days'], [H, H === 1 ? 'hour' : 'hours'], [M, 'min']].map(([n, l]) => ({ n: String(n).padStart(2, '0'), l: l }));
    v.toggleReg = () => this.setState({ reg: !s.reg }); v.regP = s.reg ? 'true' : 'false';
    v.regText = s.reg ? 'You are going' : 'Register'; v.regBg = s.reg ? '#1E9E62' : '#F4F4FA'; v.regC = s.reg ? '#F4F4FA' : '#12112A';
    v.regCount = String(38 + (s.reg ? 1 : 0));
    return v;
  }
}

const MODE = 'thabo';
const ADDON = 49, BASE = 99;
// k: shapes for the little flowchart (ell, rect, dia, hex, par)
const PROJECTS = [
  { id: 'marks', name: 'Marks report', kind: 'course', lvl: 1.5, opens: 'Opens in Topic 1: Decisions', topics: 'Sequence, Decisions', hours: 'About 1 hour', level: 'Starter', k: ['par', 'rect', 'dia'], cls: 'MarksReport',
    desc: 'Read a list of marks, work out the average and print Pass or Fail.', inp: 'How many marks, then each mark', out: 'The average and Pass or Fail',
    checks: [['Reads the marks', 'read'], ['Decides Pass or Fail from the average', 'if'], ['Prints the average and the result', 'print']] },
  { id: 'shop', name: 'Shop till', kind: 'course', lvl: 2, opens: 'Opens after the Topic 1 test', topics: 'Decisions, Loops', hours: 'About 2 hours', level: 'Starter', k: ['rect', 'dia', 'rect'], cls: 'ShopTill',
    desc: 'Add up a basket and take 10% off totals of R500 or more.', inp: 'Each price, ending with 0', out: 'The total, the discount and what to pay',
    checks: [['Reads prices until 0', 'loop'], ['Gives 10% off totals of R500 or more', 'if'], ['Prints what to pay', 'print']] },
  { id: 'tuck', name: 'Tuck shop stock', kind: 'course', lvl: 2.5, opens: 'Opens in Topic 2: Loops', topics: 'Loops', hours: 'About 2 hours', level: 'Core', k: ['rect', 'hex', 'rect'], cls: 'TuckShop',
    desc: 'Read each item and how many are left, warn when one runs low, and print the total in stock.', inp: 'How many items, then a name and a count for each', out: 'Each item, low-stock warnings and the total' },
  { id: 'bus', name: 'Bus fare splitter', kind: 'course', lvl: 3, opens: 'Opens after the Topic 2 test', topics: 'Loops, Decisions', hours: 'About 2 hours', level: 'Core', k: ['par', 'hex', 'dia'], cls: 'FareSplitter',
    desc: 'Split a taxi or bus fare fairly between friends, with change.', inp: 'The fare, then what each friend paid', out: 'Who owes what, and the change',
    checks: [['Reads what each friend paid', 'loop'], ['Works out who still owes money', 'if'], ['Prints each person and the amount', 'print']] },
  { id: 'final', name: 'Final project', kind: 'course', lvl: 5, opens: 'Opens after all four topic tests', topics: 'Everything', hours: 'About 6 hours', level: 'Stretch', k: ['ell', 'dia', 'ell'], cls: 'MyProject',
    desc: 'Your own idea: plan it, map it, build it and hand it in to finish the course.', inp: 'You decide', out: 'You decide', checks: [] },
  { id: 'elec', name: 'Electricity units calculator', kind: 'plan', lvl: 1.5, opens: 'Opens in Topic 1: Decisions', topics: 'Decisions', hours: 'About 1 hour', level: 'Starter', k: ['par', 'dia', 'rect'], cls: 'Electricity',
    desc: 'Turn a rand amount into prepaid electricity units, with a cheaper first block.', inp: 'The amount in rand', out: 'How many units you get',
    checks: [['Reads the amount', 'read'], ['Uses the first-block price when it applies', 'if'], ['Prints the units', 'print']] },
  { id: 'bursary', name: 'Bursary eligibility checker', kind: 'plan', lvl: 1.5, opens: 'Opens in Topic 1: Decisions', topics: 'Decisions', hours: 'About 1 hour', level: 'Starter', k: ['par', 'dia', 'dia'], cls: 'Bursary',
    desc: 'Check marks and household income against bursary rules and explain the answer.', inp: 'Average mark and household income', out: 'Eligible or not, and why',
    checks: [['Reads the mark and the income', 'read'], ['Applies both rules', 'if'], ['Prints the answer with a reason', 'print']] },
  { id: 'data', name: 'Data bundle chooser', kind: 'plan', lvl: 2, opens: 'Opens after the Topic 1 test', topics: 'Decisions', hours: 'About 1 hour', level: 'Starter', k: ['par', 'dia', 'par'], cls: 'DataBundle',
    desc: 'Pick the cheapest bundle for how much data someone uses in a month.', inp: 'Gigabytes used a month', out: 'The cheapest bundle and its price',
    checks: [['Reads the gigabytes', 'read'], ['Compares the bundles', 'if'], ['Prints the best bundle', 'print']] },
  { id: 'spaza', name: 'Spaza shop price list', kind: 'plan', lvl: 2.5, opens: 'Opens in Topic 2: Loops', topics: 'Loops, Decisions', hours: 'About 2 hours', level: 'Core', k: ['rect', 'hex', 'par'], cls: 'SpazaPrices',
    desc: 'Print a neat price list with VAT added, and flag anything over R100.', inp: 'Each item and its price', out: 'A price list with VAT',
    checks: [['Reads every item and price', 'loop'], ['Flags items over R100', 'if'], ['Prints the list', 'print']] },
  { id: 'shed', name: 'Load-shedding checker', kind: 'plan', lvl: 2.5, opens: 'Opens in Topic 2: Loops', topics: 'Loops, Decisions', hours: 'About 2 hours', level: 'Core', k: ['par', 'hex', 'dia'], cls: 'LoadShedding',
    desc: 'Given a stage and a time, say whether your area is off and when power is back.', inp: 'Stage, area and time', out: 'On or off, and the next change',
    checks: [['Reads stage, area and time', 'read'], ['Checks each time slot', 'loop'], ['Prints on or off and when it changes', 'print']] },
  { id: 'taxi', name: 'Taxi rank queue', kind: 'plan', lvl: 2.5, opens: 'Opens in Topic 2: Loops', topics: 'Loops', hours: 'About 2 hours', level: 'Core', k: ['ell', 'hex', 'rect'], cls: 'TaxiQueue',
    desc: 'Fill taxis of 15 seats from a queue and say how many leave full.', inp: 'People arriving at the rank', out: 'Taxis that left and people still waiting',
    checks: [['Reads arrivals until the rank closes', 'loop'], ['Sends a taxi when it is full', 'if'], ['Prints the summary', 'print']] },
  { id: 'exam', name: 'Exam timetable planner', kind: 'plan', lvl: 3.5, opens: 'Opens in Topic 3: Methods', topics: 'Methods, Loops', hours: 'About 3 hours', level: 'Core', k: ['rect', 'rect', 'hex'], cls: 'ExamPlanner',
    desc: 'Plan study days before each exam and warn about clashes.', inp: 'Each exam and its date', out: 'A study plan and any clashes',
    checks: [['Puts the planning in its own method', 'method'], ['Goes through every exam', 'loop'], ['Prints the plan', 'print']] },
  { id: 'netball', name: 'Netball league table', kind: 'plan', lvl: 4.5, opens: 'Opens in Topic 4: Arrays', topics: 'Arrays, Methods', hours: 'About 3 hours', level: 'Stretch', k: ['par', 'rect', 'rect'], cls: 'LeagueTable',
    desc: 'Keep a league table from match results and print it in order.', inp: 'Each match result', out: 'The table, top to bottom',
    checks: [['Keeps the teams in an array', 'array'], ['Goes through every result', 'loop'], ['Prints the table', 'print']] }];
const KIND = { read: /in\.next(Int|Double|Line)?\s*\(\s*\)/, if: /\bif\s*\(/, loop: /\b(for|while)\s*\(/, print: /System\.out\.print(ln|f)?\s*\(/, method: /static\s+\w+(\[\])?\s+(?!main\b)\w+\s*\(/, array: /\w+\s*\[\s*\]\s+\w+|new\s+\w+\s*\[/ };
const HINT = { read: 'Nothing is read yet. Use in.nextInt(), in.nextDouble() or in.next().', if: 'There is no decision yet. Which value decides what happens?', loop: 'Nothing repeats yet. Use a for or while loop.',
  print: 'Nothing is printed yet. Use System.out.println.', method: 'Put this step in its own method, outside main.', array: 'Keep the values together in an array.' };
// Tuck shop stock has its own checks, run against sample input
const TUCK_CODE = ['import java.util.Scanner;', '', 'public class TuckShop {', '    public static void main(String[] args) {', '        Scanner in = new Scanner(System.in);', '        int items = in.nextInt();', '        int total = 0;', '',
  '        for (int i = 1; i <= items; i++) {', '            String name = in.next();', '            int count = in.nextInt();', '            System.out.println(name + ": " + count);', '            if (count < 5) {', '                System.out.println("  Low: order more " + name);', '            }', '        }',
  '        System.out.println("Total in stock: " + total);', '    }', '}'].join('\n');
const TUCK = [
  { what: 'Reads how many items, then a name and a count for each', test: (c) => /for\s*\(/.test(c) && /in\.next\(\)/.test(c) && /in\.nextInt\(\)/.test(c), fail: 'Input: 2, Chips 5, Juice 12. The program stopped reading early. Read a name and a count inside the loop.' },
  { what: 'Prints each item with its count', test: (c) => /println\(\s*name\s*\+/.test(c), fail: 'Input: Chips 5. Expected "Chips: 5". Print the name and the count for every item.' },
  { what: 'Warns when an item has 5 or fewer left', test: (c) => /count\s*<=\s*5\b/.test(c) || /count\s*<\s*6\b/.test(c) || /5\s*>=\s*count/.test(c), fail: 'Input: Chips 5. Expected a low-stock warning, got none. Is 5 itself low? Look at your comparison.' },
  { what: 'Prints the total number of items in stock at the end', test: (c) => /total\s*\+=\s*count/.test(c) || /total\s*=\s*total\s*\+\s*count/.test(c) || /total\s*=\s*count\s*\+\s*total/.test(c), fail: 'Input: Chips 5, Juice 12. Expected "Total in stock: 17", got 0. Is total updated inside the loop?' }];
const starter = (p) => ['import java.util.Scanner;', '', 'public class ' + p.cls + ' {', '    public static void main(String[] args) {', '        Scanner in = new Scanner(System.in);', '        // ' + p.inp + ' comes in.', '        // ' + p.out + ' goes out.', '    }', '}'].join('\n');
const strip = (c) => c.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const byId = (id) => PROJECTS.find((p) => p.id === id);

const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// a project is worked through as milestones: each one has its own logic and code, and the last one is Hand in
const TUCK_MS = ['Read the stock', 'Print each item', 'Warn when stock is low', 'Add up the total'];
const TUCK_Q = ['How does the program know how many items to read, and what does it read for each one?', 'What should one line of output look like for an item?',
  'Is 5 itself low? Which comparison includes it?', 'Where does the total change: before the loop, inside it, or after it?'];
const KQ = { read: 'What comes in first, and is it a whole number, a decimal or a word?', if: 'What one question decides the path? What happens on yes, and what on no?', loop: 'What repeats, and what makes it stop?',
  print: 'What exactly should the person see at the end?', method: 'Which steps belong together and could have a name of their own?', array: 'Which values belong together in one list?' };
const KGOAL = { read: 'Read the input with a Scanner, in the order the brief gives it.', if: 'Use an if so each case takes the right path.', loop: 'Use a loop so it works for any number of inputs.',
  print: 'Print the result the way the brief shows it.', method: 'Move this step into its own method and call it from main.', array: 'Keep the values together in an array.' };
const KLABEL = { read: 'Read the input', if: 'Decide', loop: 'Repeat', print: 'Print the result', method: 'A method', array: 'Keep an array' };
const KSHAPE = { read: 'par', if: 'dia', loop: 'hex', print: 'par', method: 'rect', array: 'rect' };
const milestones = (p) => {
  const list = p.id === 'tuck' ? TUCK.map((k, i) => ({ name: TUCK_MS[i], goal: k.what, q: TUCK_Q[i], test: k.test, fail: k.fail }))
    : (p.checks || []).map(([t, kind]) => ({ name: t, goal: KGOAL[kind], q: KQ[kind], kind: kind, test: (c) => KIND[kind].test(strip(c)), fail: HINT[kind] }));
  if (!list.length) list.push({ name: 'Write your own brief', goal: 'Decide what goes in, what comes out and how you will check it.', q: 'What problem does your program solve, and for whom?', test: () => true, fail: '' });
  list.push({ name: 'Hand in', goal: 'Hand the project in for marking. If GitHub is connected, the repository is pushed there too.', hand: true });
  return list;
};
const hex7 = () => Math.floor(Math.random() * 0xfffffff).toString(16).padStart(7, '0');

// KATCODE projects: My projects, the Catalog, a project's details, checkout for the Projects plan,
// and each project: its repository, its milestones and its commits. A milestone has a Logic tab and a Code tab.
// Two sample students: MODE 'thabo' (three projects) and MODE 'new' (no projects yet).
const SITE = 'learn.katcode.co.za/thabo.m/';
class Component extends DashBase {
  constructor(props) {
    super(props);
    const isNew = MODE === 'new';
    let push = {}; try { push = JSON.parse(localStorage.getItem('katcode-handins') || '{}'); } catch (e) {}
    const done = (id, made, fin, msgs) => ({ cur: milestones(byId(id)).length, code: starter(byId(id)), made: made, when: 'Finished ' + fin, handed: true, dirty: false, ran: null,
      commits: msgs.map(([h, m, w]) => ({ h: h, msg: m, when: w })) });
    const mine = isNew ? {} : {
      tuck: { cur: 2, code: TUCK_CODE, made: '17 November', dirty: false, ran: null, at: 3,
        commits: [{ h: 'c81e5aa', msg: 'Start the low-stock warning', when: 'Today, 08:12' }, { h: '7be04d2', msg: 'Print each item', when: '18 November', ms: 2 },
          { h: 'a3f9c21', msg: 'Read items and counts', when: '17 November', ms: 1 }, { h: '0d1e2f3', msg: 'Create the project from the KATCODE template', when: '17 November' }] },
      shop: Object.assign(done('shop', '14 November', '17 November', [['e44b0c1', 'Hand in', '17 November'], ['9f21d3a', 'Print what to pay', '16 November'], ['51c7e80', 'Give 10% off at R500', '15 November'], ['2ab9f46', 'Read prices until 0', '14 November'], ['77de013', 'Create the project from the KATCODE template', '14 November']]), { at: 2 }),
      marks: Object.assign(done('marks', '10 November', '12 November', [['b3a1e09', 'Hand in', '12 November'], ['6c0f2d4', 'Print the result', '12 November'], ['18e5a7b', 'Pass or Fail from the average', '11 November'], ['f0c93d2', 'Read the marks', '10 November'], ['3d7a0e5', 'Create the project from the KATCODE template', '10 November']]), { at: 1 }) };
    Object.assign(this.state, { page: 'projects', isNew: isNew, lvl: isNew ? 1.5 : 2.5, plan: false, mine: mine, view: 'mine', filter: 'all', sel: '', from: '', open: '', msi: 0, tab: 'logic',
      running: false, busy: '', push: push, pay: 'review', made: '', msg: '' });
  }
  componentWillUnmount() { super.componentWillUnmount(); clearTimeout(this.rT); clearTimeout(this.hT); clearTimeout(this.pT); }
  go(view, extra) { this.setState(Object.assign({ view: view }, extra || {})); try { window.scrollTo({ top: 0 }); } catch (e) {} }
  status(p) {
    const s = this.state, m = s.mine[p.id];
    if (m) return m.cur >= milestones(p).length ? 'done' : 'mine';
    if (p.lvl > s.lvl) return 'locked';
    if (p.kind === 'plan' && !s.plan) return 'buy';
    return p.kind === 'plan' ? 'add' : 'start';
  }
  // starting a project makes its repository, with the template as the first commit
  addProject(id) {
    const p = byId(id), mine = Object.assign({}, this.state.mine), n = Object.keys(mine).length;
    mine[id] = { cur: 0, code: starter(p), made: 'Today', dirty: false, ran: null, at: n + 1, commits: [{ h: hex7(), msg: 'Create the project from the KATCODE template', when: 'Just now' }] };
    this.go('project', { mine: mine, open: id, made: id });
  }
  patch(id, o) { const mine = Object.assign({}, this.state.mine); mine[id] = Object.assign({}, mine[id], o); this.setState({ mine: mine }); }
  run(id) {
    if (this.state.running) return;
    this.setState({ running: true }); clearTimeout(this.rT);
    this.rT = setTimeout(() => {
      const m = this.state.mine[id], ms = milestones(byId(id)).filter((x) => !x.hand);
      this.setState({ running: false }); this.patch(id, { ran: ms.map((x) => !!x.test(m.code)) });
    }, 1000);
  }
  commit(id, msg) {
    const m = this.state.mine[id], p = byId(id), ms = milestones(p), cur = ms[m.cur];
    const passes = !!(m.ran && cur && !cur.hand && m.ran[m.cur]);
    const finishing = passes && this.state.msi === m.cur;
    const text = (msg || '').trim() || (finishing ? cur.name : 'Work on ' + (cur ? cur.name.toLowerCase() : 'the project'));
    const c = { h: hex7(), msg: text, when: 'Just now', ms: finishing ? m.cur + 1 : undefined };
    this.patch(id, { commits: [c].concat(m.commits), dirty: false, cur: finishing ? m.cur + 1 : m.cur });
    this.setState({ msg: '', msi: finishing ? m.cur + 1 : this.state.msi, tab: finishing ? 'logic' : this.state.tab });
  }
  handIn(id) {
    if (this.state.busy) return;
    this.setState({ busy: 'hand' }); clearTimeout(this.hT);
    this.hT = setTimeout(() => {
      const m = this.state.mine[id], push = Object.assign({}, this.state.push);
      if (this.state.gh) { push[id] = Date.now(); try { localStorage.setItem('katcode-handins', JSON.stringify(push)); } catch (e) {} }
      this.patch(id, { cur: m.cur + 1, handed: true, when: 'Finished today', commits: [{ h: hex7(), msg: 'Hand in', when: 'Just now' }].concat(m.commits) });
      this.setState({ busy: '', push: push });
    }, 1500);
  }
  pushGh(id) {
    if (!this.state.gh || this.state.busy) return;
    this.setState({ busy: 'push-' + id }); clearTimeout(this.hT);
    this.hT = setTimeout(() => { const push = Object.assign({}, this.state.push); push[id] = Date.now(); try { localStorage.setItem('katcode-handins', JSON.stringify(push)); } catch (e) {} this.setState({ busy: '', push: push }); }, 1300);
  }
  pay() {
    if (this.state.pay === 'paying') return;
    this.setState({ pay: 'paying' }); clearTimeout(this.pT);
    this.pT = setTimeout(() => this.setState({ pay: 'done', plan: true }), 1900);
  }
  renderVals() {
    const v = super.renderVals(), s = this.state, gh = s.gh;
    v.ghYes = !!gh; v.ghNo = !gh; v.ghLink = gh ? 'Connected as ' + gh.user : 'Not connected';
    ['mine', 'catalog', 'detail', 'checkout', 'project', 'ms'].forEach((k) => { v['in_' + k] = s.view === k; });
    v.inHub = s.view === 'mine' || s.view === 'catalog';
    v.tab_mine = s.view === 'mine' ? 'true' : 'false'; v.tab_catalog = s.view === 'catalog' ? 'true' : 'false';
    v.toMine = () => this.go('mine'); v.toCatalog = () => this.go('catalog');
    const ids = Object.keys(s.mine);
    v.mineCount = String(ids.length); v.hasMine = ids.length > 0; v.noMine = ids.length === 0;
    const sel = byId(s.sel), open = byId(s.open), om = open ? s.mine[open.id] : null, oms = open ? milestones(open) : [];
    const msNow = open ? oms[Math.min(s.msi, oms.length - 1)] : null;
    v.kicker = { checkout: 'Checkout', detail: sel ? (sel.kind === 'plan' ? 'Projects plan' : 'In your course') : '', project: 'Project', ms: open ? open.name + ', milestone ' + (s.msi + 1) + ' of ' + oms.length : '' }[s.view] || 'Build';
    v.pageTitle = { checkout: 'Add the Projects plan', detail: sel ? sel.name : '', project: open ? open.name : '', ms: msNow ? msNow.name : '' }[s.view] || 'Projects';
    const act = (p) => {
      const st = this.status(p);
      return { st: st, label: { done: 'Finished', mine: 'In your projects', locked: p.opens, buy: 'Projects plan', add: 'In your Projects plan', start: 'Included in your course' }[st],
        btn: { done: 'View', mine: 'Continue', locked: 'Details', buy: 'Get it with Projects plan', add: 'Add to my projects', start: 'Start project' }[st] };
    };
    const doAct = (p) => {
      const st = this.status(p);
      if (st === 'mine' || st === 'done') this.go('project', { open: p.id, made: '' });
      else if (st === 'buy') this.go('checkout', { sel: p.id, from: p.id, pay: 'review' });
      else if (st === 'add' || st === 'start') this.addProject(p.id);
      else this.go('detail', { sel: p.id });
    };
    // catalog
    ['all', 'course', 'plan'].forEach((k) => { v['f_' + k] = s.filter === k ? 'true' : 'false'; v['setF_' + k] = () => this.setState({ filter: k }); });
    v.cards = PROJECTS.filter((p) => s.filter === 'all' || p.kind === s.filter).map((p) => {
      const a = act(p);
      return { name: p.name, desc: p.desc, topics: p.topics, hours: p.hours, level: p.level, kind: p.kind, st: a.st, label: a.label, btn: a.btn, a0: p.k[0], a1: p.k[1], a2: p.k[2],
        ms: milestones(p).length + ' milestones', open: () => this.go('detail', { sel: p.id }), act: () => doAct(p) };
    });
    v.catCount = String(v.cards.length);
    v.planOn = s.plan; v.planOff = !s.plan; v.planCount = String(PROJECTS.filter((p) => p.kind === 'plan').length);
    v.toCheckout = () => this.go('checkout', { from: '', pay: s.plan ? 'done' : 'review' });
    if (sel) {
      const a = act(sel);
      v.dDesc = sel.desc; v.dIn = sel.inp; v.dOut = sel.out; v.dTopics = sel.topics; v.dHours = sel.hours; v.dLevel = sel.level; v.dOpens = sel.opens;
      v.dBtn = a.btn; v.dAct = () => doAct(sel); v.dLocked = a.st === 'locked'; v.dCan = a.st !== 'locked';
      v.dMs = milestones(sel).map((m, i) => ({ n: String(i + 1), t: m.name, g: m.goal }));
      v.dk0 = sel.k[0]; v.dk1 = sel.k[1]; v.dk2 = sel.k[2]; v.dKind = sel.kind === 'plan' ? 'Projects plan' : 'Included in your course';
    }
    v.backCatalog = () => this.go('catalog');
    // my projects
    const list = ids.map((id) => ({ id: id, p: byId(id), m: s.mine[id] })).sort((a, b) => b.m.at - a.m.at);
    v.wip = list.filter((x) => x.m.cur < milestones(x.p).length).map(({ id, p, m }) => {
      const ms = milestones(p);
      return { name: p.name, desc: p.desc, line: 'Milestone ' + (m.cur + 1) + ' of ' + ms.length + ': ' + ms[m.cur].name, pct: Math.round(m.cur / ms.length * 100) + '%', repo: SITE + slug(p.name),
        commits: m.commits.length + (m.commits.length === 1 ? ' commit' : ' commits'), go: () => this.go('project', { open: id, made: '' }) };
    });
    v.hasWip = v.wip.length > 0;
    v.done = list.filter((x) => x.m.cur >= milestones(x.p).length).map(({ id, p, m }) => ({
      name: p.name, desc: p.desc, when: m.when || 'Finished', a0: p.k[0], a1: p.k[1], a2: p.k[2],
      h: s.push[id] ? 'done' : s.busy === 'push-' + id ? 'busy' : gh ? 'todo' : 'nogh', repo: (gh ? gh.user : 'you') + '/katcode-' + slug(p.name),
      push: () => this.pushGh(id), open: () => this.go('project', { open: id, made: '' }) }));
    v.hasDone = v.done.length > 0;
    const first = PROJECTS.find((p) => this.status(p) === 'start');
    v.firstName = first ? first.name : ''; v.hasFirst = !!first; v.noFirst = !first;
    v.startFirst = () => first && this.addProject(first.id);
    // checkout
    const from = byId(s.from);
    v.coFor = from ? from.name : 'Projects plan'; v.addon = String(ADDON); v.newTotal = String(BASE + ADDON);
    v.coReview = s.pay === 'review'; v.coPaying = s.pay === 'paying'; v.coDone = s.pay === 'done';
    v.payNow = () => this.pay(); v.addFrom = () => from && this.addProject(from.id); v.hasFrom = !!from;
    // a project: repository, milestones, commits
    if (open && om) {
      const finished = om.cur >= oms.length;
      v.repoName = slug(open.name); v.repoPath = SITE + slug(open.name); v.repoMade = 'Created ' + (om.made === 'Today' ? 'today' : om.made);
      v.repoCount = om.commits.length + (om.commits.length === 1 ? ' commit' : ' commits') + ' on main';
      v.ghRepo = (gh ? gh.user : 'you') + '/katcode-' + slug(open.name); v.pushed = !!s.push[open.id]; v.notPushed = !s.push[open.id];
      v.justMade = s.made === open.id;
      v.pIn = open.inp; v.pOut = open.out; v.pDesc = open.desc;
      v.pMs = oms.map((m, i) => {
        const st = i < om.cur ? 'done' : i === om.cur ? 'now' : 'next';
        const c = om.commits.find((x) => x.ms === i + 1);
        return { n: String(i + 1), t: m.name, g: m.goal, st: st, tag: st === 'done' ? (c ? 'Done in ' + c.h : 'Done') : st === 'now' ? 'In progress' : 'Not started',
          go: () => this.go('ms', { msi: i, tab: m.hand ? 'logic' : 'logic', msg: '' }) };
      });
      v.pCommits = om.commits.map((c) => ({ h: c.h, msg: c.msg, when: c.when, tag: c.ms ? 'Milestone ' + c.ms : '' }));
      v.pFinished = finished; v.pOpen = !finished;
      v.contLabel = finished ? 'Finished' : 'Continue: milestone ' + (om.cur + 1);
      v.contGo = () => this.go('ms', { msi: Math.min(om.cur, oms.length - 1), tab: 'logic', msg: '' });
      v.pushIt = () => this.pushGh(open.id); v.pushBusy = s.busy === 'push-' + open.id; v.pushTodo = !s.push[open.id] && s.busy !== 'push-' + open.id;
    }
    v.backMine = () => this.go('mine');
    v.backProject = () => this.go('project', { made: '' });
    // a milestone: Logic and Code
    if (open && om && msNow) {
      const i = s.msi, last = oms.length - 1;
      v.isHand = !!msNow.hand; v.notHand = !msNow.hand;
      v.msGoal = msNow.goal; v.msQ = msNow.q || '';
      v.msSt = i < om.cur ? 'done' : i === om.cur ? 'now' : 'next';
      v.msTag = { done: 'Done', now: 'In progress', next: 'Comes after milestone ' + (om.cur + 1) }[v.msSt];
      v.tLogic = s.tab === 'logic' ? 'true' : 'false'; v.tCode = s.tab === 'code' ? 'true' : 'false';
      v.inLogic = s.tab === 'logic'; v.inCode = s.tab === 'code';
      v.toLogic = () => this.setState({ tab: 'logic' }); v.toCode = () => this.setState({ tab: 'code' });
      v.hasPrev = i > 0; v.hasNext = i < last;
      v.prevName = i > 0 ? (i) + '. ' + oms[i - 1].name : ''; v.nextName = i < last ? (i + 2) + '. ' + oms[i + 1].name : '';
      v.goPrev = () => this.go('ms', { msi: i - 1, msg: '' }); v.goNext = () => this.go('ms', { msi: i + 1, msg: '' });
      // logic: which part of the flowchart this milestone covers
      v.isTuck = open.id === 'tuck'; v.notTuck = open.id !== 'tuck';
      v.lgCur = String(Math.min(i, 3));
      const code = oms.filter((x) => !x.hand);
      [0, 1, 2].forEach((k) => { const m = code[k]; v['lg' + k] = m ? (m.kind ? KLABEL[m.kind] : m.name) : ''; v['lk' + k] = m && m.kind ? KSHAPE[m.kind] : 'rect'; });
      // code
      v.file = open.cls + '.java'; v.code = om.code;
      v.onCode = (e) => this.patch(open.id, { code: e.target.value, ran: null, dirty: true });
      v.reset = () => this.patch(open.id, { code: open.id === 'tuck' ? TUCK_CODE : starter(open), ran: null, dirty: true });
      v.run = () => this.run(open.id); v.running = s.running; v.notRunning = !s.running;
      const ran = om.ran;
      v.ckWhat = msNow.goal; v.ckSt = !ran || msNow.hand ? 'none' : ran[i] ? 'pass' : 'fail'; v.ckM = v.ckSt === 'pass' ? '✓' : v.ckSt === 'fail' ? '✕' : '';
      v.ckWhy = v.ckSt === 'fail' ? msNow.fail : '';
      const before = ran ? ran.slice(0, i) : [], broke = before.filter((x) => !x).length;
      v.ckBefore = !ran ? '' : i === 0 ? '' : broke ? broke + ' earlier milestone' + (broke === 1 ? ' no longer passes' : 's no longer pass') + '. Check what changed.' : 'Earlier milestones still pass.';
      v.ckBreak = broke > 0 ? 'true' : 'false';
      v.runLine = s.running ? 'Running your program with the sample input' : !ran ? 'Run the checks to see if this milestone passes.' : ran[i] ? 'This milestone passes.' : 'Not yet. Fix it and run again.';
      const passesNow = !!(ran && ran[i]) && i === om.cur;
      v.msg = s.msg; v.onMsg = (e) => this.setState({ msg: e.target.value });
      v.msgPh = passesNow ? msNow.name : 'What did you change?';
      v.canCommit = om.dirty || passesNow; v.cantCommit = !v.canCommit;
      v.commitBtn = passesNow ? 'Commit and finish milestone ' + (i + 1) : 'Commit';
      v.commitNote = passesNow ? 'This finishes the milestone and opens the next one.' : om.dirty ? 'Saves your code to ' + slug(open.name) + ' on main.' : 'Nothing new to commit. Change the code first.';
      v.doCommit = () => { if (this.state.mine[open.id].dirty || passesNow) this.commit(open.id, this.state.msg); };
      v.lastCommit = om.commits[0] ? om.commits[0].h + ': ' + om.commits[0].msg : '';
      // hand in
      const readyHand = msNow.hand && om.cur === last;
      v.handReady = readyHand && s.busy !== 'hand'; v.handBusy = s.busy === 'hand'; v.handDone = msNow.hand && om.cur > last; v.handWait = msNow.hand && om.cur < last;
      v.handIt = () => this.handIn(open.id);
      v.handLeft = String(last - om.cur);
    }
    return v;
  }
}

