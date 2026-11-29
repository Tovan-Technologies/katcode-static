"use strict";

/**
 * KATCODE — MOBILE MENU DESIGN ONLY
 *
 * Run from katcode-ui/: node src/apply-premium-mobile-menu.cjs
 *
 * Patches only:
 *   src/extract-public.cjs (the mobile-panel generator and CSS emitted by it)
 *   src/_includes/fragments/html/public-header.html (mobile-panel markup only)
 *   src/_includes/fragments/css/public-header.css (appends scoped mobile styling)
 *
 * Does NOT touch JavaScript event handling, Eleventy construction, logo, theme,
 * scroll behaviour, desktop navigation, page markup, pages, or any assets.
 * Fail closed if a source structure is unexpected. Back up each file once.
 */
const fs = require('node:fs');
const path = require('node:path');
const SRC = __dirname;
const FILES = {
  extractor: path.join(SRC, 'extract-public.cjs'),
  html: path.join(SRC, '_includes/fragments/html/public-header.html'),
  css: path.join(SRC, '_includes/fragments/css/public-header.css'),
};
const MARK = 'KATCODE_PREMIUM_MOBILE_MENU_V1';
const ICON_PATHS = {
  Learn: '<path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12.2V17c3.2 2.5 6.8 2.5 10 0v-4.8"/><path d="M21 10v6"/>',
  Projects: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  Hackathons: '<path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/><path d="m14 3-4 18"/>',
  FAQ: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-.8.9-2.1 1.3-2.1 3"/><circle cx="12" cy="17" r=".75" fill="currentColor" stroke="none"/>',
  About: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.6" r=".75" fill="currentColor" stroke="none"/>',
};
const labels = ['Learn', 'Projects', 'Hackathons', 'FAQ', 'About', 'Log in', 'Start Module 1 free'];
const icon = name => `<svg class="kc-mmenu-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]}</svg>`;

function fail(message) { throw new Error(message + '\nNo files were changed.'); }
function expectOnce(haystack, needle, purpose) {
  const first = haystack.indexOf(needle);
  if (first < 0 || haystack.indexOf(needle, first + needle.length) !== -1) fail(`Expected one ${purpose}`);
  return first;
}
function findMenuBlock(text) {
  const opener = /<div\b[^>]*\bclass="kc-mmenu"[^>]*>/g;
  const matches = [...text.matchAll(opener)];
  if (matches.length !== 1) fail(`Expected one .kc-mmenu container, found ${matches.length}`);
  const start = matches[0].index;
  const tokens = /<div\b[^>]*>|<\/div\s*>/g;
  tokens.lastIndex = start;
  let depth = 0, token;
  while ((token = tokens.exec(text))) {
    depth += token[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return { start, end: tokens.lastIndex, text: text.slice(start, tokens.lastIndex) };
    if (depth < 0) fail('Unbalanced mobile panel divs');
  }
  fail('Could not find the end of .kc-mmenu');
}
function linksFrom(fragment) {
  const anchors = [...fragment.matchAll(/<a\b[^>]*>[\s\S]*?<\/a\s*>/g)].map(x => x[0]);
  const result = new Map();
  for (const anchor of anchors) {
    const name = anchor.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      .replace(/^\d{2}\s+/, '').replace(/\s*[↗→]$/, '').trim();
    if (!labels.includes(name)) fail(`Unexpected mobile menu link: ${name}`);
    if (result.has(name)) fail(`Duplicate mobile menu link: ${name}`);
    const tag = /^<a\b[^>]*>/i.exec(anchor)?.[0];
    if (!tag || !/\bhref="[^"]+"/.test(tag)) fail(`Missing href for ${name}`);
    result.set(name, tag);
  }
  if (result.size !== labels.length) fail(`Expected ${labels.length} mobile links; found ${[...result.keys()].join(', ')}`);
  return result;
}
function makePanel(links) {
  const a = (name, children) => links.get(name) + children + '</a>';
  const rows = labels.slice(0, 5).map(name =>
    '        ' + a(name, icon(name) + `<span class="kc-mmenu-label">${name}</span>`)
  ).join('\n');
  return `<div class="kc-mmenu" id="kc-mobile-navigation" aria-label="Mobile navigation" aria-hidden="true">
    <div class="kc-mmenu-inner">
      <nav class="kc-mmenu-main" aria-label="Main mobile links">
${rows}
      </nav>
      <div class="kc-mmenu-actions">
        ${a('Start Module 1 free', 'Start Module 1 free')}
        ${a('Log in', 'Log in')}
      </div>
    </div>
  </div>`;
}

// Only selectors under .kc-public-shell .kc-mmenu* are changed, within mobile
// breakpoint. The existing menu-open mechanics and header sizing are not touched.
const styles = `
/* ${MARK}: mobile panel visual design only; no change to header mechanics. */
@media (max-width:1000px) {
  .kc-public-shell.kc-menu-open .kc-mmenu {
    background-color:var(--bg);
    background-image:radial-gradient(ellipse at 88% 98%,rgba(98,73,196,.10),transparent 56%);
  }
  .kc-public-shell .kc-mmenu-inner {
    width:min(100%,600px); margin-inline:auto; min-height:100%;
    padding:clamp(22px,4vh,40px) 22px max(24px,env(safe-area-inset-bottom));
    display:flex; flex-direction:column; gap:24px; box-sizing:border-box;
  }
  .kc-public-shell .kc-mmenu-main {display:flex;flex-direction:column;gap:0}
  .kc-public-shell .kc-mmenu-main > a {
    display:flex;align-items:center;gap:20px;min-height:74px;
    padding:12px 16px;box-sizing:border-box;
    background:transparent!important;border:0!important;border-radius:14px;
    color:var(--ink)!important;text-decoration:none;
    font-family:Geist,Arial,sans-serif;font-size:clamp(21px,5.7vw,27px);
    font-weight:580;letter-spacing:-.035em;line-height:1.22;
    transition:background-color .2s ease;
  }
  .kc-public-shell .kc-mmenu-main > a:not([aria-current="page"]):not(:last-child) {
    border-bottom:1px solid var(--line2)!important;border-radius:0;
  }
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"] {
    background:rgba(125,119,170,.16)!important;
    border:0!important;border-radius:14px;
    color:var(--ink)!important;font-weight:700;
  }
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"] .kc-mmenu-label {
    color:inherit!important;
  }
  .kc-public-shell .kc-mmenu-main > a:hover {background:rgba(125,119,170,.10)!important}
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"]:hover {background:rgba(125,119,170,.20)!important}
  .kc-public-shell .kc-mmenu-icon {
    display:block;flex:0 0 24px;width:24px;height:24px;opacity:.9;
  }
  .kc-public-shell .kc-mmenu-label {display:inline-block;flex:1;min-width:0}
  .kc-public-shell .kc-mmenu-actions {
    display:flex;flex-direction:column;gap:12px;margin-top:auto;
    padding:20px 0 0;border:0;
  }
  .kc-public-shell .kc-mmenu-actions > a {
    box-sizing:border-box;display:flex;align-items:center;justify-content:center;
    min-height:54px;padding:11px 15px;border-radius:14px;
    border:1px solid var(--line2);background:var(--kc-action-secondary-bg);
    color:var(--ink);font:650 14px/1.25 Geist,Arial,sans-serif;
    text-align:center;text-decoration:none;
  }
  .kc-public-shell .kc-mmenu-actions > .kc-mmenu-primary,
  .kc-public-shell .kc-mmenu-actions > a:first-child {
    background:var(--btn);border-color:var(--btn);color:var(--btn-ink);
  }
}
@media (max-width:360px) {
  .kc-public-shell .kc-mmenu-inner {padding-inline:16px;gap:16px}
  .kc-public-shell .kc-mmenu-main > a {min-height:62px;padding:10px 12px;gap:14px}
}
`;

// Build equivalent menu generation inside extractor. Original anchors and hrefs
// remain authoritative, so no destinations are invented or rewritten.
const sourceMenu = `  const kcMobileIcons = ${JSON.stringify(Object.fromEntries(labels.slice(0,5).map(n => [n,icon(n)])))};
  const kcDecorateMobile = (anchor, name) => anchor.replace(
    /(<a\\b[^>]*>)([\\s\\S]*?)(<\\/a\\s*>)/,
    (_, opening, content, closing) => opening + kcMobileIcons[name] +
      '<span class="kc-mmenu-label">' + content.trim() + '</span>' + closing
  );
  const built = \`<div class="kc-mmenu" id="kc-mobile-navigation" aria-label="Mobile navigation" aria-hidden="true">
    <div class="kc-mmenu-inner">
      <nav class="kc-mmenu-main" aria-label="Main mobile links">
        \${kcDecorateMobile(anchors[0], 'Learn')}
        \${kcDecorateMobile(anchors[1], 'Projects')}
        \${kcDecorateMobile(anchors[2], 'Hackathons')}
        \${kcDecorateMobile(anchors[3], 'FAQ')}
        \${kcDecorateMobile(anchors[4], 'About')}
      </nav>
      <div class="kc-mmenu-actions">
        <a class="kc-mmenu-primary" href="./Auth.dc.html">Start Module 1 free</a>
        \${anchors[5]}
      </div>
    </div>
  </div>\`;
`;

function updateExtractor(text) {
  if (text.includes(MARK)) {
    if (!text.includes('kcDecorateMobile')) fail('Extractor contains design marker but lacks menu generator');
    return text;
  }
  const fnStart = expectOnce(text, 'function makeHeader(learnHeader) {', 'makeHeader function');
  const nextFn = text.indexOf('\nfunction publicThemeCSS()', fnStart);
  if (nextFn < 0) fail('Cannot locate end of makeHeader function');
  const segment = text.slice(fnStart,nextFn);
  const begin = segment.includes('  const wrap=') ? segment.indexOf('  const wrap=') : segment.indexOf('  const built =');
  const final = segment.indexOf('  h = h.replace(menu[0],built);');
  if (begin < 0 || final < 0 || final <= begin || segment.indexOf('  h = h.replace(menu[0],built);', final + 1) !== -1)
    fail('Unexpected makeHeader mobile panel generator');
  if (!segment.includes("const names = ['Learn','Projects','Hackathons','FAQ','About','Log in'];"))
    fail('Unexpected source mobile-link inventory');
  const rewrittenSegment = segment.slice(0,begin) + sourceMenu + segment.slice(final);
  text = text.slice(0,fnStart) + rewrittenSegment + text.slice(nextFn);

  const cssStart = expectOnce(text,'function headerCSS() { return `','headerCSS function');
  const cssEnd = text.indexOf('`; }',cssStart);
  if (cssEnd < 0 || text.slice(cssStart,cssEnd).indexOf('.kc-public-shell .kc-mmenu-main') < 0)
    fail('Cannot locate shared mobile menu CSS in extractor');
  return text.slice(0,cssEnd) + styles + text.slice(cssEnd);
}

function updateHTML(html) {
  if (html.includes('kc-mmenu-icon') && !html.includes('kc-mmenu-arrow')) return html;
  const menu = findMenuBlock(html);
  const links = linksFrom(menu.text);
  return html.slice(0,menu.start) + makePanel(links) + html.slice(menu.end);
}
function updateCSS(css) {
  if (css.includes(MARK)) return css;
  if (!css.includes('.kc-public-shell .kc-mmenu-main')) fail('Existing header CSS is missing menu styles');
  return css.trimEnd() + '\n' + styles;
}

// All reads and validations finish before the first write.
for (const file of Object.values(FILES)) if (!fs.existsSync(file)) fail(`Missing ${file}`);
const original = Object.fromEntries(Object.entries(FILES).map(([k,p]) => [k,fs.readFileSync(p,'utf8')]));
const next = {
  extractor: updateExtractor(original.extractor),
  html: updateHTML(original.html),
  css: updateCSS(original.css),
};
if (!next.html.includes('kc-mmenu-icon') || next.html.includes('kc-mmenu-arrow') || next.html.includes('kc-mmenu-intro'))
  fail('Mobile menu output failed design validation');
if (!next.extractor.includes('kcDecorateMobile') || !next.extractor.includes(MARK))
  fail('Extractor persistence failed validation');
const changed = Object.keys(FILES).filter(k => next[k] !== original[k]);
if (!changed.length) {
  console.log('Premium mobile menu already applied; no changes.');
  process.exit(0);
}
for (const key of changed) {
  const dest = FILES[key], backup = dest + '.before-premium-menu.bak';
  if (!fs.existsSync(backup)) fs.copyFileSync(dest,backup);
}
for (const key of changed) {
  const dest = FILES[key], temp = dest + '.menu-tmp';
  fs.writeFileSync(temp,next[key]);
  fs.renameSync(temp,dest);
  console.log('Updated: ' + path.relative(SRC,dest));
}
console.log('Only shared mobile-menu markup and CSS changed; its design is persisted in extractor.');
console.log('Run: node src/script-runner.cjs build');
