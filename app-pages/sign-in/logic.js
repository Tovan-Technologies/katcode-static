
// universities and colleges for the picker; the module lists are sample data for this preview, so swap in the real catalogue
const UNIS = ['University of South Africa (UNISA)', 'University of Johannesburg', 'University of the Witwatersrand', 'University of Pretoria', 'University of Cape Town', 'Stellenbosch University', 'University of KwaZulu-Natal', 'Rhodes University', 'North-West University', 'University of the Free State', 'University of the Western Cape', 'Nelson Mandela University', 'University of Limpopo', 'University of Fort Hare', 'University of Venda', 'University of Zululand', 'Walter Sisulu University', 'Sol Plaatje University', 'University of Mpumalanga', 'Cape Peninsula University of Technology', 'Tshwane University of Technology', 'Durban University of Technology', 'Vaal University of Technology', 'Central University of Technology', 'Mangosuthu University of Technology', 'Eduvos', 'IIE Varsity College', 'IIE Rosebank College', 'Richfield', 'Belgium Campus iTversity'];
const MODS = { 'University of South Africa (UNISA)': [['COS1511', 'Introduction to Programming I', 'C++', 1], ['COS1512', 'Introduction to Programming II', 'C++', 1], ['INF1511', 'Visual Programming I', 'Python', 1], ['COS2611', 'Programming: Data Structures', 'C++', 2]] };
const YEARS = ['', '1st year', '2nd year', '3rd year', '4th year'];
// year of study from a module code: the first digit is usually the year level (COS1511 is a first-year module)
const yearFromCode = (c) => { const m = /^[A-Za-z]+\s*(\d)/.exec(String(c || '').trim()); return m && +m[1] >= 1 && +m[1] <= 4 ? YEARS[+m[1]] : ''; };
class Component extends DCLogic {
  constructor(props) {
    super(props);
    // theme: the one chosen in the app (light, dark or the device's), remembered in this browser
    try { this.kt = localStorage.getItem('katcode-theme') || 'light'; } catch (e) { this.kt = 'light'; }
    try { this.ksys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { this.ksys = false; }
    this.RK = 'katcode-reset'; this.WAIT = 30000; this.TTL = 300000;
    this.state = { mode: 'signup', showPw: false, errors: {}, pw: '', status: 'idle', email: '', name: '', social: false, pwFocus: false, rstep: 'email', code: '', sentAt: 0, otpFocus: false, resent: false, now: Date.now(), redirStep: 0, leaving: false, ostep: 'level', level: -1, goal: -1, student: '', uni: '', uniQ: '', uniOpen: false, uniAct: 0, mod: '', modQ: '', modOpen: false, modAct: 0, modOther: false, yearAuto: '' };
    // a refresh puts the student back on the same reset step from this tab's session; it never sends a code by itself
    const saved = this.loadReset();
    if (saved && saved.step === 'onboard') Object.assign(this.state, { mode: 'onboard', ostep: 'level', email: saved.email, name: saved.name || '' });
    else if (saved) Object.assign(this.state, saved.step === 'verify' ? { mode: 'verify', rstep: 'code', email: saved.email, name: saved.name || '', sentAt: saved.sentAt } : { mode: 'reset', rstep: saved.step, email: saved.email, sentAt: saved.sentAt });
    this.iv = setInterval(() => { const s = this.state; if (((s.mode === 'reset' && s.rstep === 'code') || s.mode === 'verify') && Date.now() - s.sentAt < this.WAIT + 1000) this.setState({ now: Date.now() }); }, 1000);
  }
  componentWillUnmount() { clearTimeout(this.t); clearTimeout(this.autoT); clearTimeout(this.anT); clearInterval(this.iv); this.stopRedirect(); }
  // after sign in or email verification: a short loader, then the workspace; "Take me there now" skips the wait
  startRedirect() {
    this.stopRedirect();
    this.rIv = setInterval(() => { if (this.state.redirStep < 2) this.setState({ redirStep: this.state.redirStep + 1 }); }, 1500);
    this.rT = setTimeout(() => this.enterWorkspace(), 4200);
  }
  stopRedirect() { clearInterval(this.rIv); clearTimeout(this.rT); }
  autoNext(step) { clearTimeout(this.anT); this.anT = setTimeout(() => { if (this.state.mode === 'onboard' && this.state.ostep === step) this.submitOnboard(false); }, 380); }
  // onboarding after email verification: experience level, goal, then (optionally) university details
  submitOnboard(skip) {
    const s = this.state, e = {};
    if (s.status === 'loading') return;
    if (s.ostep === 'level') {
      if (s.level < 0) { this.setState({ errors: { level: 'Choose the option that fits you best.' } }); return; }
      this.setState({ ostep: 'goal', errors: {} });
      return;
    }
    if (s.ostep === 'goal') {
      if (s.goal < 0) { this.setState({ errors: { goal: 'Choose the goal that fits you best.' } }); return; }
      // passing a university module means they are a student: answer yes for them and ask for the module
      this.setState({ ostep: 'student', errors: {}, student: s.goal === 0 ? 'yes' : s.student });
      return;
    }
    if (!skip) {
      if (!s.student) e.student = 'Choose yes or no, or skip for now.';
      else if (s.student === 'yes') {
        if (UNIS.indexOf(s.uni) < 0) e.uni = s.uniQ ? 'Choose your university or college from the list.' : 'Choose your university or college.';
        if (s.goal === 0 && !e.uni) {
          if (s.modOther) { if (!this.read('ka-modc')) e.mod = 'Enter your module code.'; if (!this.read('ka-lang')) e.lang = 'Choose the language this module uses.'; }
          else if (!s.mod) e.mod = 'Choose your module from the list, or pick “My module is not listed”.';
        }
        if (!this.read('ka-year')) e.year = 'Choose your year of study.';
      }
      if (Object.keys(e).length) { this.setState({ errors: e }); const id = e.uni ? 'ka-uni' : e.mod ? (s.modOther ? 'ka-modc' : 'ka-mod') : e.lang ? 'ka-lang' : e.year ? 'ka-year' : ''; const el = id && document.getElementById(id); if (el) el.focus(); return; }
    }
    this.setState({ errors: {}, status: 'loading' });
    this.t = setTimeout(() => { this.saveReset('email'); this.setState({ status: 'done', redirStep: 0, leaving: false }); this.startRedirect(); }, 700);
  }
  // the real product opens the workspace here, for example window.location.assign('/workspace'); this preview only shows that it is leaving
  enterWorkspace() { this.stopRedirect(); if (!this.state.leaving) this.setState({ leaving: true }); }
  loadReset() { try { const s = JSON.parse(sessionStorage.getItem(this.RK) || 'null'); if (s && (s.step === 'code' || s.step === 'newpw' || s.step === 'verify' || s.step === 'onboard') && s.email && s.sentAt) return s; } catch (e) {} return null; }
  saveReset(step, email, sentAt) { try { if (step === 'code' || step === 'newpw' || step === 'verify' || step === 'onboard') sessionStorage.setItem(this.RK, JSON.stringify({ step: step, email: email, sentAt: sentAt, name: this.state.name || '' })); else sessionStorage.removeItem(this.RK); } catch (e) {} }
  // the only places a code is sent: a click on "Send code" or on "Resend code"
  sendCode(email, kind) { const at = Date.now(); this.saveReset(kind || 'code', email, at); return at; }
  focusOtp() { setTimeout(() => { const el = document.getElementById('ka-otp'); if (el) el.focus(); }, 60); }
  resend() {
    const s = this.state;
    if (s.status === 'loading' || Date.now() - s.sentAt < this.WAIT) return;
    const el = document.getElementById('ka-otp'); if (el) el.value = '';
    this.setState({ sentAt: this.sendCode(s.email, s.mode === 'verify' ? 'verify' : 'code'), code: '', errors: {}, resent: true, now: Date.now() });
    this.focusOtp();
  }
  submitReset() {
    const s = this.state, e = {};
    if (s.mode === 'verify' || s.rstep === 'code') {
      const code = this.read('ka-otp').replace(/\D/g, '');
      if (code.length < 6) e.code = code.length ? 'Enter all 6 digits. ' + (6 - code.length) + ' to go.' : 'Enter the 6-digit code from your email.';
      else if (Date.now() - s.sentAt > this.TTL) e.code = 'This code has expired. Send a new one below.';
      if (e.code) { this.setState({ errors: e }); this.focusOtp(); return; }
      this.setState({ errors: {}, status: 'loading' });
      this.t = setTimeout(() => { if (s.mode === 'verify') { this.saveReset('onboard', s.email, Date.now()); this.setState({ mode: 'onboard', ostep: 'level', level: -1, goal: -1, student: '', status: 'idle', errors: {} }); return; } this.saveReset('newpw', s.email, s.sentAt); this.setState({ status: 'idle', rstep: 'newpw', pw: '', showPw: false }); }, 1000);
      return;
    }
    const pw = this.read('ka-pw');
    if (!pw) e.pw = 'Create a new password.'; else if (this.pwMissing(pw)) e.pw = this.pwMissing(pw);
    if (e.pw) { this.setState({ errors: e }); const el = document.getElementById('ka-pw'); if (el) el.focus(); return; }
    this.setState({ errors: {}, status: 'loading' });
    this.t = setTimeout(() => { this.saveReset('email'); this.setState({ status: 'done' }); }, 1400);
  }
  read(id) { const el = document.getElementById(id); return el ? (el.type === 'checkbox' ? el.checked : String(el.value || '').trim()) : ''; }
  // what a new password still lacks, in plain words, or '' when it meets every rule
  pwMissing(pw) {
    const need = [];
    if (pw.length < 8) { const n = 8 - pw.length; need.push(n + ' more character' + (n === 1 ? '' : 's')); }
    if (!/[A-Z]/.test(pw)) need.push('an uppercase letter');
    if (!/[a-z]/.test(pw)) need.push('a lowercase letter');
    if (!/\d/.test(pw)) need.push('a number');
    if (!/[^A-Za-z0-9\s]/.test(pw)) need.push('a special character, like ! or #');
    if (!need.length) return '';
    const list = need.length === 1 ? need[0] : need.slice(0, -1).join(', ') + ' and ' + need[need.length - 1];
    return 'Add ' + list + '.';
  }
  go(mode) { clearTimeout(this.t); this.stopRedirect(); this.saveReset('email'); this.setState({ redirStep: 0, leaving: false, ostep: 'level', level: -1, goal: -1, student: '', mode: mode, errors: {}, status: 'idle', social: false, showPw: false, pw: '', pwFocus: false, rstep: 'email', code: '', sentAt: 0, otpFocus: false, resent: false }); }
  submit() {
    if (this.state.status === 'loading') return;
    if (this.state.mode === 'onboard') return this.submitOnboard(false);
    if ((this.state.mode === 'reset' && this.state.rstep !== 'email') || this.state.mode === 'verify') return this.submitReset();
    const m = this.state.mode, e = {};
    const name = this.read('ka-name'), email = this.read('ka-email'), pw = this.read('ka-pw'), terms = this.read('ka-terms');
    if (m === 'signup' && !name) e.name = 'Enter your full name.';
    if (!email) e.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter an email like name@example.com.';
    if (m !== 'reset') {
      if (!pw) e.pw = m === 'signup' ? 'Create a password.' : 'Enter your password.';
      else if (m === 'signup' && this.pwMissing(pw)) e.pw = this.pwMissing(pw);
    }
    if (m === 'signup' && !terms) e.terms = 'Accept the terms to create your account.';
    if (Object.keys(e).length) { this.setState({ errors: e, social: false }); const first = { name: 'ka-name', email: 'ka-email', pw: 'ka-pw', terms: 'ka-terms' }[Object.keys(e)[0]]; const el = document.getElementById(first); if (el) el.focus(); return; }
    this.setState({ errors: {}, status: 'loading', email: email, name: name.split(' ')[0], social: false });
    this.t = setTimeout(() => {
      if (m === 'reset') { this.setState({ status: 'idle', rstep: 'code', sentAt: this.sendCode(email), resent: false, code: '' }); this.focusOtp(); }
      else if (m === 'signup') { this.setState({ mode: 'verify', rstep: 'code', status: 'idle', code: '', resent: false, errors: {}, sentAt: this.sendCode(email, 'verify') }); this.focusOtp(); }
      else { this.setState({ status: 'done', redirStep: 0, leaving: false }); this.startRedirect(); }
    }, m === 'signin' ? 1800 : 1200);
  }
  renderVals() {
    const m = this.state.mode, er = this.state.errors, st = this.state.status;
    const COPY = {
      signup: { headline: 'Start with the logic.', sub: 'Create a free account and begin learning. No programming experience needed.', title: 'Create your account', hint: 'Free to start. Takes a minute.', cta: 'Create account', loadingText: 'Creating your account', switchText: 'Already have an account?', switchCta: 'Sign in', switchTo: 'signin' },
      onboard: {
        level: { title: 'How much coding have you done?', hint: 'So we can start you at the right lesson.', cta: 'Continue', loadingText: 'Saving' },
        goal: { title: 'What do you want KATCODE to help with?', hint: 'So we can suggest projects that match your goal.', cta: 'Continue', loadingText: 'Saving' },
        student: this.state.goal === 0 ? { title: 'Which module are you studying for?', hint: 'So we can match your lessons to what your lecturer is teaching.', cta: 'Finish', loadingText: 'Saving your answers' } : { title: 'Are you a university student?', hint: 'So we can show you your university’s leaderboard and hackathons.', cta: 'Finish', loadingText: 'Saving your answers' }
      }[this.state.ostep] || { title: '', hint: '', cta: 'Continue', loadingText: 'Saving' },
      verify: { title: 'Verify your email', hint: 'We sent a 6-digit code to ' + this.state.email + '.', cta: 'Verify email', loadingText: 'Verifying your email' },
      signin: { headline: 'Welcome back.', sub: 'Pick up where your logic left off.', title: 'Sign in to KATCODE', hint: 'Use the email you signed up with.', cta: 'Sign in', loadingText: 'Signing you in', switchText: 'New to KATCODE?', switchCta: 'Create an account', switchTo: 'signup' },
      reset: {
        email: { title: 'Reset your password', hint: 'Enter the email you signed up with and we will send you a 6-digit code.', cta: 'Send code', loadingText: 'Sending the code' },
        code: { title: 'Enter the code', hint: 'We sent a 6-digit code to ' + this.state.email + '.', cta: 'Verify code', loadingText: 'Checking the code' },
        newpw: { title: 'Set a new password', hint: 'Choose a password you have not used on KATCODE before.', cta: 'Save new password', loadingText: 'Saving your password' }
      }[this.state.rstep] || { title: 'Reset your password', hint: '', cta: 'Send code', loadingText: 'Sending the code' }
    }[m];
    const v = Object.assign({}, COPY);
    const dk = this.kt === 'dark' || (this.kt === 'system' && this.ksys);
    v.themeNow = dk ? 'dark' : 'light'; v.isDark = dk; v.isLight = !dk; v.themeTip = dk ? 'Switch to light' : 'Switch to dark';
    v.flipTheme = () => { this.kt = dk ? 'light' : 'dark'; try { localStorage.setItem('katcode-theme', this.kt); } catch (e) {} this.setState({ kt: this.kt }); };
    // each reset step has its own side text, so it slides and fades like the sign in and sign up tabs
    const ORDER = ['signin', 'signup', 'verify', 'onboard_level', 'onboard_goal', 'onboard_student', 'signup_done', 'reset_email', 'reset_code', 'reset_newpw', 'reset_done'];
    const fin = st === 'done';
    const cur = ORDER.indexOf(m === 'reset' ? (fin ? 'reset_done' : 'reset_' + (this.state.rstep || 'email')) : (m === 'onboard' ? 'onboard_' + (this.state.ostep || 'level') : (m === 'verify' && fin ? 'signup_done' : m)));
    ORDER.forEach((k, i) => {
      const on = i === cur;
      v['ah_' + k] = on ? 'false' : 'true';
      v['o_' + k] = on ? '1' : '0';
      v['x_' + k] = on ? '0px' : (i < cur ? '-56px' : '56px');
      v['tr_' + k] = on ? 'opacity 0.5s ease 0.3s, transform 0.6s cubic-bezier(0.2,0.8,0.2,1) 0.3s' : 'opacity 0.25s ease, transform 0.35s cubic-bezier(0.4,0,1,1)';
    });
    v.isSignup = m === 'signup'; v.isSignin = m === 'signin'; v.isReset = m === 'reset'; v.notReset = m === 'signin' || m === 'signup'; v.showBack = m === 'reset' || m === 'verify'; v.notSignup = m !== 'signup';
    const rs = this.state.rstep, strict = m === 'signup' || (m === 'reset' && rs === 'newpw');
    v.showEmail = m === 'signin' || m === 'signup' || (m === 'reset' && rs === 'email'); v.isCode = (m === 'reset' && rs === 'code') || m === 'verify'; v.showPwField = m === 'signin' || m === 'signup' || (m === 'reset' && rs === 'newpw'); v.showHintsBlock = strict;
    v.pwLabel = m === 'reset' ? 'New password' : 'Password';
    // on phones the side text is hidden; a 3-step bar shows where the student is in the reset
    const ob = m === 'onboard', PN = 3;
    const PI = ob ? ({ level: 0, goal: 1, student: 2 }[this.state.ostep] || 0) : ({ email: 0, code: 1, newpw: 2 }[rs] || 0);
    v.showProg = m === 'reset' || ob; v.pN = String(PN); v.p2d = PN === 3 ? 'block' : 'none'; v.pLabel = ob ? 'Account setup progress' : 'Password reset progress';
    v.pStep = String(PI + 1); v.pText = 'Step ' + (PI + 1) + ' of ' + PN;
    [0, 1, 2].forEach((i) => { v['pf' + i] = i <= PI ? '1' : '0'; });
    // onboarding choices
    v.isOnLevel = ob && this.state.ostep === 'level'; v.isOnStudent = ob && this.state.ostep === 'student'; v.isUniYes = v.isOnStudent && this.state.student === 'yes';
    const lvErr = !!er.level;
    [0, 1, 2, 3].forEach((i) => {
      const sel = this.state.level === i;
      v['lvP' + i] = sel ? 'true' : 'false'; v['lvD' + i] = sel ? '1' : '0';
      v['lvB' + i] = sel ? '#12112A' : lvErr ? '#D23B32' : 'rgba(18,17,42,0.1)'; v['lvR' + i] = sel ? '#12112A' : 'rgba(18,17,42,0.3)';
      v['lvG' + i] = sel ? '#FFFFFF' : 'rgba(255,255,255,0.5)'; v['lvS' + i] = sel ? '0 12px 26px -16px rgba(18,17,42,0.55)' : 'none';
      // picking an option moves straight on, after a beat so the choice is seen
      v['lvPick' + i] = () => { if (this.state.status === 'loading') return; const nx = Object.assign({}, this.state.errors); delete nx.level; this.setState({ level: i, errors: nx }); this.autoNext('level'); };
    });
    [['Y', 'yes'], ['N', 'no']].forEach(([k, val]) => {
      const sel = this.state.student === val;
      v['st' + k + 'P'] = sel ? 'true' : 'false'; v['st' + k + 'B'] = sel ? '#12112A' : er.student ? '#D23B32' : 'rgba(18,17,42,0.1)';
      v['st' + k + 'G'] = sel ? '#FFFFFF' : 'rgba(255,255,255,0.5)'; v['st' + k + 'S'] = sel ? '0 12px 26px -16px rgba(18,17,42,0.55)' : 'none';
      v['st' + k + 'Pick'] = () => { if (val === 'no' && this.state.goal === 0) return; const nx = Object.assign({}, this.state.errors); delete nx.student; delete nx.uni; delete nx.year; delete nx.mod; this.setState({ student: val, errors: nx }); if (val === 'no') this.autoNext('student'); };
    });
    v.skipOnboard = () => this.submitOnboard(true);
    v.isOnGoal = ob && this.state.ostep === 'goal';
    v.isModGoal = v.isUniYes && this.state.goal === 0;
    // studying for a module means they are a student, so there is no yes or no to answer
    v.showYN = this.state.goal !== 0;
    v.showMainBtn = !(v.isOnLevel || v.isOnGoal);
    v.showObBack = ob && this.state.ostep !== 'level' && st !== 'loading';
    v.obBack = () => { clearTimeout(this.anT); this.setState({ ostep: this.state.ostep === 'student' ? 'goal' : 'level', errors: {} }); };
    // university and module pickers: type to filter, choose with a click or the arrow keys and Enter
    const clearErr = (...ks) => { const nx = Object.assign({}, this.state.errors); ks.forEach((k) => delete nx[k]); return nx; };
    const setYear = (y) => { if (!y || this.yearTouched) return; setTimeout(() => { const el = document.getElementById('ka-year'); if (el) el.value = y; }, 30); };
    const uq = (this.state.uniQ || '').trim().toLowerCase();
    const uniList = UNIS.filter((u) => !uq || this.state.uni === this.state.uniQ || u.toLowerCase().indexOf(uq) >= 0);
    const pickUni = (u) => {
      const el = document.getElementById('ka-uni'); if (el) el.value = u;
      this.setState({ uni: u, uniQ: u, uniOpen: false, mod: '', modQ: '', modOther: false, errors: clearErr('uni', 'mod', 'lang') });
      if (this.state.goal === 0) setTimeout(() => { const m = document.getElementById('ka-mod'); if (m) m.focus(); }, 60);
    };
    const mods = (MODS[this.state.uni] || []);
    const mq = (this.state.modQ || '').trim().toLowerCase();
    const modList = mods.filter((x) => !mq || this.state.mod === this.state.modQ || (x[0] + ' ' + x[1]).toLowerCase().indexOf(mq) >= 0);
    const modItems = modList.map((x) => ({ key: x[0], label: x[0], sub: x[1] + ', taught in ' + x[2], year: YEARS[x[3]] })).concat([{ key: '__other', label: 'My module is not listed', sub: 'Add the code yourself', other: true }]);
    const pickMod = (it) => {
      if (it.other) {
        this.setState({ modOther: true, mod: '', modOpen: false, errors: clearErr('mod', 'lang') });
        setTimeout(() => { const c = document.getElementById('ka-modc'); if (c) c.focus(); }, 60);
        return;
      }
      const el = document.getElementById('ka-mod'); if (el) el.value = it.key;
      this.setState({ mod: it.key, modQ: it.key, modOpen: false, yearAuto: it.year, errors: clearErr('mod') });
      setYear(it.year);
    };
    const comboVals = (k, items, labelOf, pick, active) => {
      v[k + 'Opts'] = items.map((it, i) => ({
        id: 'ka-' + k + '-opt-' + i, sel: i === active ? 'true' : 'false', bg: i === active ? 'rgba(18,17,42,0.06)' : 'transparent',
        label: labelOf(it), sub: it.sub || '', subD: it.sub ? 'block' : 'none', fw: it.other ? '600' : '500', fc: it.other ? '#2F55D4' : '#12112A',
        pick: (e) => { if (e && e.preventDefault) e.preventDefault(); pick(it); },
        hover: () => { if (this.state[k + 'Act'] !== i) this.setState({ [k + 'Act']: i }); }
      }));
      v[k + 'Exp'] = this.state[k + 'Open'] ? 'true' : 'false'; v[k + 'Rot'] = this.state[k + 'Open'] ? '180deg' : '0deg';
      v[k + 'AD'] = this.state[k + 'Open'] && items[active] ? 'ka-' + k + '-opt-' + active : '';
      v[k + 'Key'] = (e) => {
        const n = items.length, act = this.state[k + 'Act'] || 0;
        if (e.key === 'ArrowDown') { e.preventDefault(); this.setState({ [k + 'Open']: true, [k + 'Act']: this.state[k + 'Open'] ? Math.min(n - 1, act + 1) : 0 }); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); this.setState({ [k + 'Act']: Math.max(0, act - 1) }); }
        else if (e.key === 'Enter') { e.preventDefault(); if (this.state[k + 'Open'] && items[act]) pick(items[act]); else this.submit(); }
        else if (e.key === 'Escape') { if (this.state[k + 'Open']) { e.preventDefault(); this.setState({ [k + 'Open']: false }); } }
      };
      v[k + 'Focus'] = () => { if (!this.state[k + 'Open']) this.setState({ [k + 'Open']: true, [k + 'Act']: 0 }); };
      v[k + 'Blur'] = () => { if (this.state[k + 'Open']) this.setState({ [k + 'Open']: false }); };
    };
    comboVals('uni', uniList, (u) => u, pickUni, Math.min(this.state.uniAct || 0, Math.max(0, uniList.length - 1)));
    v.uniOpen = this.state.uniOpen && uniList.length > 0 || (this.state.uniOpen && !!uq);
    v.uniNone = this.state.uniOpen && uniList.length === 0; v.uniNoneText = 'No match. Check the spelling, or try a shorter name like “Wits” or “Johannesburg”.';
    v.uniInput = (e) => { const q = e && e.target ? e.target.value : ''; this.setState({ uniQ: q, uni: '', uniOpen: true, uniAct: 0, mod: '', modQ: '', modOther: false, errors: clearErr('uni') }); };
    comboVals('mod', modItems, (it) => it.label, pickMod, Math.min(this.state.modAct || 0, modItems.length - 1));
    v.modOpen = this.state.modOpen; v.modNone = this.state.modOpen && mods.length === 0; v.modNoneText = 'We do not have the modules for this university yet. Choose “My module is not listed” to add yours.';
    v.modInput = (e) => { const q = e && e.target ? e.target.value : ''; this.setState({ modQ: q, mod: '', modOpen: true, modAct: 0, errors: clearErr('mod') }); };
    v.modWait = v.isModGoal && !this.state.uni; v.modList = v.isModGoal && !!this.state.uni && !this.state.modOther; v.modOtherOn = v.isModGoal && !!this.state.uni && this.state.modOther;
    v.modBackToList = () => this.setState({ modOther: false, modOpen: false, errors: clearErr('mod', 'lang') });
    v.modcInput = (e) => { const y = yearFromCode(e && e.target ? e.target.value : ''); if (y !== this.state.yearAuto) { this.setState({ yearAuto: y, errors: clearErr('mod') }); setYear(y); } };
    v.yearChange = () => { this.yearTouched = true; if (this.state.yearAuto) this.setState({ yearAuto: '' }); };
    v.yearNote = !!this.state.yearAuto && !this.yearTouched && v.isUniYes;
    [0, 1, 2, 3, 4].forEach((i) => {
      const sel = this.state.goal === i;
      v['gP' + i] = sel ? 'true' : 'false'; v['gD' + i] = sel ? '1' : '0';
      v['gB' + i] = sel ? '#12112A' : er.goal ? '#D23B32' : 'rgba(18,17,42,0.1)'; v['gR' + i] = sel ? '#12112A' : 'rgba(18,17,42,0.3)';
      v['gG' + i] = sel ? '#FFFFFF' : 'rgba(255,255,255,0.5)'; v['gS' + i] = sel ? '0 12px 26px -16px rgba(18,17,42,0.55)' : 'none';
      v['gPick' + i] = () => { if (this.state.status === 'loading') return; const nx = Object.assign({}, this.state.errors); delete nx.goal; this.setState({ goal: i, errors: nx }); this.autoNext('goal'); };
    });
    // the left-hand text follows the reset step, so it never promises something that has already happened
    const RS = { email: ['Forgot your password?', 'Enter your email and we will send you a 6-digit code to reset it.'], code: ['Check your email.', 'Enter the 6-digit code we sent you. It expires in 5 minutes.'], newpw: ['Almost done.', 'Choose a new password. You will use it the next time you sign in.'] }[rs] || ['Forgot your password?', ''];
    v.rsHead = RS[0]; v.rsSub = RS[1];
    v.isDone = st === 'done'; v.notDone = st !== 'done'; v.idle = st !== 'loading'; v.loading = st === 'loading'; v.busy = st === 'loading' ? 'true' : 'false';
    v.sxIn = m === 'signin' ? '1' : '0'; v.sxUp = m === 'signup' ? '1' : '0'; v.orIn = 'right center'; v.orUp = 'left center';
    v.selIn = m === 'signin' ? 'true' : 'false'; v.selUp = m === 'signup' ? 'true' : 'false';
    v.tabInC = m === 'signin' ? '#12112A' : '#8A8AA0'; v.tabUpC = m === 'signup' ? '#12112A' : '#8A8AA0';
    v.toSignin = () => this.go('signin'); v.toSignup = () => this.go('signup'); v.toReset = () => this.go('reset');
    v.switchGo = () => this.go(COPY.switchTo);
    v.submit = () => this.submit();
    v.enter = (e) => { if (e && e.key === 'Enter') { e.preventDefault(); this.submit(); } };
    v.social = () => this.setState({ social: true });
    v.socialNote = this.state.social;
    ['name', 'email', 'pw', 'terms', 'code', 'level', 'goal', 'student', 'uni', 'mod', 'lang', 'year'].forEach((k) => { v['has_' + k] = !!er[k]; v['err_' + k] = er[k] || ''; v['inv_' + k] = er[k] ? 'true' : 'false'; v['bd_' + k] = er[k] ? '#D23B32' : 'rgba(18,17,42,0.1)'; });
    v.pwType = this.state.showPw ? 'text' : 'password'; v.pwAuto = strict ? 'new-password' : 'current-password';
    v.pwToggleText = this.state.showPw ? 'Hide' : 'Show'; v.pwToggleLabel = this.state.showPw ? 'Hide password' : 'Show password';
    v.togglePw = () => this.setState({ showPw: !this.state.showPw });
    v.pwInput = (e) => {
      const val = e && e.target ? e.target.value : '';
      const errs = this.state.errors;
      if (strict && errs.pw && val) { const nx = Object.assign({}, errs); const left = this.pwMissing(val); if (left) nx.pw = left; else delete nx.pw; this.setState({ pw: val, errors: nx }); }
      else this.setState({ pw: val });
    };
    const pw = this.state.pw;
    // the password rules show only while the password field has focus
    const showHints = strict && this.state.pwFocus;
    v.hintsH = showHints ? '60px' : '0px'; v.hintsO = showHints ? '1' : '0'; v.hintsM = showHints ? '-2px' : '-14px'; v.hintsAH = showHints ? 'false' : 'true';
    v.pwFocusOn = () => { if (!this.state.pwFocus) this.setState({ pwFocus: true }); };
    v.pwFocusOff = () => { if (this.state.pwFocus) this.setState({ pwFocus: false }); };
    v.keepFocus = (e) => { if (e && e.preventDefault) e.preventDefault(); };
    const ok = (b) => (b ? '#127A4A' : '#8A8AA0');
    v.h1c = ok(pw.length >= 8); v.h2c = ok(/\d/.test(pw)); v.h3c = ok(/[A-Z]/.test(pw)); v.h4c = ok(/[a-z]/.test(pw)); v.h5c = ok(/[^A-Za-z0-9\s]/.test(pw));
    const code = this.state.code, cerr = !!er.code, act = Math.min(code.length, 5);
    for (let i = 0; i < 6; i++) {
      const on = this.state.otpFocus && i === act;
      v['d' + i] = code[i] || '';
      v['cb' + i] = cerr ? '#D23B32' : on ? '#2F55D4' : 'rgba(18,17,42,0.1)';
      v['cs' + i] = on ? '0 0 0 4px rgba(47,85,212,0.14)' : 'none';
      v['k' + i] = on && !code[i] ? '1' : '0';
    }
    v.codeInput = (e) => { const t = e && e.target; if (!t) return; const d = String(t.value || '').replace(/\D/g, '').slice(0, 6); if (t.value !== d) t.value = d; const had = this.state.code.length; const nx = Object.assign({}, this.state.errors); delete nx.code; this.setState({ code: d, errors: nx });
      // all six digits in (typed, pasted or autofilled): check the code straight away
      if (d.length === 6 && had < 6 && this.state.status !== 'loading') { clearTimeout(this.autoT); this.autoT = setTimeout(() => this.submit(), 150); }
    };
    v.otpFocusOn = () => { if (!this.state.otpFocus) this.setState({ otpFocus: true }); };
    v.otpFocusOff = () => { if (this.state.otpFocus) this.setState({ otpFocus: false }); };
    const wait = Math.max(0, Math.ceil((this.state.sentAt + this.WAIT - Date.now()) / 1000));
    v.resendWait = wait > 0 ? 'true' : 'false';
    v.resendText = wait > 0 ? 'Resend in ' + wait + 's' : 'Resend code';
    v.resendLead = this.state.resent ? 'A new code is on its way.' : 'Didn’t get it?';
    v.resendC = wait > 0 ? '#8A8AA0' : '#2F55D4'; v.resendCur = wait > 0 ? 'default' : 'pointer'; v.resendUL = wait > 0 ? 'none' : 'underline';
    v.resend = () => this.resend();
    v.changeEmail = () => this.go(m === 'verify' ? 'signup' : 'reset');
    const nm = this.state.name ? ', ' + this.state.name : '';
    v.doneTitle = m === 'verify' ? 'Welcome to KATCODE' + nm + '.' : m === 'signin' ? 'You are signed in.' : 'Password updated.';
    v.doneText = m === 'verify' ? 'Your email is verified. We are taking you to your workspace.' : m === 'signin' ? 'We are taking you to your workspace.' : 'Your password has been changed. Sign in with your new password.';
    v.doneCta = m === 'verify' ? 'Start learning' : m === 'signin' ? 'Continue learning' : 'Back to sign in';
    v.again = () => this.go('signin');
    v.isRedirect = fin && (m === 'verify' || m === 'signin' || m === 'onboard'); v.showDoneBtn = !v.isRedirect;
    const RT = m === 'verify' ? ['Setting up your workspace', 'Adding your courses', 'Almost ready'] : ['Loading your workspace', 'Restoring your progress', 'Almost ready'];
    v.redirText = this.state.leaving ? 'Opening your workspace' : RT[Math.min(this.state.redirStep, 2)];
    v.notLeaving = !this.state.leaving; v.leavingNow = !!this.state.leaving; v.goNow = () => this.enterWorkspace();
    // full-screen redirect: the four loader shapes, with a line of status text for each
    v.isVerify = m === 'verify' || m === 'onboard'; v.verifiedText = m === 'onboard' ? 'You’re all set' + (this.state.name ? ', ' + this.state.name : '') + '.' : 'Email verified' + (this.state.name ? '. Welcome, ' + this.state.name + '.' : '');
    const WM = m === 'onboard' ? ['Setting up your workspace', 'Picking your first lesson', 'Getting your projects ready', 'Almost ready'] : m === 'verify' ? ['Setting up your workspace', 'Adding your courses', 'Getting your projects ready', 'Almost ready'] : ['Loading your workspace', 'Restoring your progress', 'Getting your projects ready', 'Almost ready'];
    WM.forEach((t, i) => { v['wm' + i] = t; });
    return v;
  }
}
