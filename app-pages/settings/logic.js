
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

// KATCODE settings: every change saves straight away, and a small "Saved" confirms it.
// Email and password changes need a deliberate step; deleting the account needs DELETE typed in.
const SECS = ['account', 'notify', 'prefs', 'privacy', 'danger'];
const EMAILS = ['lessons', 'due', 'hack', 'weekly'];
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
class Component extends DashBase {
  constructor(props) {
    super(props);
    Object.assign(this.state, {
      page: 'settings', sec: 'account', saved: false,
      email: 'thabo@example.com', em: 'view', emNew: '', emCodeV: '', emTried: false,
      pw: 'view', pwC: '', pwN: '', pwTried: false, pwOthers: true, pwChanged: 'Last changed 3 March 2026',
      n: { lessons: true, due: true, hack: true, weekly: false },
      goalI: 1, speed: 1, pub: true, board: true, del: 'view', delTxt: ''
    });
  }
  componentWillUnmount() { super.componentWillUnmount(); clearTimeout(this.sT); }
  saved(patch) { this.setState(Object.assign({ saved: true }, patch || {})); clearTimeout(this.sT); this.sT = setTimeout(() => this.setState({ saved: false }), 1800); }
  focus(id) { setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 40); }
  renderVals() {
    const v = super.renderVals(), s = this.state;
    v.savedOn = s.saved ? 'true' : 'false'; v.savedText = 'Saved';
    // section links scroll to the card
    SECS.forEach((k) => {
      v['cur_' + k] = s.sec === k ? 'true' : 'false';
      v['go_' + k] = (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ sec: k }); try { document.getElementById('st-' + k).scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} };
    });
    // email: new address, then a code sent to it
    v.email = s.email; v.emView = s.em === 'view'; v.emAsk = s.em === 'ask'; v.emCode = s.em === 'code';
    v.emNew = s.emNew; v.emCodeV = s.emCodeV;
    const emOk = EMAIL_OK.test(s.emNew.trim()) && s.emNew.trim() !== s.email;
    v.emBad = s.emTried && !emOk ? 'true' : 'false'; v.emErr = s.emTried && !emOk;
    v.emOpen = () => { this.setState({ em: 'ask', emNew: '', emTried: false }); this.focus('st-nem'); };
    v.emIn = (e) => this.setState({ emNew: e.target.value });
    v.emCancel = () => this.setState({ em: 'view', emCodeV: '' });
    v.emSend = () => { if (!emOk) { this.setState({ emTried: true }); this.focus('st-nem'); return; } this.setState({ em: 'code', emCodeV: '' }); this.focus('st-code'); };
    v.emCodeIn = (e) => this.setState({ emCodeV: e.target.value.replace(/\D/g, '').slice(0, 6) });
    v.emVerDis = s.emCodeV.length === 6 ? 'false' : 'true';
    v.emVerify = () => { if (s.emCodeV.length !== 6) return; this.saved({ email: s.emNew.trim(), em: 'view', emCodeV: '' }); };
    // password
    const score = (p) => { let n = 0; if (p.length >= 8) n++; if (p.length >= 12) n++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++; if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) n++; return p ? Math.max(1, n) : 0; };
    const sc = score(s.pwN);
    v.pwLast = s.pwChanged; v.pwView = s.pw === 'view'; v.pwEdit = s.pw === 'edit';
    for (let i = 1; i <= 4; i++) v['pwB' + i] = sc >= i ? 'true' : 'false';
    v.pwLvl = String(sc); v.pwStrength = ['Use at least 8 characters', 'Weak', 'Fair', 'Strong', 'Very strong'][sc];
    const pwOk = s.pwC.length > 0 && s.pwN.length >= 8 && s.pwN !== s.pwC;
    v.pwCBad = s.pwTried && !s.pwC ? 'true' : 'false'; v.pwNBad = s.pwTried && !(s.pwN.length >= 8 && s.pwN !== s.pwC) ? 'true' : 'false';
    v.pwErr = s.pwTried && !pwOk;
    v.pwErrText = !s.pwC ? 'Enter your current password.' : s.pwN.length < 8 ? 'Your new password needs at least 8 characters.' : 'Choose a new password that is different from your current one.';
    v.pwOpen = () => { this.setState({ pw: 'edit', pwC: '', pwN: '', pwTried: false }); this.focus('st-pwc'); };
    v.pwCancel = () => this.setState({ pw: 'view' });
    v.pwCIn = (e) => this.setState({ pwC: e.target.value }); v.pwNIn = (e) => this.setState({ pwN: e.target.value });
    v.pwOthers = s.pwOthers; v.pwOthersT = () => this.setState({ pwOthers: !this.state.pwOthers });
    v.pwSave = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!pwOk) { this.setState({ pwTried: true }); this.focus(!s.pwC ? 'st-pwc' : 'st-pwn'); return; }
      this.saved({ pw: 'view', pwC: '', pwN: '', pwChanged: 'Changed just now' });
    };
    // notifications
    EMAILS.forEach((k) => { v['n_' + k] = s.n[k] ? 'true' : 'false'; v['n_' + k + 'T'] = () => { const n = Object.assign({}, this.state.n); n[k] = !n[k]; this.saved({ n: n }); }; });
    const flip = (k) => () => this.saved({ [k]: !this.state[k] });
    ['pub', 'board'].forEach((k) => { v[k] = s[k] ? 'true' : 'false'; v[k + 'T'] = flip(k); });
    v.saver = s.ds ? 'true' : 'false'; v.saverT = () => this.saved({ ds: !this.state.ds });
    const segs = { goal: ['goalI', 3], speed: ['speed', 3] };
    Object.keys(segs).forEach((h) => { const [k, n] = segs[h]; for (let i = 0; i < n; i++) { v[h + '_' + i] = s[k] === i ? 'true' : 'false'; v[h + 'P_' + i] = () => this.saved({ [k]: i }); } });
    // theme buttons save too
    ['light', 'dark', 'system'].forEach((t) => { const f = v['th_' + t]; v['th_' + t] = () => { f(); this.saved(); }; });
    // delete account
    v.delView = s.del === 'view'; v.delAsk = s.del === 'ask'; v.delTxt = s.delTxt;
    v.delOpen = () => { this.setState({ del: 'ask', delTxt: '' }); this.focus('st-delc'); };
    v.delCancel = () => this.setState({ del: 'view' });
    v.delIn = (e) => this.setState({ delTxt: e.target.value });
    v.delDis = s.delTxt.trim() === 'DELETE' ? 'false' : 'true';
    // the real product deletes the account here and signs out
    v.delGo = () => { if (s.delTxt.trim() !== 'DELETE') return; this.setState({ del: 'view', delTxt: '' }); };
    return v;
  }
}

