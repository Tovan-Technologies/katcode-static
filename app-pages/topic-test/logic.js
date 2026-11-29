
const MODE = 'katcode';
// syntax colours as in VS Code's Dark+ theme
const HL = { kw: '#C586C0', type: '#569CD6', str: '#CE9178', num: '#B5CEA8', com: '#6A9955', fn: '#DCDCAA', cls: '#4EC9B0', vr: '#9CDCFE', txt: '#D4D4D4' };
const KW = {
  java: { kw: 'if else for while do return break continue switch case default new try catch finally throw', type: 'int double float boolean char long short byte void class public private protected static final var true false null this' },
  py: { kw: 'if elif else for while in return break continue and or not import from as def class pass with try except finally raise lambda yield is', type: 'True False None int float str bool list print len sum range self' }
};
const KWS = {}; Object.keys(KW).forEach((l) => { KWS[l] = { kw: new Set(KW[l].kw.split(' ')), type: new Set(KW[l].type.split(' ')) }; });
const tokenize = (src, lang) => {
  const re = lang === 'java' ? /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_\d"'])/g
                             : /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_\d"'])/g;
  const out = []; let m, prev = '';
  const push = (x, c) => { const last = out[out.length - 1]; if (last && (last.c === c || /^\s+$/.test(x))) last.x += x; else out.push({ x: x, c: c }); };
  while ((m = re.exec(src))) {
    const x = m[0]; let c = HL.txt;
    if (m[1]) c = HL.com; else if (m[2]) c = HL.str; else if (m[3]) c = HL.num;
    else if (m[4]) {
      const after = src.slice(re.lastIndex).match(/^\s*(.)/);
      if (KWS[lang].kw.has(x)) c = HL.kw;
      else if (KWS[lang].type.has(x) && !(lang === 'py' && after && after[1] === '(' && x !== 'print' && x !== 'len' && x !== 'sum' && x !== 'range')) c = lang === 'py' && /^(print|len|sum|range|int|float|str|bool|list)$/.test(x) ? HL.fn : HL.type;
      else if (after && after[1] === '(') c = HL.fn;
      else if (/^[A-Z]/.test(x)) c = HL.cls;
      else c = HL.vr;
    }
    push(x, c); prev = x;
  }
  return out;
};
// KATCODE test: timed, answers save as you go, nothing is marked until you submit
const START = 'double total = readTotal();\n\n// Give 10% off when the total is 500 or more,\n// then print the amount to pay.\n\n';
const QS = [
  { kind: 'mcq', key: 'q1', marks: 1, text: 'Which shape do you use for a step that asks a yes or no question?', opts: ['Circle', 'Rectangle', 'Diamond', 'Arrow pointing back'], answer: 2,
    why: 'A diamond is a decision: its answer picks which path runs next.' },
  { kind: 'mcq', key: 'q2', marks: 2, text: 'What does this program print?', opts: ['0', '1', '2', '3'], answer: 2,
    why: 'The loop checks each mark. 62 and 71 are 50 or more, so count ends at 2.' },
  { kind: 'mcq', key: 'q3', marks: 2, scenario: 'You wrote a program that prints Pass when the average mark is 50 or more.', text: 'Which test is most likely to catch a mistake in the comparison?', opts: ['marks 30, 40, 20 (average 30)', 'marks 50, 50, 50 (average exactly 50)', 'marks 90, 80, 70 (average 80)', 'marks 60, 61, 62 (average 61)'], answer: 1,
    why: 'An average of exactly 50 sits on the edge. It tells > and >= apart.' },
  { kind: 'num', marks: 1, text: 'For marks 62, 48 and 71, how many times does the loop body run?', answer: '3',
    why: 'A for-each loop runs once for every item, so three marks means three runs.' },
  { kind: 'flow', key: 'q5', marks: 2, scenario: 'A shop gives 10% off when the total is R500 or more.', text: 'Which flowchart maps this correctly?', opts: ['A', 'B', 'C'], answer: 2,
    why: 'C reads the total, asks a yes or no question in a diamond, and only applies the discount on yes. A uses a rectangle for the question, and B gives the discount before asking.' },
  { kind: 'code', marks: 4, scenario: 'A shop gives 10% off when the total is R500 or more. The total is already read for you.', text: 'Finish the program so it prints the amount to pay.',
    why: 'Use if (total >= 500) to apply total * 0.9, then print total. Sample: 600 prints 540.0, 450 prints 450.0, 500 prints 450.0.' }
];
if (MODE === 'uni') {
  QS[0] = { kind: 'mcq', key: 'q1', marks: 1, text: 'What is the value of x after these lines run?', opts: ['4', '4.5', '2', '5'], answer: 0,
    why: '7 % 3 is 1, and 7 / 2 is 3 because both are ints. So x becomes 1 + 3 = 4.' };
  QS[4] = { kind: 'mcq', key: 'q5', marks: 2, text: 'What value of i is printed?', opts: ['9', '10', '12', '13'], answer: 2,
    why: 'i goes 0, 3, 6, 9, 12. At 12 the condition i < 10 is false, the loop stops and 12 is printed.' };
}
const SAMPLE = [600, 450, 500];
const TOTAL = QS.reduce((a, q) => a + q.marks, 0);
const LIMIT = 30 * 60;
class Component extends DCLogic {
  constructor(props) {
    super(props);
    let theme = 'light'; try { theme = localStorage.getItem('katcode-theme') || 'light'; } catch (e) {}
    let sys = false; try { sys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
    this.code = START;
    this.state = { theme: theme, sys: sys, qi: 0, ans: [null, null, null, '', null, ''], flags: [false, false, false, false, false, false], left: LIMIT, view: MODE === 'uni' ? 'cover' : 'test', sub: false, away: false, awayN: 0, saved: 0, run: 'Run your code to see what it prints for the sample totals.', rev: 0, shown: false };
    this.iv = setInterval(() => { if (this.state.view === 'test' && this.state.left > 0) { this.setState({ left: this.state.left - 1 }); if (this.state.left <= 0) this.submit(); } }, 1000);
    this.onVis = () => { if (document.hidden && this.state.view === 'test') this.setState({ away: true, awayN: this.state.awayN + 1 }); };
    try { document.addEventListener('visibilitychange', this.onVis); } catch (e) {}
  }
  componentWillUnmount() { clearInterval(this.iv); clearTimeout(this.sT); clearTimeout(this.rT); try { document.removeEventListener('visibilitychange', this.onVis); } catch (e) {} }
  // simulated save: a short "Saving" then "Saved"
  touch() { this.setState({ saved: 1 }); clearTimeout(this.sT); this.sT = setTimeout(() => this.setState({ saved: 2 }), 600); }
  setAns(i, val) { const ans = this.state.ans.slice(); ans[i] = val; this.setState({ ans: ans }); this.touch(); }
  answered(i) { const a = this.state.ans[i]; return QS[i].kind === 'code' ? a.trim() !== '' && a.trim() !== START.trim() : QS[i].kind === 'num' ? String(a).trim() !== '' : a !== null; }
  // reads the code for the discount rule and works out what it would print
  simulate(src) {
    const code = src.split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    const prints = /System\.out\.print/.test(code);
    const ge = /total\s*>=\s*500\b/.test(code), gt = /total\s*>\s*500\b/.test(code) && !ge;
    const disc = /total\s*\*\s*0?\.9\b|total\s*\*=\s*0?\.9\b|total\s*-\s*total\s*\*\s*0?\.1\b|total\s*-=\s*total\s*\*\s*0?\.1\b|\*\s*0?\.9\b/.test(code);
    const out = SAMPLE.map((t) => { if (!prints) return null; const on = ge ? t >= 500 : gt ? t > 500 : false; return (on && disc ? t * 0.9 : t).toFixed(1); });
    const want = SAMPLE.map((t) => (t >= 500 ? t * 0.9 : t).toFixed(1));
    const ok = out.map((o, i) => o === want[i]);
    return { out: out, want: want, ok: ok, score: ok.filter(Boolean).length };
  }
  submit() {
    clearTimeout(this.rT);
    this.setState({ view: 'results', sub: false, shown: false });
    this.rT = setTimeout(() => this.setState({ shown: true }), 80);
  }
  mark(i) {
    const q = QS[i], a = this.state.ans[i];
    if (q.kind === 'code') { const r = this.simulate(a || ''); return Math.round(q.marks * r.score / 3); }
    if (q.kind === 'num') return String(a).trim() === q.answer ? q.marks : 0;
    return a === q.answer ? q.marks : 0;
  }
  renderVals() {
    const s = this.state, v = {}, q = QS[s.qi];
    const dark = s.theme === 'dark' || (s.theme === 'system' && s.sys);
    v.themeNow = dark ? 'dark' : 'light';
    v.inTest = s.view === 'test'; v.inResults = s.view === 'results'; v.inCover = s.view === 'cover';
    v.begin = () => this.setState({ view: 'test' });
    v.notCover = !v.inCover; v.notTestStr = v.inTest ? 'false' : 'true';
    for (let i = 1; i <= 6; i++) v['on' + i] = s.qi === i - 1;
    // timer
    const m = Math.floor(s.left / 60), sec = s.left % 60;
    v.timeText = String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    v.timeLabel = m + ' minutes ' + sec + ' seconds left';
    v.timeState = s.left <= 60 ? 'last' : s.left <= 300 ? 'low' : '';
    v.savedText = s.saved === 1 ? 'Saving' : 'Saved';
    // question
    v.qn = String(s.qi + 1); v.marks = q.marks + (q.marks === 1 ? ' mark' : ' marks'); v.qtext = q.text;
    v.hasScenario = !!q.scenario; v.scenario = q.scenario || '';
    v.flagged = s.flags[s.qi] ? 'true' : 'false'; v.flagB = !!s.flags[s.qi]; v.flagText = s.flags[s.qi] ? 'Flagged for review' : 'Flag for review';
    v.toggleFlag = () => { const f = this.state.flags.slice(); f[this.state.qi] = !f[this.state.qi]; this.setState({ flags: f }); };
    ['q1', 'q2', 'q3', 'q5'].forEach((key) => {
      const qi = { q1: 0, q2: 1, q3: 2, q5: 4 }[key];
      QS[qi].opts.forEach((o, i) => { v[key + '_c' + i] = s.ans[qi] === i ? 'true' : 'false'; v[key + '_p' + i] = () => this.setAns(qi, i); });
    });
    v.numInput = (e) => this.setAns(3, e && e.target ? e.target.value.replace(/[^0-9]/g, '') : '');
    // code question
    v.code = this.code; const pad = Math.max(0, 10 - this.code.split('\n').length); v.toks = (MODE === 'uni' ? [{ x: this.code, c: 'inherit' }] : tokenize(this.code, 'java')).concat([{ x: '\n'.repeat(pad), c: 'inherit' }]);
    v.gutter = Array.from({ length: Math.max(this.code.split('\n').length, 10) }, (_, i) => i + 1).join('\n');
    v.codeInput = (e) => { if (e && e.target) { this.code = e.target.value; this.setAns(5, this.code); } };
    v.codeKey = (e) => { if (!e || e.key !== 'Tab' || e.shiftKey) return; e.preventDefault(); const t = e.target; t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); this.code = t.value; this.setAns(5, this.code); };
    v.runCode = () => {
      const r = this.simulate(this.code);
      const lines = SAMPLE.map((t, i) => 'total = ' + t + '  →  ' + (r.out[i] === null ? '(nothing printed)' : r.out[i]));
      this.setState({ run: '$ java Checkout.java\n' + lines.join('\n') + '\n\nThis only runs the sample. Your code is marked when you submit.' });
    };
    v.runOut = s.run;
    // navigation
    v.prev = () => { if (this.state.qi > 0) this.setState({ qi: this.state.qi - 1 }); }; v.prevDis = s.qi === 0 ? 'true' : 'false';
    v.nextText = MODE === 'uni' ? (s.qi === 5 ? 'Finish paper' : 'Next question') : s.qi === 5 ? 'Review and submit' : 'Next';
    v.next = () => { if (this.state.qi < 5) this.setState({ qi: this.state.qi + 1 }); else this.setState({ sub: true }); };
    const answeredN = QS.filter((x, i) => this.answered(i)).length;
    v.answeredN = String(answeredN); v.answeredPct = (answeredN / 6 * 100) + '%';
    v.navs = QS.map((x, i) => ({ n: String(i + 1), st: this.answered(i) ? 'answered' : '', cur: i === s.qi ? 'step' : 'false', fd: s.flags[i] ? 'block' : 'none',
      stt: this.answered(i) ? 'Answered' : 'Not answered', flt: s.flags[i] ? 'Marked for review' : '', cr: i === s.qi ? 'true' : 'false',
      al: 'Question ' + (i + 1) + (this.answered(i) ? ', answered' : ', not answered') + (s.flags[i] ? ', flagged' : ''), go: () => this.setState({ qi: i, sub: false }) }));
    // submit
    const open = QS.map((x, i) => i).filter((i) => !this.answered(i)), flagged = QS.map((x, i) => i).filter((i) => s.flags[i]);
    v.subShow = s.sub;
    v.askSubmit = () => { this.setState({ sub: true }); setTimeout(() => { const el = document.getElementById('ts-keep'); if (el) el.focus(); }, 40); };
    v.cancelSubmit = () => this.setState({ sub: false });
    v.doSubmit = () => this.submit();
    v.subText = open.length ? 'You have ' + open.length + (open.length === 1 ? ' question' : ' questions') + ' without an answer' + (flagged.length ? ' and ' + flagged.length + ' flagged' : '') + '. You cannot change your answers after you submit.'
      : flagged.length ? 'Every question has an answer, and ' + flagged.length + (flagged.length === 1 ? ' is' : ' are') + ' flagged for review. You cannot change your answers after you submit.' : 'Every question has an answer. You cannot change your answers after you submit.';
    const goList = open.concat(flagged.filter((i) => open.indexOf(i) < 0));
    v.subList = goList.length > 0;
    v.openQs = goList.map((i) => ({ t: 'Go to question ' + (i + 1) + (open.indexOf(i) >= 0 ? '' : MODE === 'uni' ? ' (marked for review)' : ' (flagged)'), go: () => this.setState({ qi: i, sub: false }) }));
    v.awayShow = s.away && v.inTest; v.hideAway = () => this.setState({ away: false });
    // results
    const marks = QS.map((x, i) => this.mark(i)), got = marks.reduce((a, b) => a + b, 0), pct = Math.round(got / TOTAL * 100);
    v.pct = pct + '%'; v.pts = got + ' of ' + TOTAL + ' marks';
    v.ringOff = (2 * Math.PI * 54 * (1 - (s.shown ? got / TOTAL : 0))).toFixed(1);
    v.ringC = pct >= 75 ? '#1E9E62' : pct >= 50 ? '#E6A01A' : '#D23B32';
    v.passed = pct >= 50 ? 'true' : 'false'; v.badge = pct >= 50 ? 'Passed' : 'Not passed yet';
    v.resHead = pct >= 75 ? 'Strong result.' : pct >= 50 ? 'You passed.' : 'Not this time.';
    const used = LIMIT - s.left, um = Math.floor(used / 60);
    v.resSub = 'You scored ' + got + ' of ' + TOTAL + ' in ' + um + (um === 1 ? ' minute' : ' minutes') + '. ' + (MODE === 'uni' ? (pct >= 50 ? 'You are on track for your university test.' : 'Go through the explanations below, then try another practice paper.') : pct >= 50 ? 'Topic 2: Loops is now open.' : 'You can take the test again in 24 hours. Revise the questions below first.') + (s.awayN ? ' You left the test tab ' + s.awayN + (s.awayN === 1 ? ' time.' : ' times.') : '');
    v.nextStep = MODE === 'uni' ? 'Try another practice paper' : pct >= 50 ? 'Start Topic 2' : 'Revise Topic 1';
    v.scoreLine = got + ' out of ' + TOTAL; v.pctLine = pct + ' per cent'; v.outcome = pct >= 50 ? 'Pass' : 'Not yet passed'; v.timeTaken = um + (um === 1 ? ' minute' : ' minutes'); v.awayLine = s.awayN === 0 ? 'None recorded' : s.awayN + (s.awayN === 1 ? ' time' : ' times');
    v.leftPct = (s.left / LIMIT * 100).toFixed(2) + '%';
    v.review = QS.map((x, i) => {
      const a = s.ans[i];
      const yours = x.kind === 'code' ? (this.answered(i) ? 'Your code printed ' + this.simulate(a).out.map((o) => o === null ? 'nothing' : o).join(', ') : 'No code written') : x.kind === 'num' ? (a ? 'You answered ' + a : 'No answer') : (a === null ? 'No answer' : 'You chose ' + (x.kind === 'flow' ? 'flowchart ' : '') + x.opts[a]);
      const L = (k) => '(' + 'abcd'[k] + ') ' + x.opts[k];
      const given = x.kind === 'code' ? (this.answered(i) ? 'Program submitted' : 'No answer') : x.kind === 'num' ? (a ? a : 'No answer') : (a === null ? 'No answer' : (x.kind === 'flow' ? 'Flowchart ' + x.opts[a] : L(a)));
      const correct = x.kind === 'code' ? 'Model answer in the memorandum' : x.kind === 'num' ? x.answer : x.kind === 'flow' ? 'Flowchart ' + x.opts[x.answer] : L(x.answer);
      return { n: String(i + 1), given: given, correct: correct, got: String(marks[i]), max: String(x.marks), q: (i + 1) + '. ' + x.text, a: yours, why: x.why, ok: marks[i] === x.marks ? 'true' : 'false', m: marks[i] === x.marks ? '✓' : '✕', pts: marks[i] + '/' + x.marks };
    });
    return v;
  }
}

