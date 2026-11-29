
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

// KATCODE hackathons: what is next, what you are registered for, your team (made with a code, no chat), and how you placed before.
const nextSat = () => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); d.setHours(9, 0, 0, 0); return d.getTime(); };
const EVENTS = {
  mini: { name: 'Mini hackathon', when: 'Saturday, 09:00 to 12:00, online', format: 'Teams of three', about: 'Get a brief at 09:00, map the logic as a flowchart, build it in Java and show it in three minutes.',
    at: nextSat, base: 38, team: 'auto',
    plan: [['09:00', 'Brief released', 'Read it with your team.'], ['09:20', 'Map the logic', 'Agree on one flowchart before any code.'], ['10:00', 'Build', 'Write it in Java.'], ['11:30', 'Show it', 'Three minutes per team: the flowchart, then the program running.'], ['12:00', 'Results', 'Points for every team that finishes.']],
    rules: ['Java only, in the KATCODE editor or your own.', 'Flowchart first: it is part of the mark.', 'Hand in through GitHub before 11:30.', 'Work only with your own team.'] },
  summer: { name: 'KATCODE Summer Hack', when: 'Saturday 29 November, 09:00 to 17:00, online', format: 'Teams of up to four', about: 'Build a tool for a small business in one day: a spaza shop, a hair salon or a taxi association.',
    at: () => new Date(2026, 10, 29, 9).getTime(), base: 112, team: 'code',
    plan: [['09:00', 'Brief released', 'Three businesses to choose from.'], ['09:30', 'Map the logic', 'Flowchart due at 11:00.'], ['11:00', 'Build', 'Five hours to build and test.'], ['16:00', 'Hand in', 'Through GitHub, with your flowchart.'], ['16:30', 'Results', 'Top three teams get 300, 200 and 100 points and a badge.']],
    rules: ['Java only.', 'Flowchart first: it is part of the mark.', 'Hand in through GitHub before 16:00.', 'Teams are made with a team code. There is no chat on KATCODE, so agree how you will talk before the day.'] },
  sprint: { name: 'Logic Sprint: Loops', when: 'Saturday 6 December, 10:00 to 12:00, online', format: 'Solo', about: 'Five loop puzzles against the clock. Solve them as flowcharts first, then in code.',
    at: () => new Date(2026, 11, 6, 10).getTime(), base: 54, team: 'solo',
    plan: [['10:00', 'Puzzles open', 'All five at once.'], ['11:45', 'Last hand-in', 'Your best answers count.'], ['12:00', 'Results', 'Points for each puzzle solved.']],
    rules: ['Solo: no teams.', 'Java only.', 'Each puzzle needs a flowchart and code.'] } };
const fmt = (ms) => { const D = Math.floor(ms / 864e5), H = Math.floor(ms / 36e5) % 24, M = Math.floor(ms / 6e4) % 60; return [[D, D === 1 ? 'day' : 'days'], [H, H === 1 ? 'hour' : 'hours'], [M, 'min']]; };
class Component extends DashBase {
  constructor(props) {
    super(props);
    let reg = { summer: true }; try { reg = Object.assign(reg, JSON.parse(localStorage.getItem('katcode-hack-reg') || '{}')); } catch (e) {}
    Object.assign(this.state, { page: 'hack', view: 'list', ev: 'mini', reg: reg, inTeam: true, code: '', codeErr: '', askLeave: false });
  }
  setReg(id, on) { const reg = Object.assign({}, this.state.reg); reg[id] = on; try { localStorage.setItem('katcode-hack-reg', JSON.stringify(reg)); } catch (e) {} this.setState({ reg: reg }); }
  go(view, extra) { this.setState(Object.assign({ view: view }, extra || {})); try { window.scrollTo({ top: 0 }); } catch (e) {} }
  renderVals() {
    const v = super.renderVals(), s = this.state;
    v.inList = s.view === 'list'; v.inEvent = s.view === 'event';
    // next event: the mini hackathon
    const m = EVENTS.mini, left = Math.max(0, m.at() - s.now);
    v.cd = fmt(left).map(([n, l]) => ({ n: String(n).padStart(2, '0'), l: l }));
    v.miniDate = new Date(m.at()).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' }) + ', 09:00 to 12:00';
    v.miniReg = s.reg.mini ? 'true' : 'false'; v.miniRegText = s.reg.mini ? 'You are going' : 'Register';
    v.miniCount = String(m.base + (s.reg.mini ? 1 : 0)) + ' registered';
    v.toggleMini = () => this.setReg('mini', !s.reg.mini);
    v.sprintReg = s.reg.sprint ? 'true' : 'false'; v.sprintText = s.reg.sprint ? 'Registered' : 'Register'; v.toggleSprint = () => this.setReg('sprint', !s.reg.sprint);
    const sd = Math.ceil((EVENTS.summer.at() - s.now) / 864e5); v.summerIn = sd > 1 ? 'In ' + sd + ' days' : sd === 1 ? 'Tomorrow' : 'Today';
    const pd = Math.ceil((EVENTS.sprint.at() - s.now) / 864e5); v.sprintIn = 'In ' + pd + ' days';
    ['mini', 'summer', 'sprint'].forEach((k) => { v['open_' + k] = () => this.go('event', { ev: k }); });
    v.backList = () => this.go('list');
    // event detail
    const e = EVENTS[s.ev];
    v.eName = e.name; v.eWhen = s.ev === 'mini' ? v.miniDate + ', online' : e.when; v.eFormat = e.format; v.eAbout = e.about;
    v.ePlan = e.plan.map(([t, a, b]) => ({ t: t, a: a, b: b })); v.eRules = e.rules.map((r) => ({ r: r }));
    v.eCd = fmt(Math.max(0, e.at() - s.now)).map(([n, l]) => ({ n: String(n).padStart(2, '0'), l: l }));
    const on = !!s.reg[s.ev]; v.eOn = on; v.eOff = !on; v.eCount = String(e.base + (on && s.ev !== 'summer' ? 1 : 0)) + ' registered';
    v.eReg = () => this.setReg(s.ev, true); v.eUnreg = () => this.setReg(s.ev, false);
    v.teamCode = e.team === 'code' && on; v.teamAuto = e.team === 'auto' && on; v.teamSolo = e.team === 'solo';
    v.inTeam = s.inTeam; v.noTeam = !s.inTeam;
    v.askLeave = () => this.setState({ askLeave: true }); v.leaveShow = s.askLeave; v.keepTeam = () => this.setState({ askLeave: false });
    v.leaveKey = (ev) => { if (ev && ev.key === 'Escape') this.setState({ askLeave: false }); };
    v.doLeave = () => this.setState({ inTeam: false, askLeave: false });
    v.code = s.code; v.codeErr = s.codeErr; v.hasErr = !!s.codeErr;
    v.onCode = (ev) => this.setState({ code: ev.target.value.toUpperCase(), codeErr: '' });
    v.join = () => { const c = (this.state.code || '').trim(); if (/^NP-?4821$/.test(c)) this.setState({ inTeam: true, code: '', codeErr: '' }); else this.setState({ codeErr: c ? 'No team has the code ' + c + '. Check it with your team.' : 'Type the code your team gave you.' }); };
    v.place = () => this.setState({ inTeam: true });
    v.ghWarn = !s.gh;
    return v;
  }
}

