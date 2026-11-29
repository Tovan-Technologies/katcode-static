
// KATCODE lesson page: read the problem, map it in shapes, check the logic, then write the code
const NODES = {
  start: [360, 40, 120, 48], read: [360, 116, 210, 48], total: [360, 188, 210, 48], more: [360, 300, 200, 96], add: [590, 300, 170, 48],
  avg: [360, 400, 210, 48], dec: [360, 500, 230, 100], pass: [190, 610, 190, 48], fail: [530, 610, 190, 48], end: [360, 700, 120, 48]
};
const LABEL = { read: 'Read marks', total: 'Set total to 0', more: 'More marks?', add: 'Add mark to total', avg: 'Work out average', dec: 'Average ≥ 50?', pass: 'Print Pass', fail: 'Print Fail' };
const ASSIGN = ['read', 'total', 'more', 'add', 'avg', 'dec', 'pass', 'fail'];
const ANSWER = { read: 'process', total: 'process', more: 'decision', add: 'process', avg: 'process', dec: 'decision', pass: 'process', fail: 'process' };
const EDGES = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10'];
// the path one set of marks takes, step by step: [node, edge used to reach it, running total, marks added so far]
const route = (set) => {
  const r = [['start', null], ['read', 'e0'], ['total', 'e1'], ['more', 'e2']];
  set.forEach((m, i) => { r.push(['add', 'e3', i + 1]); r.push(['more', 'e4', i + 1]); });
  const ok = set.reduce((a, b) => a + b, 0) / set.length >= 50;
  r.push(['avg', 'e5']); r.push(['dec', 'e6']); r.push([ok ? 'pass' : 'fail', ok ? 'e7' : 'e8']); r.push(['end', ok ? 'e9' : 'e10']);
  return r;
};
const COL = { end: '#1E9E62', process: '#2F55D4', decision: '#E6A01A' };
const STEPS = ['read', 'map', 'check', 'code'];
const SETS = [[62, 48, 71], [40, 45, 52], [50, 50, 50]];
const START = {
  java: 'int[] marks = readMarks();\nint total = 0;\nfor (int m : marks) {\n    total += m;\n}\ndouble avg = (double) total / marks.length;\n\n// PASS? Print "Pass" if avg is 50 or more,\n// otherwise print "Fail".\n\n',
  py: 'marks = read_marks()\ntotal = 0\nfor m in marks:\n    total += m\navg = total / len(marks)\n\n# PASS? Print "Pass" if avg is 50 or more,\n# otherwise print "Fail".\n\n'
};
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
const shapePath = (kind, b, dashed) => {
  const [cx, cy, w, h] = b, x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  if (kind === 'end') { const rx = w / 2, ry = h / 2; return 'M' + x0 + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 1 0 ' + x1 + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 1 0 ' + x0 + ' ' + cy + ' Z'; }
  if (kind === 'decision') return 'M' + cx + ' ' + y0 + ' L' + x1 + ' ' + cy + ' L' + cx + ' ' + y1 + ' L' + x0 + ' ' + cy + ' Z';
  const r = dashed ? 12 : 8;
  return 'M' + (x0 + r) + ' ' + y0 + ' H' + (x1 - r) + ' Q' + x1 + ' ' + y0 + ' ' + x1 + ' ' + (y0 + r) + ' V' + (y1 - r) + ' Q' + x1 + ' ' + y1 + ' ' + (x1 - r) + ' ' + y1 + ' H' + (x0 + r) + ' Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - r) + ' V' + (y0 + r) + ' Q' + x0 + ' ' + y0 + ' ' + (x0 + r) + ' ' + y0 + ' Z';
};
const avgOf = (s) => s.reduce((a, b) => a + b, 0) / s.length;
const fmt = (n) => (Math.round(n * 10) / 10).toFixed(1);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    // theme: same choice as the rest of the app (light, dark or the device's)
    try { this.kt = localStorage.getItem('katcode-theme') || 'light'; } catch (e) { this.kt = 'light'; }
    try { this.ksys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { this.ksys = false; }
    this.codes = { java: START.java, py: START.py };
    this.state = {
      step: 'read', maxStep: 0, tab: 'flow', shapes: { read: null, avg: null, dec: null, pass: null, fail: null }, sel: null,
      hint: false, wrong: [], missing: [], logicOk: false, runs: [false, false, false], tSet: -1, tK: -1,
      speed: 1, paused: false, rev: 0, lang: 'java', out: 'Press Run to test your code.', outKind: 'idle', tests: [null, null, null], complete: false, running: false
    };
  }
  componentWillUnmount() { clearTimeout(this.tIv); clearTimeout(this.rT); }
  goStep(s) {
    const i = STEPS.indexOf(s);
    if (i < 0 || i > this.state.maxStep) return;
    this.setState({ step: s, tab: s === 'code' ? 'code' : 'flow', sel: null });
  }
  give(kind) {
    const s = this.state;
    if (s.step !== 'map' || s.logicOk || !s.sel) return;
    const shapes = Object.assign({}, s.shapes); shapes[s.sel] = kind;
    // move on to the next step that still has no shape
    const next = ASSIGN.find((k) => !shapes[k]) || null;
    this.setState({ shapes: shapes, sel: next, wrong: s.wrong.filter((k) => k !== s.sel), missing: s.missing.filter((k) => k !== s.sel) });
  }
  checkLogic() {
    const s = this.state;
    const missing = ASSIGN.filter((k) => !s.shapes[k]);
    const wrong = ASSIGN.filter((k) => s.shapes[k] && s.shapes[k] !== ANSWER[k]);
    if (missing.length || wrong.length) { this.setState({ missing: missing, wrong: wrong, sel: null }); return; }
    this.setState({ logicOk: true, wrong: [], missing: [], sel: null, step: 'check', maxStep: Math.max(s.maxStep, 2) });
  }
  trace(i) {
    clearTimeout(this.tIv);
    const runs = this.state.runs.slice(); runs[i] = true;
    const last = route(SETS[i]).length - 1;
    this.setState({ tSet: i, tK: 0, runs: runs, paused: false });
    if (this.reduce()) { this.setState({ tK: last }); return; }
    this.schedule();
  }
  // one step every 650ms at 1x; 0.5x is twice as slow, 1.5x is faster
  schedule() { clearTimeout(this.tIv); this.tIv = setTimeout(() => this.advance(true), 650 / (this.state.speed || 1)); }
  advance(auto) {
    const s = this.state; if (s.tSet < 0) return;
    const last = route(SETS[s.tSet]).length - 1;
    if (auto && s.paused) return;
    if (s.tK >= last) return;
    this.setState({ tK: s.tK + 1 });
    if (auto && s.tK + 1 < last) this.schedule();
  }
  togglePlay() {
    const s = this.state; if (s.tSet < 0) return;
    const last = route(SETS[s.tSet]).length - 1;
    if (s.tK >= last) { this.trace(s.tSet); return; }
    if (s.paused) { this.setState({ paused: false }); this.schedule(); } else { clearTimeout(this.tIv); this.setState({ paused: true }); }
  }
  reduce() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  run() {
    if (this.state.running) return;
    const lang = this.state.lang;
    const el = document.getElementById(lang === 'java' ? 'lk-code-java' : 'lk-code-py');
    if (el) this.codes[lang] = el.value;
    this.setState({ running: true });
    clearTimeout(this.rT);
    this.rT = setTimeout(() => this.setState(Object.assign({ running: false }, this.simulate(this.codes[lang], lang))), 650);
  }
  // simulated run: reads the code for the decision and prints what three test cases would give
  simulate(src, lang) {
    const code = src.split('\n').map((l) => l.replace(lang === 'java' ? /\/\/.*$/ : /#.*$/, '')).join('\n');
    const cmd = lang === 'java' ? '$ java StudentResult.java' : '$ python student_result.py';
    const count = (re) => (code.match(re) || []).length;
    if (count(/\(/g) !== count(/\)/g) || (lang === 'java' && count(/\{/g) !== count(/\}/g))) {
      return { outKind: 'error', tests: [null, null, null], out: cmd + '\nError: a bracket is opened but never closed.\n\nCheck that every ( has a ) and every { has a }.' };
    }
    if (lang === 'py' && /^\s*(if|elif|else)\b[^:\n]*$/m.test(code)) {
      return { outKind: 'error', tests: [null, null, null], out: cmd + '\nSyntaxError: expected \':\'\n\nIn Python, an if or else line ends with a colon.' };
    }
    const printRe = lang === 'java' ? /System\.out\.print/ : /\bprint\s*\(/;
    const hasPrint = printRe.test(code), hasPass = /["']Pass["']/.test(code), hasFail = /["']Fail["']/.test(code);
    let cmp = null;
    if (/avg\s*>=\s*50(\.0)?\b/.test(code) || /50(\.0)?\s*<=\s*avg/.test(code) || /avg\s*<\s*50(\.0)?\b/.test(code) && !/avg\s*<=/.test(code)) cmp = 'ok';
    else if (/avg\s*>\s*50/.test(code) || /50(\.0)?\s*<\s*avg/.test(code) || /avg\s*<=\s*50/.test(code)) cmp = 'edge';
    const hasBranch = /\bif\b/.test(code) || (lang === 'java' && /\?/.test(code));
    const line = (i, got, ok) => 'Test ' + (i + 1) + '  ' + SETS[i].join(', ') + '  →  ' + (got || '(nothing printed)') + (ok ? '   ✓' : '   ✗ expected ' + (avgOf(SETS[i]) >= 50 ? 'Pass' : 'Fail'));
    let got, hint = '';
    if (!hasPrint) { got = [null, null, null]; hint = lang === 'java' ? 'Nothing was printed. Show the result with System.out.println(...).' : 'Nothing was printed. Show the result with print(...).'; }
    else if (!hasPass || !hasFail) { got = [null, null, null]; hint = 'Print the words "Pass" and "Fail" exactly, in quotes.'; }
    else if (!hasBranch || !cmp) { got = ['Pass', 'Pass', 'Pass']; hint = 'Your program never compares the average with 50. Add the decision from the PASS? diamond.'; }
    else if (cmp === 'edge') { got = ['Pass', 'Fail', 'Fail']; hint = 'An average of exactly 50 should pass. Use >= so that 50 takes the yes path.'; }
    else got = ['Pass', 'Fail', 'Pass'];
    const tests = SETS.map((s, i) => got[i] === (avgOf(s) >= 50 ? 'Pass' : 'Fail'));
    const passed = tests.filter(Boolean).length;
    const out = cmd + '\n' + SETS.map((s, i) => line(i, got[i], tests[i])).join('\n') + (hint ? '\n\nHint: ' + hint : '\n\nAll 3 tests passed.');
    return { tests: tests, out: out, outKind: passed === 3 ? 'pass' : 'fail', complete: passed === 3 || this.state.complete };
  }
  renderVals() {
    const s = this.state, v = {};
    const si = STEPS.indexOf(s.step);
    // steps
    STEPS.forEach((k, i) => {
      const done = i < s.maxStep || (k === 'code' && s.complete), cur = i === si, open = i <= s.maxStep;
      v['go_' + k] = () => this.goStep(k);
      v['cur_' + k] = cur ? 'step' : 'false'; v['lock_' + k] = open ? 'false' : 'true'; v['scur_' + k] = open ? 'pointer' : 'default';
      v['sfill_' + k] = done || cur ? '1' : '0'; v['sbar_' + k] = done ? '#1E9E62' : '#12112A';
      v['stc_' + k] = cur ? '#12112A' : open ? '#5A5A75' : '#9A9AB0'; v['sdone_' + k] = done && !cur;
    });
    v.isRead = s.step === 'read'; v.isMap = s.step === 'map'; v.isCheck = s.step === 'check'; v.isCode = s.step === 'code';
    v.toMap = () => this.setState({ step: 'map', tab: 'flow', maxStep: Math.max(s.maxStep, 1), sel: s.logicOk ? null : (ASSIGN.find((k) => !s.shapes[k]) || null) });
    // map step
    const placed = ASSIGN.filter((k) => s.shapes[k]).length;
    v.mapPct = (placed / ASSIGN.length * 100) + '%'; v.mapText = placed + ' of ' + ASSIGN.length;
    v.hintOpen = s.hint; v.hintClosed = !s.hint; v.openHint = () => this.setState({ hint: true });
    v.checkLogic = () => this.checkLogic(); v.checkDis = 'false'; v.checkO = '1'; v.checkCur = 'pointer';
    const msg = (k) => {
      if (!s.shapes[k]) return 'Give “' + LABEL[k] + '” a shape.';
      if (ANSWER[k] === 'decision') return '“' + LABEL[k] + '” asks a yes or no question, so it needs a decision diamond.';
      if (s.shapes[k] === 'end') return 'Circles only mark where a program starts and ends. “' + LABEL[k] + '” does something, so it is a process.';
      return '“' + LABEL[k] + '” does something rather than ask a question, so it is a process rectangle.';
    };
    const issues = s.missing.concat(s.wrong);
    v.hasMapErr = issues.length > 0 && s.step === 'map';
    v.errHead = s.missing.length && !s.wrong.length ? 'Some steps have no shape yet.' : 'Not quite. ' + issues.length + (issues.length === 1 ? ' step needs' : ' steps need') + ' another look.';
    v.err1 = issues[0] ? msg(issues[0]) : ''; v.err2 = issues[1] ? msg(issues[1]) : ''; v.hasErr2 = !!issues[1];
    // flowchart nodes
    const R = s.tSet >= 0 ? route(SETS[s.tSet]) : [];
    const kNow = Math.min(s.tK, R.length - 1);
    const active = kNow >= 0 && R[kNow] ? R[kNow][0] : null;
    const visited = R.slice(0, kNow + 1).map((x) => x[0]);
    const edges = R.slice(1, kNow + 1).map((x) => x[1]);
    const resultAt = R.length - 2;
    Object.keys(NODES).forEach((k) => {
      const fixed = k === 'start' || k === 'end';
      const kind = fixed ? 'end' : s.shapes[k];
      const col = k === 'end' ? '#D23B32' : kind ? COL[kind] : '#12112A';
      const isSel = s.sel === k, isWrong = s.step === 'map' && s.wrong.indexOf(k) >= 0, isMissing = s.step === 'map' && s.missing.indexOf(k) >= 0;
      const on = active === k, seen = visited.indexOf(k) >= 0;
      v['nd_' + k] = shapePath(kind || 'process', NODES[k], !kind);
      v['nda_' + k] = kind ? 'none' : '6 5';
      v['nf_' + k] = on ? col + '40' : seen ? col + '1F' : isSel ? '#2F55D41A' : kind ? col + '14' : 'rgba(255,255,255,0.7)';
      v['ns_' + k] = isWrong || isMissing ? '#D23B32' : isSel ? '#2F55D4' : kind ? col : 'rgba(18,17,42,0.38)';
      v['nw_' + k] = on ? '3' : isSel || isWrong || isMissing ? '2.4' : '1.8';
      v['nt_' + k] = kind ? '#12112A' : '#5A5A75';
      if (!fixed) {
        v['pick_' + k] = () => { if (this.state.step === 'map' && !this.state.logicOk) this.setState({ sel: this.state.sel === k ? null : k }); };
        v['sel_' + k] = isSel ? 'true' : 'false';
        v['al_' + k] = kind ? ({ end: 'circle', process: 'process rectangle', decision: 'decision diamond' }[kind]) : 'no shape yet';
      }
    });
    EDGES.forEach((e) => {
      const lit = edges.indexOf(e) >= 0;
      v['ec_' + e] = e === 'e4' ? '#2F55D4' : '#12112A'; v['eo_' + e] = lit ? '0.9' : e === 'e4' ? '0.6' : '0.3'; v['ew_' + e] = lit ? '2.4' : '1.5';
    });
    v.edash = '5 4';
    v.ncur = s.step === 'map' && !s.logicOk ? 'pointer' : 'default';
    v.palDis = s.step === 'map' && s.sel && !s.logicOk ? 'false' : 'true';
    v.palO = v.palDis === 'false' ? '1' : '0.45'; v.palCur = v.palDis === 'false' ? 'pointer' : 'default';
    v.give_end = () => this.give('end'); v.give_process = () => this.give('process'); v.give_decision = () => this.give('decision');
    v.showSelTip = s.step === 'map' && !s.logicOk;
    v.selTip = s.sel ? 'Now choose a shape for “' + LABEL[s.sel] + '”' : placed === ASSIGN.length ? 'All steps have a shape. Check your logic.' : 'Click a step to give it a shape';
    // trace badges
    const set = s.tSet >= 0 ? SETS[s.tSet] : null, a = set ? avgOf(set) : 0;
    const added = R.slice(0, kNow + 1).reduce((n, x) => (x[0] === 'add' ? x[2] : n), 0);
    const run = set ? set.slice(0, added).reduce((p, q) => p + q, 0) : 0;
    const cur = R[kNow] || [];
    v.tv_read = set ? set.join(', ') : ''; v.tv_total = 'total = 0'; v.tv_add = String(run);
    v.tv_more = cur[0] === 'more' && set ? (added < set.length ? 'yes: ' + (set.length - added) + ' left' : 'no: all added') : (set && added >= set.length ? 'no: all added' : '');
    v.tv_avg = set ? fmt(a) : ''; v.tv_dec = set ? (a >= 50 ? 'yes: ' + fmt(a) + ' ≥ 50' : 'no: ' + fmt(a) + ' < 50') : '';
    const seenAt = (k) => visited.indexOf(k) >= 0;
    ['read', 'total', 'more', 'add', 'avg', 'dec'].forEach((k) => { const show = !!set && seenAt(k) && !(k === 'more' && !v.tv_more); v['bo_' + k] = show ? '1' : '0'; v['by_' + k] = show ? '0px' : '4px'; });
    // playback bar: pause on any shape, step through, change the speed
    const lastK = R.length - 1;
    v.showTrace = s.step === 'check' && s.tSet >= 0;
    const doneT = kNow >= lastK;
    v.playLabel = doneT ? 'Replay' : s.paused ? 'Play' : 'Pause';
    v.playIcon = doneT ? 'M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z' : s.paused ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z';
    v.togglePlay = () => this.togglePlay();
    const canStep = s.paused && !doneT;
    v.stepOnce = () => { if (this.state.paused) this.advance(false); }; v.stepDis = canStep ? 'false' : 'true'; v.stepO = canStep ? '1' : '0.35'; v.stepCur = canStep ? 'pointer' : 'default';
    const curName = R[kNow] ? ({ start: 'Start', end: 'End' }[R[kNow][0]] || LABEL[R[kNow][0]]) : '';
    v.traceLabel = R.length ? 'Step ' + (kNow + 1) + ' of ' + R.length + ': ' + curName : '';
    [['05', 0.5], ['1', 1], ['15', 1.5]].forEach(([k, sp]) => {
      const on = s.speed === sp;
      v['sp' + k] = () => { this.setState({ speed: sp }); if (!this.state.paused && this.state.tSet >= 0) setTimeout(() => this.schedule(), 0); };
      v['spP' + k] = on ? 'true' : 'false'; v['spB' + k] = on ? '#FFFFFF' : 'transparent'; v['spC' + k] = on ? '#12112A' : '#D8D8E6';
    });
    // check step
    [0, 1, 2].forEach((i) => {
      const r = s.runs[i], pick = s.tSet === i, res = avgOf(SETS[i]) >= 50 ? 'Pass' : 'Fail';
      v['run' + i] = () => this.trace(i); v['rp' + i] = pick ? 'true' : 'false';
      v['rb' + i] = pick ? '#12112A' : 'rgba(18,17,42,0.12)'; v['rg' + i] = pick ? '#FFFFFF' : 'rgba(255,255,255,0.5)';
      v['rr' + i] = r && (!pick || s.tK >= resultAt) ? res : pick ? '…' : 'Run'; v['rc' + i] = r && (!pick || s.tK >= resultAt) ? (res === 'Pass' ? '#127A4A' : '#B3261E') : '#5A5A75';
    });
    v.edgeSeen = s.runs[2] && (s.tSet !== 2 || s.tK >= resultAt);
    const anyRun = s.runs.some(Boolean);
    v.codeDis = anyRun ? 'false' : 'true'; v.codeO = anyRun ? '1' : '0.45'; v.codeCur = anyRun ? 'pointer' : 'default'; v.needRuns = !anyRun;
    v.toCode = () => { if (!this.state.runs.some(Boolean)) return; clearTimeout(this.tIv); this.setState({ step: 'code', tab: 'code', maxStep: 3 }); };
    // workspace tabs
    const codeOpen = s.maxStep >= 3;
    v.onFlow = s.tab === 'flow'; v.onCode = s.tab === 'code';
    v.tabFlowSel = v.onFlow ? 'true' : 'false'; v.tabCodeSel = v.onCode ? 'true' : 'false';
    v.tabFlowC = v.onFlow ? '#12112A' : '#8A8AA0'; v.tabCodeC = v.onCode ? '#12112A' : '#8A8AA0';
    v.tabFlowX = v.onFlow ? '1' : '0'; v.tabCodeX = v.onCode ? '1' : '0';
    v.codeLocked = codeOpen ? 'false' : 'true'; v.codeLockedB = !codeOpen; v.tabCodeCur = codeOpen ? 'pointer' : 'not-allowed';
    v.showFlow = () => this.setState({ tab: 'flow' });
    v.showCode = () => { if (this.state.maxStep >= 3) this.setState({ tab: 'code' }); };
    // code editor
    const java = s.lang === 'java';
    v.isJava = java; v.isPy = !java; v.isJavaS = java ? 'true' : 'false'; v.isPyS = java ? 'false' : 'true';
    v.jBg = java ? '#FFFFFF' : 'transparent'; v.jC = java ? '#12112A' : '#5A5A75'; v.jSh = java ? '0 1px 2px rgba(18,17,42,0.12)' : 'none';
    v.pBg = java ? 'transparent' : '#FFFFFF'; v.pC = java ? '#5A5A75' : '#12112A'; v.pSh = java ? 'none' : '0 1px 2px rgba(18,17,42,0.12)';
    const keep = () => { const el = document.getElementById(this.state.lang === 'java' ? 'lk-code-java' : 'lk-code-py'); if (el) this.codes[this.state.lang] = el.value; };
    v.toJava = () => { keep(); this.setState({ lang: 'java', tests: [null, null, null], out: 'Press Run to test your code.', outKind: 'idle' }); };
    v.toPy = () => { keep(); this.setState({ lang: 'py', tests: [null, null, null], out: 'Press Run to test your code.', outKind: 'idle' }); };
    v.codeJava = this.codes.java; v.codePy = this.codes.py;
    v.fileName = java ? 'StudentResult.java' : 'student_result.py'; v.langName = java ? 'Java' : 'Python';
    v.codeInput = (e) => { if (e && e.target) { this.codes[this.state.lang] = e.target.value; this.setState({ rev: this.state.rev + 1 }); } };
    const src = this.codes[s.lang];
    v.toks = tokenize(src, s.lang);
    const nLines = Math.max(src.split('\n').length, 18);
    v.gutter = Array.from({ length: nLines }, (_, i) => i + 1).join('\n');
    v.codeKey = (e) => {
      if (!e || e.key !== 'Tab' || e.shiftKey) return;
      e.preventDefault(); const t = e.target; const p = t.selectionStart;
      t.setRangeText('    ', p, t.selectionEnd, 'end'); this.codes[this.state.lang] = t.value; this.setState({ rev: this.state.rev + 1 });
    };
    v.runCode = () => this.run(); v.runBusy = s.running ? 'true' : 'false'; v.runText = s.running ? 'Running' : 'Run';
    v.out = s.out;
    const passed = s.tests.filter((t) => t === true).length;
    v.outStat = s.outKind === 'idle' ? '' : s.outKind === 'error' ? 'Error' : passed + ' of 3 tests passed';
    v.outStatC = s.outKind === 'pass' ? '#4EC98B' : s.outKind === 'error' ? '#F48771' : '#E6B450';
    s.tests.forEach((t, i) => {
      v['tbg' + i] = t === true ? '#1E9E62' : t === false ? '#D23B32' : '#B9BACB'; v['tic' + i] = t === true ? '✓' : t === false ? '×' : '';
      v['tsr' + i] = t === true ? 'Passed' : t === false ? 'Failed' : 'Not run yet';
    });
    v.isComplete = s.complete; v.notComplete = !s.complete;
    // course sidebar: open on wide screens, tucked away on small ones; the button in the top bar toggles it
    if (this.state.navOpen === undefined) { let wide = true; try { wide = window.innerWidth >= 1200; } catch (e) {} this.state.navOpen = wide; }
    v.navOpenS = this.state.navOpen ? 'true' : 'false';
    const dk = this.kt === 'dark' || (this.kt === 'system' && this.ksys);
    v.themeNow = dk ? 'dark' : 'light'; v.isDark = dk; v.isLight = !dk; v.themeTip = dk ? 'Switch to light' : 'Switch to dark';
    v.flipTheme = () => { this.kt = dk ? 'light' : 'dark'; try { localStorage.setItem('katcode-theme', this.kt); } catch (e) {} this.setState({ kt: this.kt }); };
    v.navLabel = this.state.navOpen ? 'Hide course outline' : 'Show course outline';
    v.toggleNav = () => this.setState({ navOpen: !this.state.navOpen });
    return v;
  }
}

