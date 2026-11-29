'use strict';
/**
 * Run from: node katcode-shared-head-package/verify-shared-head.cjs
 * Checks only built HTML, never modifies source or generated files.
 */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const config = fs.readFileSync(path.join(ROOT, 'eleventy.config.js'), 'utf8');
const dir = /output\s*:\s*["']([^"']+)["']/.exec(config)?.[1] || '_src';
const OUT = path.join(ROOT, dir);
const titles = {
  '': 'KATCODE — Logic Precedes Code',
  learn: 'Courses — KATCODE',
  projects: 'Projects — KATCODE',
  hackathons: 'Hackathons — KATCODE',
  about: 'About — KATCODE',
  pricing: 'Pricing — KATCODE',
  contact: 'Contact — KATCODE',
  privacy: 'Privacy Policy — KATCODE',
  terms: 'Terms of Use — KATCODE',
  policies: 'Platform Policies — KATCODE',
  cookies: 'Cookie Policy — KATCODE',
  accessibility: 'Accessibility — KATCODE',
};
let tested = 0, errors = 0;
for (const [slug,title] of Object.entries(titles)) {
  const target = path.join(OUT, slug, 'index.html');
  if (!fs.existsSync(target)) { console.log('SKIP (not built): ' + (slug || '/')); continue; }
  const h = fs.readFileSync(target, 'utf8');
  const head = h.match(/<head\b[^>]*>[\s\S]*?<\/head\s*>/gi) || [];
  const tags = head[0]?.match(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi) || [];
  const favs = head[0]?.match(/<link\b[^>]*\brel\s*=\s*['"](?:shortcut\s+)?icon['"][^>]*>/gi) || [];
  const ok = head.length === 1 && tags.length === 1 && favs.length === 1 &&
    tags[0].includes(title) && favs[0].includes('/assets/katcode/favicon.svg');
  console.log((ok ? 'PASS: ' : 'FAIL: ') + (slug || '/') + ' | ' + (tags[0] || 'missing title'));
  tested++; if (!ok) errors++;
}
const icon=path.join(OUT,'assets/katcode/favicon.svg');
const iconOk=fs.existsSync(icon) && /<svg\b/.test(fs.readFileSync(icon,'utf8'));
console.log((iconOk ? 'PASS' : 'FAIL') + ': built favicon asset ' + path.relative(ROOT,icon));
if (!tested || !iconOk || errors) process.exitCode=1;
else console.log(`PASS: ${tested} page heads, one shared favicon; no files changed.`);
