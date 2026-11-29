
// KATCODE quiz: one question at a time, check, learn why, move on
const POOL = ['Print the result', 'Read the marks', 'Check if the average is 50 or more', 'Work out the average'];
const Q = [
  { type: 'Choose one', text: 'Which shape do you use for a step that asks a yes or no question?', kind: 'mcq', key: 'q1', opts: ['Circle', 'Rectangle', 'Diamond', 'Arrow pointing back'], answer: 2,
    right: 'A diamond is a decision. Its answer picks which path runs next.', wrong: 'A yes or no question is a decision, and decisions use the diamond.', short: 'Diamond', hint: 'Choose an answer, or press 1 to 4.' },
  { type: 'Predict the output', text: 'What does this program print?', kind: 'mcq', key: 'q2', opts: ['Pass', 'Fail', 'Nothing is printed', 'An error'], answer: 1,
    right: '50 is not greater than 50, so the else path runs and prints Fail.', wrong: 'Look at the comparison: 50 is not greater than 50, so the else path runs and prints Fail.', short: 'Fail', hint: 'Choose an answer, or press 1 to 4.' },
  { type: 'Spot the mistake', text: 'One step has the wrong shape. Tap it.', kind: 'flow', answer: 'avg',
    right: '“Work out average” does something, so it is a process rectangle, not a diamond.', wrong: '“Work out average” does something rather than ask a question, so it should be a rectangle.', short: 'Work out average', hint: 'Tap the step you think is wrong.' },
  { type: 'Put in order', text: 'Put the steps in the order the program runs them.', kind: 'order', answer: [1, 3, 2, 0],
    right: 'Read, average, decide, then print. The decision needs the average first.', wrong: 'The program needs the marks before it can average them, and the average before it can decide.', short: 'Read, average, decide, print', hint: 'Tap the steps in the order they run. Tap a placed step to take it back.' },
  { type: 'Fill the gap', text: 'Complete the condition so that an average of exactly 50 passes.', kind: 'chip', key: 'q5', opts: ['>', '>=', '==', '<'], answer: 1,
    right: '>= includes 50 itself, so an average of 50 takes the yes path.', wrong: 'Only >= includes 50 itself. With that, an average of exactly 50 passes.', short: '>=', hint: 'Choose the operator that fits, or press 1 to 4.' }
];
const NODES = { read: 'Read marks', avg: 'Work out average', dec: 'Average ≥ 50?', pass: 'Print Pass', fail: 'Print Fail' };
const RING = 2 * Math.PI * 54;
// a started quiz is locked: no leaving until you submit, tab switches are counted, and the timer submits when it runs out
const LIMIT = 8 * 60 * 1000, MAX_LEAVES = 3;
const fresh = () => ({ startAt: 0, now: 0, leaves: 0, warn: false, ask: false, how: '', qi: 0, cur: 0, curChecked: false, checked: false, picks: [null, null, null, [], null], res: [null, null, null, null, null], ans: ['', '', '', '', ''], view: 'intro', retry: null, shown: false });
class Component extends DCLogic {
  constructor(props) {
    super(props);
    let theme = 'light'; try { theme = localStorage.getItem('katcode-theme') || 'light'; } catch (e) {}
    let sys = false; try { sys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
    this.state = Object.assign(fresh(), { theme: theme, sys: sys, exit: false });
    this.onVis = () => {
      if (!document.hidden || !this.locked()) return;
      const n = this.state.leaves + 1;
      if (n >= MAX_LEAVES) this.submit('tabs'); else this.setState({ leaves: n, warn: true, ask: false });
    };
    this.onUnload = (e) => { if (this.locked()) { e.preventDefault(); e.returnValue = ''; } };
    try { document.addEventListener('visibilitychange', this.onVis); window.addEventListener('beforeunload', this.onUnload); } catch (e) {}
  }
  componentWillUnmount() { clearTimeout(this.rT); clearInterval(this.iv); try { document.removeEventListener('visibilitychange', this.onVis); window.removeEventListener('beforeunload', this.onUnload); } catch (e) {} }
  locked() { return this.state.view === 'quiz' && !this.state.retry; }
  start() {
    const now = Date.now();
    this.setState(Object.assign(fresh(), { view: 'quiz', startAt: now, now: now }));
    clearInterval(this.iv);
    this.iv = setInterval(() => {
      const st = this.state, t = Date.now();
      if (st.view === 'quiz' && !st.retry && t - st.startAt >= LIMIT) this.submit('time'); else this.setState({ now: t });
    }, 1000);
  }
  // mark a question the way Check does; one with no answer counts as wrong
  grade(i, res, ans) {
    const q = Q[i], p = this.state.picks[i];
    const has = q.kind === 'order' ? p.length === 4 : p !== null;
    if (!has) { res[i] = false; ans[i] = ''; return; }
    const ok = q.kind === 'order' ? p.every((x, j) => x === q.answer[j]) : p === q.answer;
    res[i] = ok;
    ans[i] = q.kind === 'mcq' || q.kind === 'chip' ? q.opts[p] : q.kind === 'flow' ? NODES[p] : (ok ? q.short : 'A different order');
  }
  submit(how) {
    const s = this.state, res = s.res.slice(), ans = s.ans.slice();
    this.order().forEach((i) => { if (res[i] === null) this.grade(i, res, ans); });
    clearInterval(this.iv);
    this.setState({ view: 'results', how: how, res: res, ans: ans, checked: false, ask: false, warn: false, shown: false });
    clearTimeout(this.rT); this.rT = setTimeout(() => this.setState({ shown: true }), 80);
  }
  answered() {
    const s = this.state, q = Q[s.qi], p = s.picks[s.qi];
    return q.kind === 'order' ? p.length === 4 : p !== null;
  }
  pick(val) {
    const s = this.state; if (s.checked || s.view !== 'quiz') return;
    const picks = s.picks.slice(); picks[s.qi] = val; this.setState({ picks: picks });
  }
  check() {
    const s = this.state, q = Q[s.qi], p = s.picks[s.qi];
    if (!this.answered()) return;
    const ok = q.kind === 'order' ? p.every((x, i) => x === q.answer[i]) : p === q.answer;
    const res = s.res.slice(); res[s.qi] = ok;
    const ans = s.ans.slice();
    ans[s.qi] = q.kind === 'mcq' || q.kind === 'chip' ? q.opts[p] : q.kind === 'flow' ? NODES[p] : (ok ? q.short : 'A different order');
    this.setState({ checked: true, res: res, ans: ans, curChecked: s.qi === s.cur ? true : s.curChecked });
    // on a phone the feedback bar covers the bottom of the screen: scroll so every option stays visible above it
    try { if (window.innerWidth <= 720) setTimeout(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }), 60); } catch (e) {}
  }
  // you can look back at answered questions; answers stay locked. Moving on from the question you are on works as before.
  order() { return this.state.retry || [0, 1, 2, 3, 4]; }
  goTo(i) {
    const s = this.state, o = this.order();
    if (s.view !== 'quiz' || o.indexOf(i) < 0) return;
    const keep = s.qi === s.cur ? s.checked : s.curChecked;
    if (i === s.cur) { this.setState({ qi: s.cur, checked: keep, curChecked: keep }); return; }
    if (o.indexOf(i) < o.indexOf(s.cur)) this.setState({ qi: i, checked: true, curChecked: keep });
  }
  prev() { const o = this.order(), at = o.indexOf(this.state.qi); if (at > 0) this.goTo(o[at - 1]); }
  next() {
    const s = this.state;
    const order = this.order();
    const at = order.indexOf(s.qi);
    if (s.qi !== s.cur) { this.goTo(order[at + 1]); return; }
    if (at < order.length - 1) { this.setState({ qi: order[at + 1], cur: order[at + 1], checked: false, curChecked: false }); return; }
    if (!s.retry) { this.submit('you'); return; }
    this.setState({ view: 'results', how: '', checked: false, shown: false });
    clearTimeout(this.rT); this.rT = setTimeout(() => this.setState({ shown: true }), 80);
  }
  renderVals() {
    const s = this.state, v = {}, q = Q[s.qi], p = s.picks[s.qi];
    const dark = s.theme === 'dark' || (s.theme === 'system' && s.sys);
    v.themeNow = dark ? 'dark' : 'light';
    v.inQuiz = s.view === 'quiz'; v.inResults = s.view === 'results'; v.inIntro = s.view === 'intro'; v.notIntro = !v.inIntro;
    const locked = this.locked(); v.locked = locked; v.free = !locked;
    const left = Math.max(0, LIMIT - (s.now - s.startAt)), mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60;
    v.timeText = locked ? mm + ':' + String(ss).padStart(2, '0') : ''; v.timeLow = left < 60000 ? 'true' : 'false';
    v.timeSr = mm + ' minutes ' + ss + ' seconds left';
    v.start = () => this.start();
    const unans = this.order().filter((i) => s.res[i] === null && !(i === s.qi ? this.answered() : (Q[i].kind === 'order' ? s.picks[i].length === 4 : s.picks[i] !== null))).length;
    v.askSubmit = () => { this.setState({ ask: true }); setTimeout(() => { const el = document.getElementById('qz-keep'); if (el) el.focus(); }, 40); };
    v.askShow = s.ask; v.keepGoing = () => this.setState({ ask: false }); v.doSubmit = () => this.submit('you');
    v.askText = unans ? (unans === 1 ? '1 question has no answer. It counts as wrong.' : unans + ' questions have no answer. They count as wrong.') : 'Every question has an answer. You cannot change them after this.';
    v.warnShow = s.warn; v.closeWarn = () => this.setState({ warn: false });
    v.warnText = 'Leaving the quiz is recorded: ' + s.leaves + ' of ' + MAX_LEAVES + '. If you leave ' + (MAX_LEAVES - s.leaves === 1 ? 'once more' : (MAX_LEAVES - s.leaves) + ' more times') + ', your quiz is submitted as it is.';
    v.hasHow = s.how === 'time' || s.how === 'tabs';
    v.howText = s.how === 'time' ? 'Time ran out, so your answers were submitted as they were.' : s.how === 'tabs' ? 'You left the quiz ' + MAX_LEAVES + ' times, so it was submitted as it was.' : '';
    for (let i = 1; i <= 5; i++) v['on' + i] = v.inQuiz && s.qi === i - 1;
    v.qn = String((s.retry ? s.retry.indexOf(s.qi) : s.qi) + 1).replace(/^0$/, '1'); v.qtext = q.text; v.qtype = q.type;
    v.topSub = s.retry ? 'Retrying the ones you missed' : 'Topic 1: Decisions';
    if (s.retry) v.qn = String(s.retry.indexOf(s.qi) + 1) + ' of ' + s.retry.length + ', question ' + (s.qi + 1);
    const qord = this.order(), reviewing = v.inQuiz && s.qi !== s.cur;
    const curDone = s.qi === s.cur ? s.checked : s.curChecked;
    const pending = (i) => v.inQuiz && i === s.cur && !curDone;
    v.reviewing = reviewing;
    v.segs = Q.map((x, i) => {
      const can = v.inQuiz && qord.indexOf(i) >= 0 && qord.indexOf(i) <= qord.indexOf(s.cur);
      const st = pending(i) ? 'now' : s.res[i] === true ? 'right' : s.res[i] === false ? 'wrong' : '';
      const how = st === 'right' ? ', correct' : st === 'wrong' ? ', not correct' : st === 'now' ? ', not answered yet' : '';
      return { st: st, view: i === s.qi && v.inQuiz ? 'true' : 'false', cur: i === s.qi && v.inQuiz ? 'step' : 'false', dis: can ? 'false' : 'true',
        al: 'Question ' + (i + 1) + how + (can ? (i === s.qi ? ', showing now' : '') : ', opens when you get there'), jump: () => this.goTo(i) };
    });
    v.qof = v.inQuiz ? (qord.indexOf(s.qi) + 1) + ' of ' + qord.length : '';
    v.canPrev = v.inQuiz && qord.indexOf(s.qi) > 0;
    v.prev = () => this.prev();
    // links out of the quiz ask first once you have started
    v.guardLeave = (e) => {
      const st = this.state, started = st.view === 'quiz' && (st.cur > 0 || st.checked || st.picks.some((x) => x !== null && !(Array.isArray(x) && !x.length)));
      if (started) { if (e && e.preventDefault) e.preventDefault(); v.askExit(); }
    };
    // multiple choice and operator chips
    ['q1', 'q2', 'q5'].forEach((key) => {
      const qi = { q1: 0, q2: 1, q5: 4 }[key], qq = Q[qi], pk = s.picks[qi], chk = s.checked && s.qi === qi;
      qq.opts.forEach((o, i) => {
        v[key + '_c' + i] = pk === i ? 'true' : 'false';
        v[key + '_p' + i] = () => this.pick(i);
        v[key + '_s' + i] = chk ? (i === qq.answer ? 'right' : i === pk ? 'wrong' : 'dim') : pk === i ? 'picked' : '';
        v[key + '_m' + i] = chk && i === qq.answer ? '✓' : chk && i === pk ? '✕' : '';
      });
    });
    const p5 = s.picks[4], c5 = s.checked && s.qi === 4;
    v.blankText = p5 === null ? '___' : Q[4].opts[p5];
    v.blankC = c5 ? '#F4F4FA' : p5 === null ? '#6E7681' : '#F4F4FA';
    v.blankBg = c5 ? (s.res[4] ? '#1E9E62' : '#D23B32') : p5 === null ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.14)';
    // spot the mistake
    Object.keys(NODES).concat(['start']).forEach((k) => {
      const chk = s.checked && s.qi === 2, pk = s.picks[2];
      v['fl_' + k] = chk ? (k === Q[2].answer ? 'right' : k === pk ? 'wrong' : '') : pk === k ? 'picked' : '';
      v['flp_' + k] = () => this.pick(k); v['fla_' + k] = pk === k ? 'true' : 'false';
    });
    // order
    const ord = s.picks[3], chk4 = s.checked && s.qi === 3;
    v.slots = [0, 1, 2, 3].map((i) => {
      const it = ord[i];
      return { n: String(i + 1), t: it === undefined ? 'Tap a step to place it here' : POOL[it], al: it === undefined ? 'Empty position ' + (i + 1) : 'Position ' + (i + 1) + ': ' + POOL[it] + '. Tap to take it back.',
        st: it === undefined ? 'empty' : chk4 ? (it === Q[3].answer[i] ? 'right' : 'wrong') : 'filled',
        pick: () => { if (this.state.checked || it === undefined) return; const picks = this.state.picks.slice(); picks[3] = ord.filter((x, j) => j !== i); this.setState({ picks: picks }); } };
    });
    v.pool = POOL.map((t, i) => ({ t: t, used: ord.indexOf(i) >= 0 ? 'true' : 'false',
      pick: () => { if (this.state.checked || ord.indexOf(i) >= 0 || ord.length >= 4) return; const picks = this.state.picks.slice(); picks[3] = ord.concat([i]); this.setState({ picks: picks }); } }));
    // footer: check, then what was right and why, then next
    const ok = s.res[s.qi];
    v.fState = s.checked ? (ok ? 'right' : 'wrong') : '';
    v.showFb = s.checked; v.noFb = !s.checked;
    v.fbIcon = ok ? '✓' : '✕'; v.fbHead = ok ? 'Correct.' : 'Not quite.'; v.fbText = s.checked ? (ok ? q.right : q.wrong) : '';
    v.hintText = q.hint;
    const order = s.retry || [0, 1, 2, 3, 4], last = order.indexOf(s.qi) === order.length - 1;
    const nxt = order[order.indexOf(s.qi) + 1];
    v.primText = reviewing ? (nxt === s.cur ? 'Back to question ' + (order.indexOf(s.cur) + 1) : 'Next question') : !s.checked ? 'Check' : last ? 'See results' : 'Next question';
    const can = s.checked || this.answered();
    v.primDis = can ? 'false' : 'true';
    v.primary = () => { if (this.state.checked) this.next(); else this.check(); };
    v.keys = (e) => {
      if (!e || this.state.exit || this.state.ask || this.state.warn || this.state.view === 'intro') return;
      if (e.key === 'Enter' && this.state.view === 'quiz' && e.target && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (this.state.checked) this.next(); else this.check(); }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4 && (Q[this.state.qi].kind === 'mcq' || Q[this.state.qi].kind === 'chip')) this.pick(n - 1);
      if (e.key === 'Escape') this.setState({ exit: false, ask: false, warn: false });
    };
    // results
    const score = s.res.filter((x) => x === true).length;
    v.score = String(score); v.ringOff = (RING * (1 - (s.shown ? score / 5 : 0))).toFixed(1);
    v.ringC = score >= 4 ? '#1E9E62' : score >= 3 ? '#E6A01A' : '#D23B32';
    v.resHead = score === 5 ? 'Perfect score.' : score >= 3 ? 'Nicely done.' : 'Worth another go.';
    const miss = 5 - score;
    v.resSub = score === 5 ? 'You know your decisions. Lesson 4 builds on this with decisions inside decisions.' : 'You got ' + score + ' of 5. ' + (miss === 1 ? 'The one you missed is' : 'The ' + miss + ' you missed are') + ' worth a quick look before Lesson 4.';
    v.review = Q.map((x, i) => ({ q: x.text, ok: s.res[i] ? 'true' : 'false', m: s.res[i] ? '✓' : '✕', sr: s.res[i] ? 'Correct' : 'Incorrect',
      a: s.res[i] ? 'You answered: ' + s.ans[i] : 'You answered: ' + (s.ans[i] || 'nothing') + '. Answer: ' + x.short }));
    v.anyWrong = score < 5;
    v.retryWrong = () => { const wrong = s.res.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); const picks = s.picks.slice(); wrong.forEach((i) => { picks[i] = i === 3 ? [] : null; }); this.setState({ view: 'quiz', retry: wrong, qi: wrong[0], cur: wrong[0], curChecked: false, checked: false, picks: picks }); };
    v.restart = () => this.start();
    v.askExit = () => { this.setState({ exit: true }); setTimeout(() => { const el = document.getElementById('qz-stay'); if (el) el.focus(); }, 40); };
    v.stay = () => this.setState({ exit: false }); v.exitShow = s.exit;
    return v;
  }
}

