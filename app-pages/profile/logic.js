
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

// KATCODE profile: who you are, how far your logic skills have come, and what shapes your learning
const LEVELS = ['Novice', 'Beginner', 'Vibe coder'];
const GOALS = ['Pass a university module', 'Get an internship or job', 'Build my own app or project', 'Change careers', 'Just curious'];
const YEARS = ['1st year', '2nd year', '3rd year', 'Honours or postgraduate'];
const UNIS = ['UNISA', 'University of Johannesburg', 'University of Pretoria', 'Wits University', 'University of Cape Town', 'Stellenbosch University', 'Tshwane University of Technology'];
// mastery from quizzes and tests, sample data; null means the module is not open yet
const SKILLS = [['Sequence', 0.9], ['Input and output', 0.75], ['Decisions', 0.55], ['Loops', 0.2], ['Methods', null]];
// top and height of each symbol inside its 120 by 84 drawing, so the fill matches the shape
const BOX = [[16, 52], [16, 52], [6, 72], [16, 52], [16, 52]];
const AV = [['var(--ink)', 'var(--on-ink)'], ['#2F55D4', '#F4F4FA'], ['#1E9E62', '#F4F4FA'], ['#E6A01A', '#12112A'], ['#D23B32', '#F4F4FA']];
// hackathons, sample dates
const HACKS = [{ at: new Date(2026, 10, 29, 9) }, { at: new Date(2026, 11, 13, 10) }];
const OPENS = ['Not looking right now', 'Open to internships', 'Open to part-time work', 'Open to collaborate'];
// goal, university and year of study can change, but not often: how long to wait after a change, and when each last changed (sample)
const WAIT = { goal: 90, uni: 90, year: 180 };
const fmt = (d) => d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
const HANDLE_OK = /^[a-z0-9._]{3,20}$/i;
class Component extends DashBase {
  constructor(props) {
    super(props);
    Object.assign(this.state, {
      page: 'profile', edit: false, tried: false, toast: '', copied: false, streak: 4,
      unlocked: {}, p: { name: 'Thabo Mokoena', handle: 'thabo.m', bio: 'Learning Java to pass my first-year module, then building an app for my mom’s shop.', level: 1, goal: 0, uni: 0, year: 0, pub: true, proj: true, hack: true, av: 0, changed: { goal: new Date(2026, 2, 3), uni: new Date(2026, 10, 1), year: new Date(2026, 1, 2) }, head: 'I turn everyday problems into working Java programs, starting with the logic.', open: 1 }, reg1: false,
      f: null
    });
  }
  componentWillUnmount() { super.componentWillUnmount(); clearTimeout(this.tT); }
  flash(msg) { clearTimeout(this.tT); this.setState({ toast: msg }); this.tT = setTimeout(() => this.setState({ toast: '' }), 2400); }
  setF(k, val) { const f = Object.assign({}, this.state.f); f[k] = val; this.setState({ f: f }); }
  renderVals() {
    const v = super.renderVals(), s = this.state, p = s.p;
    const focus = (id) => setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 40);
    v.name = p.name; v.handle = p.handle; v.bio = p.bio; v.streak = String(s.streak);
    const ini = (n) => n.trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
    v.openOn = p.open > 0; v.openText = OPENS[p.open];
    v.avBg = AV[p.av][0]; v.avFg = AV[p.av][1];
    v.initials = p.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
    v.level = LEVELS[p.level]; v.goalText = GOALS[p.goal]; v.uni = UNIS[p.uni]; v.year = YEARS[p.year];
    v.module = 'Introduction to programming (Java)';
    v.uniChip = UNIS[p.uni] + ', ' + YEARS[p.year];
    // skills fill from the bottom once the page has drawn
    SKILLS.forEach(([name, m], i) => {
      v['sk' + i + '_st'] = m === null ? 'locked' : m >= 0.85 ? 'strong' : 'open';
      const [top, h] = BOX[i]; v['sk' + i + '_ty'] = (s.shown && m !== null ? top + (1 - m) * h : 84).toFixed(1) + 'px';
      v['sk' + i + '_t'] = m === null ? 'Opens in Topic 3' : Math.round(m * 100) + '%' + (m >= 0.85 ? ', strong' : '');
      v['sk' + i + '_sr'] = m === null ? name + ': not started' : name + ': ' + Math.round(m * 100) + ' per cent';
    });
    v.copyText = s.copied ? 'Link copied' : 'Copy profile link';
    v.copyLink = () => {
      const url = 'https://learn.katcode.co.za/u/' + p.handle;
      try { navigator.clipboard.writeText(url); } catch (e) {}
      this.setState({ copied: true }); this.flash('Profile link copied');
      setTimeout(() => this.setState({ copied: false }), 2400);
    };
    // edit profile is its own page: a copy of the profile is edited, and only saved when it is valid
    v.editShow = s.edit; v.inView = !s.edit;
    const top = () => { try { window.scrollTo({ top: 0 }); } catch (e) {} };
    v.openEdit = () => { this.setState({ edit: true, tried: false, unlocked: {}, f: Object.assign({}, this.state.p) }); top(); focus('pf-fname'); };
    v.closeEdit = () => { this.setState({ edit: false }); top(); focus('pf-editbtn'); };
        const f = s.f || p;
    const nameOk = f.name.trim().length > 0, handleOk = HANDLE_OK.test(f.handle);
    v.fName = f.name; v.fHandle = f.handle; v.fBio = f.bio; v.bioCount = f.bio.length + '/160';
    v.nameBad = s.tried && !nameOk ? 'true' : 'false'; v.handleBad = s.tried && !handleOk ? 'true' : 'false';
    v.showNameErr = s.tried && !nameOk; v.showHandleErr = s.tried && !handleOk;
    v.inName = (e) => this.setF('name', e.target.value);
    v.inHandle = (e) => this.setF('handle', e.target.value.replace(/^@/, '').replace(/\s/g, ''));
    v.inBio = (e) => this.setF('bio', e.target.value.slice(0, 160));
    LEVELS.forEach((l, i) => { v['lv_' + i] = f.level === i ? 'true' : 'false'; v['pickLv_' + i] = () => this.setF('level', i); });
    const sel = (key, list, hole) => { v[hole + 'Val'] = list[f[key]]; v[hole] = (e) => this.setF(key, list.indexOf(e.target.value)); };
    sel('goal', GOALS, 'selGoal'); sel('uni', UNIS, 'selUni'); sel('year', YEARS, 'selYear');
    v.fPublic = f.pub ? 'true' : 'false'; v.fPublicT = () => this.setF('pub', !f.pub);
    v.fProj = f.proj ? 'true' : 'false'; v.fProjT = () => this.setF('proj', !f.proj);
    v.fHack = f.hack ? 'true' : 'false'; v.fHackT = () => this.setF('hack', !f.hack);
    v.fHead = f.head; v.headCount = f.head.length + '/90'; v.inHead = (e) => this.setF('head', e.target.value.slice(0, 90));
    v.fHeadShow = f.head.trim() || 'Add a headline that says what you can do.';
    v.fOpenOn = f.open > 0; v.fOpenText = OPENS[f.open];
    OPENS.forEach((o, i) => { v['op_' + i] = f.open === i ? 'true' : 'false'; v['pickOp_' + i] = () => this.setF('open', i); });
    AV.forEach((c, i) => { v['av_' + i] = f.av === i ? 'true' : 'false'; v['pickAv_' + i] = () => this.setF('av', i); });
    v.fAvBg = AV[f.av][0]; v.fAvFg = AV[f.av][1]; v.fInitials = ini(f.name);
    v.fNameShow = f.name.trim() || 'Your name'; v.fBioShow = f.bio.trim() || 'Add a short bio.'; v.fUniChip = UNIS[f.uni] + ', ' + YEARS[f.year]; v.fLevel = LEVELS[f.level];
    const dirty = !!s.f && Object.keys(p).some((k) => k !== 'changed' && p[k] !== f[k]);
    const LISTS = { goal: GOALS, uni: UNIS, year: YEARS };
    Object.keys(WAIT).forEach((k) => {
      const last = p.changed[k], next = new Date(last.getTime() + WAIT[k] * 864e5), can = s.now >= next.getTime(), open = !!s.unlocked[k];
      const after = new Date(s.now + WAIT[k] * 864e5);
      v[k + '_val'] = LISTS[k][f[k]]; v[k + '_editing'] = open; v[k + '_view'] = !open; v[k + '_wait'] = !can; v[k + '_canBtn'] = can && !open;
      v[k + '_note'] = open ? 'After you save, you can change this again on ' + fmt(after) + '.' : can ? 'You can change this once every ' + WAIT[k] + ' days.' : 'Changed on ' + fmt(last) + '. You can change it again on ' + fmt(next) + '.';
      v[k + '_open'] = () => { const u = Object.assign({}, this.state.unlocked); u[k] = true; this.setState({ unlocked: u }); };
      v[k + '_cancel'] = () => { const u = Object.assign({}, this.state.unlocked); delete u[k]; this.setF(k, this.state.p[k]); this.setState({ unlocked: u }); };
    });
    v.dirtyS = dirty ? 'true' : 'false'; v.dirtyText = dirty ? 'You have unsaved changes' : 'No changes yet'; v.saveDis = dirty ? 'false' : 'true';
    v.saveEdit = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!dirty) return;
      if (!nameOk || !handleOk) { this.setState({ tried: true }); focus(!nameOk ? 'pf-fname' : 'pf-fhandle'); return; }
      const changed = Object.assign({}, p.changed); Object.keys(WAIT).forEach((k) => { if (f[k] !== p[k]) changed[k] = new Date(this.state.now); });
      this.setState({ p: Object.assign({}, f, { name: f.name.trim(), bio: f.bio.trim(), head: f.head.trim(), changed: changed }), edit: false, unlocked: {} });
      top(); this.flash('Profile saved'); focus('pf-editbtn');
    };
    // hackathons: days to go, and registering for an open one
    HACKS.forEach((h, i) => { const d = Math.ceil((h.at - s.now) / 864e5); v['hkIn' + i] = d > 1 ? 'In ' + d + ' days' : d === 1 ? 'Tomorrow' : d === 0 ? 'Today' : 'Finished'; });
    v.hkReg1 = () => { this.setState({ reg1: !this.state.reg1 }); this.flash(this.state.reg1 ? 'Registration cancelled' : 'You are registered for Logic Sprint: Loops'); };
    v.hkRegP1 = s.reg1 ? 'true' : 'false'; v.hkRegT1 = s.reg1 ? 'Registered' : 'Register';
    v.toastOn = s.toast ? 'true' : 'false'; v.toastText = s.toast;
    return v;
  }
}

