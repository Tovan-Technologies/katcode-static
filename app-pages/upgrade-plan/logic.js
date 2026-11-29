
// KATCODE upgrade: add to your plan in three steps. Placeholder add-ons and prices in rand, monthly like the course plan.
const BASE = 99;
const ADDONS = [
  { id: 'projects', name: 'Projects plan', month: 49, where: 'In Projects', go: 'Start a project' },
  { id: 'prep', name: 'University test prep', month: 39, where: 'In Assessments', go: 'Open a practice paper' }
];
const fmtDate = (d) => d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
class Component extends DCLogic {
  constructor(props) {
    super(props);
    let theme = 'light'; try { theme = localStorage.getItem('katcode-theme') || 'light'; } catch (e) {}
    let sys = false; try { sys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
    const now = new Date();
    this.state = { theme: theme, sys: sys, step: 0, sel: { projects: true }, busy: false, failed: false, tries: 0,
      now: now.getTime(), renew: new Date(now.getFullYear(), now.getMonth() + (now.getDate() >= 19 ? 1 : 0), 19) };
  }
  componentWillUnmount() { clearTimeout(this.pT); }
  top() { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }
  renderVals() {
    const s = this.state, v = {};
    const dark = s.theme === 'dark' || (s.theme === 'system' && s.sys);
    v.themeNow = dark ? 'dark' : 'light';
    ['0', '1', '2'].forEach((i) => { v['st' + i] = +i === s.step ? 'now' : +i < s.step ? 'done' : ''; });
    v.onChoose = s.step === 0; v.onReview = s.step === 1; v.onDone = s.step === 2;
    v.renewDate = fmtDate(s.renew);
    // choose
    ADDONS.forEach((a) => { v['on_' + a.id] = s.sel[a.id] ? 'true' : 'false'; v['pick_' + a.id] = () => { const sel = Object.assign({}, this.state.sel); sel[a.id] = !sel[a.id]; this.setState({ sel: sel }); }; });
    const chosen = ADDONS.filter((a) => s.sel[a.id]), add = chosen.reduce((t, a) => t + a.month, 0);
    v.noneSel = chosen.length ? 'false' : 'true';
    v.barText = chosen.length ? chosen.length + (chosen.length === 1 ? ' add-on' : ' add-ons') + ', R' + add + ' a month' : 'Choose at least one';
    v.goReview = () => { if (!chosen.length) return; this.setState({ step: 1, failed: false }); this.top(); };
    v.backChoose = () => this.setState({ step: 0, failed: false });
    // review: pay only for the days left in this period
    const DAY = 864e5, start = new Date(s.renew.getFullYear(), s.renew.getMonth() - 1, s.renew.getDate());
    const daysLeft = Math.max(1, Math.ceil((s.renew - s.now) / DAY)), periodDays = Math.round((s.renew - start) / DAY);
    const today = Math.round(add * daysLeft / periodDays);
    v.lines = chosen.map((a) => ({ name: a.name, price: String(a.month), where: a.where }));
    v.daysLeft = String(daysLeft); v.today = String(today); v.vat = (today * 15 / 115).toFixed(2);
    v.addTotal = String(add); v.newTotal = String(BASE + add);
    v.failed = s.failed; v.busyS = s.busy ? 'true' : 'false'; v.busy = s.busy; v.idle = !s.busy;
    v.busyText = 'Paying R' + today;
    v.payText = s.failed ? 'Try again: pay R' + today : 'Confirm and pay R' + today;
    // the first attempt can be declined so the error state is visible in the preview; the next one goes through
    v.pay = () => {
      if (this.state.busy) return;
      this.setState({ busy: true, failed: false }); clearTimeout(this.pT);
      this.pT = setTimeout(() => {
        if (this.props && this.props.declineFirst && this.state.tries === 0) { this.setState({ busy: false, failed: true, tries: 1 }); return; }
        this.setState({ busy: false, step: 2, tries: this.state.tries + 1 }); this.top();
      }, 1400);
    };
    // done
    v.doneHead = chosen.length === 1 ? chosen[0].name + ' is added.' : 'Your add-ons are ready.';
    v.goText = chosen.length ? chosen[0].go : 'Back to learning';
    return v;
  }
}

