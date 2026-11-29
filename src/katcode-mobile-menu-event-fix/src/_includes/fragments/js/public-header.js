/* Shared public header controller.
   Delegated events keep the menu working even when DCLogic refreshes DOM nodes.
   Loaded in document <head>, before designer page logic is mounted. */
(()=>{
  if (window.__KATCODE_PUBLIC_MENU_BOUND__) return;
  window.__KATCODE_PUBLIC_MENU_BOUND__ = true;

  const SHELL = '[data-kc-public-shell]';
  const SELECTOR = '[data-kc-menu]';
  const PANEL = '#kc-mobile-navigation';
  const mobile = window.matchMedia('(max-width: 1000px)');

  const get = () => {
    const shell = document.querySelector(SHELL);
    if (!shell) return null;
    const button = shell.querySelector(SELECTOR);
    const panel = shell.querySelector(PANEL);
    return button && panel ? {shell, button, panel} : null;
  };

  const setOpen = (value, restoreFocus = false) => {
    const els = get();
    if (!els) return;
    const {shell, button, panel} = els;
    const wasOpen = shell.classList.contains('kc-menu-open');
    const open = Boolean(value && mobile.matches);
    if (open) shell.classList.remove('kc-header-hidden');
    shell.classList.toggle('kc-menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', String(!open));
    if (!open && wasOpen && restoreFocus) button.focus();
  };

  // Capture phase runs before page-level delegated click handlers. It also
  // works when the designer runtime replaces the original button element.
  document.addEventListener('click', event => {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    const button = target.closest(SELECTOR);
    if (button && button.closest(SHELL)) {
      event.preventDefault();
      event.stopPropagation();
      const shell = button.closest(SHELL);
      setOpen(!shell.classList.contains('kc-menu-open'));
      return;
    }
    const els = get();
    if (!els || !els.shell.classList.contains('kc-menu-open')) return;
    if (target.closest(PANEL + ' a')) {
      setOpen(false);
    } else if (!els.shell.contains(target)) {
      setOpen(false);
    }
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const els = get();
      if (els && els.shell.classList.contains('kc-menu-open')) {
        event.preventDefault();
        setOpen(false, true);
      }
    }
  }, true);

  const onResize = () => { if (!mobile.matches) setOpen(false); };
  if (mobile.addEventListener) mobile.addEventListener('change', onResize);
  else mobile.addListener(onResize);

  let lastY = window.scrollY;
  let touchY = 0;
  const direction = delta => {
    if (Math.abs(delta) < 3) return;
    const els = get();
    if (!els) return;
    if (els.shell.classList.contains('kc-menu-open')) setOpen(false);
    els.shell.classList.toggle('kc-header-hidden', delta > 0);
  };
  window.addEventListener('scroll', () => {
    const nextY = window.scrollY;
    direction(nextY - lastY);
    lastY = nextY;
  }, {passive:true});
  // Landing intercepts scrolling in its cinematic scenes. Wheel and touch
  // gestures therefore need to drive the same shared header behaviour.
  window.addEventListener('wheel', event => direction(event.deltaY), {passive:true,capture:true});
  window.addEventListener('touchstart', event => {
    touchY = event.touches[0]?.clientY ?? 0;
  }, {passive:true,capture:true});
  window.addEventListener('touchmove', event => {
    const y = event.touches[0]?.clientY ?? touchY;
    direction(touchY - y);
    touchY = y;
  }, {passive:true,capture:true});
})();
