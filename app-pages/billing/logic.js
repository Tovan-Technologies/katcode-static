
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

// KATCODE plans and billing: what you are on, the card it is paid with, and your receipts.
// Upgrade plan adds to what you have (for example a Projects plan on top of the course plan). The billing period never changes mid-plan.
// Change card is separate: it checks the new card with the bank (R0), then replaces the old one.
// upgrading adds to the plan you have. Placeholder add-ons and prices in rand, billed on the same period as the course plan.
const BASE = 99;
const ADDONS = [
  { id: 'projects', name: 'Projects plan', what: 'Build more: guided projects with flowchart and code, shown on your public profile.', month: 49, where: 'Find it under Projects.' },
  { id: 'prep', name: 'University test prep', what: 'Exam-style practice papers for your module, with memorandums.', month: 39, where: 'Find it under Assessments.' }
];
const fmtDate = (d) => d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
const luhn = (n) => { let s = 0, d = false; for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; } return s % 10 === 0; };
class Component extends DashBase {
  constructor(props) {
    super(props);
    const now = new Date(), renew = new Date(now.getFullYear(), now.getMonth() + (now.getDate() >= 19 ? 1 : 0), 19);
    // sample: a monthly plan since September, paid by Visa
    const bills = [0, 1, 2].map((k) => ({ what: 'Course plan, Java Foundations', at: new Date(renew.getFullYear(), renew.getMonth() - 1 - k, 19), card: 'Visa ending 4242', amt: 99 }));
    Object.assign(this.state, { page: 'billing', adds: {}, sel: {}, up: 'view', upDone: false, doneLine: '', renew: renew, cancel: 'view', cancelled: false,
      card: { brand: 'Visa', last4: '4242', exp: '08/28' }, cardStep: 'view', savedMsg: '', num: '', exp: '', cvc: '', cname: '', tried: false,
      bills: bills, fresh: -1 });
  }
  componentWillUnmount() { super.componentWillUnmount(); clearTimeout(this.pT); clearTimeout(this.cT); clearTimeout(this.mT); }
  focus(id) { setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 40); }
  renderVals() {
    const v = super.renderVals(), s = this.state, c = s.card, cardName = c.brand + ' ending ' + c.last4;
    // ---------- plan ----------
    const active = ADDONS.filter((x) => s.adds[x.id]);
    const total = BASE + active.filter((x) => !s.adds[x.id].ending).reduce((t, x) => t + x.month, 0);
    v.basePrice = String(BASE); v.total = String(BASE + active.reduce((t, x) => t + x.month, 0));
    v.renewDate = fmtDate(s.renew);
    v.planState = s.cancelled ? 'ending' : 'active';
    v.planStatus = s.cancelled ? 'Ends on ' + fmtDate(s.renew) : 'Renews on ' + fmtDate(s.renew);
    v.hasAdds = active.length > 0;
    v.adds = active.map((x) => {
      const ending = !!s.adds[x.id].ending;
      return { name: x.name, price: String(x.month), ending: ending ? 'true' : 'false', note: ending ? 'Removed from ' + fmtDate(s.renew) + '. You keep it until then.' : 'Added ' + fmtDate(s.adds[x.id].at),
        btn: ending ? 'Keep it' : 'Remove', al: (ending ? 'Keep ' : 'Remove ') + x.name,
        toggle: () => { const a2 = Object.assign({}, this.state.adds); a2[x.id] = Object.assign({}, a2[x.id], { ending: !ending }); this.setState({ adds: a2, upDone: false }); } };
    });
    v.canCancel = !s.cancelled && s.up === 'view'; v.isCancelled = s.cancelled;
    v.cancelView = s.cancel === 'view'; v.cancelAsk = s.cancel === 'ask';
    v.askCancel = () => this.setState({ cancel: 'ask' });
    v.keepPlan = () => this.setState({ cancel: 'view' });
    v.doCancel = () => this.setState({ cancel: 'view', cancelled: true });
    v.undoCancel = () => this.setState({ cancelled: false });
    // upgrade: add one or more add-ons; today you pay only for the days left in this period
    const DAY = 864e5, start = new Date(s.renew.getFullYear(), s.renew.getMonth() - 1, s.renew.getDate());
    const daysLeft = Math.max(1, Math.ceil((s.renew - s.now) / DAY)), periodDays = Math.round((s.renew - start) / DAY);
    const avail = ADDONS.filter((x) => !s.adds[x.id]);
    const chosen = avail.filter((x) => s.sel[x.id]);
    const upToday = Math.round(chosen.reduce((t, x) => t + x.month, 0) * daysLeft / periodDays);
    v.upBtn = s.up === 'view' && avail.length > 0 && !s.cancelled; v.upOpen = s.up !== 'view';
    v.avail = avail.map((x) => ({ name: x.name, price: String(x.month), what: x.what, on: s.sel[x.id] ? 'true' : 'false',
      pick: () => { const sel = Object.assign({}, this.state.sel); sel[x.id] = !sel[x.id]; this.setState({ sel: sel }); } }));
    v.anySel = chosen.length > 0; v.upToday = String(upToday); v.newTotal = String(total + chosen.reduce((t, x) => t + x.month, 0));
    v.upDis = !chosen.length || s.up === 'busy' ? 'true' : 'false';
    v.upText = s.up === 'busy' ? 'Paying' : chosen.length ? 'Add and pay R' + upToday : 'Choose what to add';
    v.openUp = () => this.setState({ up: 'open', sel: {}, upDone: false, cancel: 'view' });
    v.closeUp = () => this.setState({ up: 'view' });
    v.upDone = s.upDone; v.doneLine = s.doneLine;
    v.doUp = () => {
      if (!chosen.length || this.state.up === 'busy') return;
      this.setState({ up: 'busy' }); clearTimeout(this.mT);
      const label = this.state.card.brand + ' ending ' + this.state.card.last4;
      this.mT = setTimeout(() => {
        const a2 = Object.assign({}, this.state.adds); chosen.forEach((x) => { a2[x.id] = { at: new Date(), ending: false }; });
        const bills = [{ what: chosen.map((x) => x.name).join(' and ') + ', ' + daysLeft + ' days', at: new Date(), card: label, amt: upToday }].concat(this.state.bills);
        this.setState({ up: 'view', adds: a2, sel: {}, upDone: true, doneLine: chosen.map((x) => x.name).join(' and ') + ' added. ' + chosen.map((x) => x.where).join(' '), bills: bills, fresh: 0 });
      }, 1400);
    };
    // ---------- payment method ----------
    v.cardView = s.cardStep === 'view' || s.cardStep === 'saved'; v.cardEdit = s.cardStep === 'form'; v.cardBank = s.cardStep === 'bank'; v.cardSaved = s.cardStep === 'saved';
    v.cardBtn = v.cardView;
    v.cardLabel = cardName; v.cardExp = c.exp; v.cardBrandShort = c.brand.toUpperCase();
    v.cardUse = s.cancelled ? 'Saved for future payments' : 'Used for your plan';
    v.savedLine = s.savedMsg;
    v.openCard = () => { this.setState({ cardStep: 'form', num: '', exp: '', cvc: '', cname: '', tried: false }); this.focus('py-num'); };
    v.cancelCard = () => { clearTimeout(this.cT); this.setState({ cardStep: 'view' }); };
    const digits = s.num.replace(/\D/g, '');
    v.cNum = digits.replace(/(\d{4})(?=\d)/g, '$1 '); v.cExp = s.exp; v.cCvc = s.cvc; v.cName = s.cname;
    const brand = /^4/.test(digits) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(digits) ? 'Mastercard' : 'Card';
    v.brand = brand === 'Card' ? '' : brand.toUpperCase();
    v.newLabel = brand + ' ending ' + digits.slice(-4);
    v.inNum = (e) => this.setState({ num: e.target.value.replace(/\D/g, '').slice(0, 19) });
    v.inExp = (e) => { let d = e.target.value.replace(/\D/g, '').slice(0, 4); if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2); this.setState({ exp: d }); };
    v.inCvc = (e) => this.setState({ cvc: e.target.value.replace(/\D/g, '').slice(0, 4) });
    v.inName = (e) => this.setState({ cname: e.target.value });
    const today = new Date(s.now);
    const numOk = digits.length >= 13 && luhn(digits);
    const [mm, yy] = s.exp.split('/').map((x) => parseInt(x, 10));
    const expOk = mm >= 1 && mm <= 12 && yy >= 0 && new Date(2000 + yy, mm, 1) > today;
    const cvcOk = s.cvc.length >= 3, nameOk = s.cname.trim().length > 1;
    v.numBad = s.tried && !numOk ? 'true' : 'false'; v.expBad = s.tried && !expOk ? 'true' : 'false'; v.cvcBad = s.tried && !cvcOk ? 'true' : 'false'; v.nameBad = s.tried && !nameOk ? 'true' : 'false';
    v.cErr = s.tried && !(numOk && expOk && cvcOk && nameOk);
    v.cErrText = !numOk ? 'Check your card number. It looks incomplete or mistyped.' : !expOk ? 'Enter the expiry date as MM/YY. The card must not have expired.' : !cvcOk ? 'Enter the 3-digit security code from the back of your card.' : 'Enter the name as it appears on the card.';
    v.busyS = 'false'; v.saveText = 'Save card';
    // save card: check the details, ask the bank to approve (R0), then replace the old card
    v.saveCard = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!(numOk && expOk && cvcOk && nameOk)) { this.setState({ tried: true }); this.focus(!numOk ? 'py-num' : !expOk ? 'py-exp' : !cvcOk ? 'py-cvc' : 'py-name'); return; }
      this.setState({ cardStep: 'bank' }); clearTimeout(this.cT);
      const nc = { brand: brand, last4: digits.slice(-4), exp: s.exp };
      this.cT = setTimeout(() => {
        this.setState({ cardStep: 'saved', card: nc, savedMsg: 'Card saved. ' + nc.brand + ' ending ' + nc.last4 + ' replaced ' + cardName + ' for future payments.' });
      }, 2400);
    };
    // ---------- billing history ----------
    v.bills = s.bills.map((b, i) => ({ what: b.what, date: fmtDate(b.at), card: b.card, amt: String(b.amt), al: 'Receipt for ' + fmtDate(b.at), isNew: i === s.fresh ? 'true' : 'false' }));
    return v;
  }
}

