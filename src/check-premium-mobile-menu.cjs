"use strict";
// Read-only regression checks. No files are changed.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const files = {
  markup: path.join(root, '_includes/fragments/html/public-header.html'),
  css: path.join(root, '_includes/fragments/css/public-header.css'),
  extractor: path.join(root, 'extract-public.cjs'),
  controller: path.join(root, '_includes/fragments/js/public-header.js'),
};
for (const file of Object.values(files)) if (!fs.existsSync(file)) throw new Error(`Missing ${file}`);
const source = Object.fromEntries(Object.entries(files).map(([k,v])=>[k, fs.readFileSync(v,'utf8')]));
function check(condition, label) {
  if (!condition) throw new Error('FAIL: ' + label);
  console.log('PASS:', label);
}
function section(html) {
  const start = html.indexOf('<div class="kc-mmenu"');
  if (start < 0) throw new Error('No mobile menu container');
  const r = /<div\b[^>]*>|<\/div\s*>/g;
  r.lastIndex = start;
  let depth=0,m;
  while ((m=r.exec(html))) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth===0) return {start,end:r.lastIndex,fragment:html.slice(start,r.lastIndex)};
  }
  throw new Error('Unbalanced menu container');
}
const menu = section(source.markup);
check(source.markup.includes('data-kc-menu="true"') && source.markup.includes('id="kc-mobile-navigation"'), 'Existing hamburger/panel hooks preserved');
check((menu.fragment.match(/class="kc-mmenu-icon"/g)||[]).length===5, 'Five navigation icons');
check(!/kc-mmenu-arrow|kc-mmenu-no|kc-mmenu-intro|kc-mmenu-shapes|↗/.test(menu.fragment), 'No chevrons, numbers or redundant branding');
check((menu.fragment.match(/<a\b/g)||[]).length===7, 'Five links plus two actions');
check(menu.fragment.indexOf('Start Module 1 free') < menu.fragment.lastIndexOf('Log in'), 'Primary action above Log in');
check(source.css.includes('KATCODE_PREMIUM_MOBILE_MENU_V1') && source.css.includes('border:0!important;border-radius:14px'), 'No active-link side border');
check(source.extractor.includes('kcDecorateMobile') && source.extractor.includes('KATCODE_PREMIUM_MOBILE_MENU_V1'), 'Design persists through re-extraction');
// Accept the two existing controller names for the same selector. This checks
// wiring, not a particular JavaScript variable name.
const controllerButton = /\bconst\s+(?:BUTTON|SELECTOR)\s*=\s*['"]\[data-kc-menu\]['"]/.test(source.controller);
const controllerPanel = /\bconst\s+PANEL\s*=\s*['"]#kc-mobile-navigation['"]/.test(source.controller);
const controllerDelegates = /\bdocument\.addEventListener\(\s*['"]click['"]/.test(source.controller);
const controllerToggles = source.controller.includes('kc-menu-open');
check(controllerButton && controllerPanel && controllerDelegates && controllerToggles,
  'Existing menu controller remains compatible');

// Compare with the pre-menu backup only when the backup actually contains
// the original mobile container. Older backups can predate that structure.
const original = files.markup + '.before-premium-menu.bak';
if (!fs.existsSync(original)) {
  console.log('SKIP: Header backup comparison (no pre-menu backup exists).');
} else {
  const old = fs.readFileSync(original, 'utf8');
  if (!/<div\b[^>]*\bclass=["'][^"']*\bkc-mmenu\b/.test(old)) {
    console.log('SKIP: Header backup comparison (backup has no .kc-mmenu container).');
  } else {
    const oldBlock = section(old);
    check(
      old.slice(0, oldBlock.start) === source.markup.slice(0, menu.start) &&
      old.slice(oldBlock.end) === source.markup.slice(menu.end),
      'No changes outside the mobile menu in header HTML'
    );
  }
}
console.log('All applicable static menu checks passed. Build with: node src/script-runner.cjs build');
