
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

// KATCODE leaderboard: points from lessons, quizzes, tests, projects and hackathons. Others show as first name and surname initial only.
const NAMES = [['Lerato', 'D'], ['Sipho', 'N'], ['Ayesha', 'P'], ['Johan', 'V'], ['Nomsa', 'K'], ['Kagiso', 'M'], ['Zanele', 'M'], ['Pieter', 'B'], ['Thandiwe', 'N'], ['Ruan', 'P'],
  ['Naledi', 'S'], ['Yusuf', 'A'], ['Precious', 'M'], ['Tshepo', 'S'], ['Megan', 'N'], ['Lwazi', 'Z'], ['Busi', 'H'], ['Ethan', 'J'], ['Palesa', 'T'], ['Andile', 'G'], ['Chloe', 'F'], ['Mpho', 'R']];
const UNIS = ['Wits', 'UCT', 'UJ', 'UP', 'Stellenbosch', 'UKZN', 'TUT', 'UNISA', 'NWU', 'Rhodes'];
const COLS = ['#2F55D4', '#1E9E62', '#E6A01A', '#D23B32', '#6A4BC4', '#0F7B8A'];
// where you are in each view, and your points there
const ME = { uni: { week: [4, 240], month: [7, 860], all: [12, 1980] }, sa: { week: [41, 240], month: [96, 860], all: [318, 1980] } };
const STEP = { week: 22, month: 46, all: 64 };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
class Component extends DashBase {
  constructor(props) {
    super(props);
    let show = true; try { show = localStorage.getItem('katcode-lb-show') !== 'no'; } catch (e) {}
    Object.assign(this.state, { page: 'board', scope: 'uni', period: 'week', show: show });
  }
  person(rank, scope, period) {
    const k = (rank * 7 + (scope === 'sa' ? 5 : 0) + (period === 'week' ? 0 : period === 'month' ? 3 : 9)) % NAMES.length, n = NAMES[k];
    const [myRank, myPts] = ME[scope][period];
    const pts = myPts + (myRank - rank) * STEP[period] + (rank <= 3 ? (4 - rank) * STEP[period] : 0);
    const raw = Math.max(10, pts);
    const mv = ((rank * 13 + k) % 7) - 3;
    return { rank: '#' + rank, ini: n[0][0] + n[1], bg: COLS[k % COLS.length], name: n[0] + ' ' + n[1] + '.', pts: fmt(raw), raw: raw,
      meta: scope === 'sa' ? UNIS[(rank * 3 + k) % UNIS.length] : 'Year ' + (1 + (k % 3)), you: 'false', gap: 'false',
      mv: period === 'week' ? (mv > 0 ? '▲ ' + mv : mv < 0 ? '▼ ' + -mv : 'Same') : '', mvd: mv > 0 ? 'up' : mv < 0 ? 'down' : 'same' };
  }
  renderVals() {
    const v = super.renderVals(), s = this.state;
    const [myRank, myPts] = ME[s.scope][s.period];
    const me = { rank: '#' + myRank, ini: 'TM', bg: 'var(--ink)', name: s.show ? 'Thabo M. (you)' : 'You (hidden from others)', pts: fmt(myPts), meta: s.scope === 'sa' ? 'UNISA' : 'Year 1',
      you: 'true', gap: 'false', mv: s.period === 'week' ? '▲ 3' : '', mvd: 'up' };
    const list = [];
    for (let r = 4; r <= 10; r++) list.push(r === myRank ? me : this.person(r, s.scope, s.period));
    if (myRank > 10) {
      if (myRank > 12) list.push({ rank: '', ini: '', bg: 'transparent', name: '', pts: '', meta: '', you: 'false', gap: 'true', mv: '', mvd: '' });
      [myRank - 1, myRank, myRank + 1].forEach((r) => { if (r > 10) list.push(r === myRank ? me : this.person(r, s.scope, s.period)); });
    }
    v.rows = list;
    const pod = [1, 2, 3].map((r) => this.person(r, s.scope, s.period));
    [0, 1, 2].forEach((i) => { const p = pod[i]; v['p' + (i + 1) + 'n'] = p.name; v['p' + (i + 1) + 'm'] = p.meta; v['p' + (i + 1) + 'pts'] = p.pts; });
    const above = myRank > 1 ? this.person(myRank - 1, s.scope, s.period) : null;
    v.myRank = '#' + myRank; v.myPts = fmt(myPts);
    v.where = (s.scope === 'uni' ? 'at UNISA' : 'in South Africa') + ', ' + (s.period === 'week' ? 'this week' : s.period === 'month' ? 'this month' : 'all time');
    v.gapLine = above ? fmt(above.raw - myPts) + ' points behind ' + above.name + ' at ' + above.rank : 'You are first.';
    v.title = (s.scope === 'uni' ? 'UNISA' : 'South Africa') + ', ' + (s.period === 'week' ? 'this week' : s.period === 'month' ? 'this month' : 'all time');
    v.weekNote = s.period === 'week' ? 'Resets on Monday at 00:00. Arrows show places moved since last week.' : s.period === 'month' ? 'Resets on the 1st of every month.' : 'Every point you have earned on KATCODE.';
    ['uni', 'sa'].forEach((k) => { v['sc_' + k] = s.scope === k ? 'true' : 'false'; v['setSc_' + k] = () => this.setState({ scope: k }); });
    ['week', 'month', 'all'].forEach((k) => { v['pe_' + k] = s.period === k ? 'true' : 'false'; v['setPe_' + k] = () => this.setState({ period: k }); });
    v.showOn = s.show ? 'true' : 'false';
    v.toggleShow = () => { const n = !this.state.show; try { localStorage.setItem('katcode-lb-show', n ? 'yes' : 'no'); } catch (e) {} this.setState({ show: n }); };
    v.showLine = s.show ? 'Others see Thabo M. and your university.' : 'Others see an empty row in your place. Only you can see where you are.';
    return v;
  }
}

