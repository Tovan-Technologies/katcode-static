"use strict";

/**
 * KATCODE shared-header logo + desktop navigation correction (v2).
 * Execute from project root: node src/fix-katcode-header-logo-nav-v2.cjs
 *
 * Scope: only the shared header's logo SVG attribute, its desktop nav paint,
 * and the corresponding generator in extract-public.cjs. Never rewrites the
 * menu, event handlers, scroll logic, or page-specific assets.
 *
 * Validates in memory before writing. Creates per-file backups.
 * Repeatable; tolerates the prior correction and Prettier-formatted CSS.
 */
const fs = require("node:fs");
const path = require("node:path");
const SRC = __dirname;
const DEST = {
  html: path.join(SRC, "_includes/fragments/html/public-header.html"),
  css: path.join(SRC, "_includes/fragments/css/public-header.css"),
  extractor: path.join(SRC, "extract-public.cjs"),
};
const MARK = "KATCODE_HEADER_LOGO_NAV_V2";
const GENERATOR_MARK = "KATCODE_HEADER_LOGO_SOURCE_V2";
const NAV_CSS = `
/* ${MARK}: only desktop navigation links, not buttons or mobile menu. */
@media (min-width: 1001px) {
  .kc-public-shell .kc-nav a:hover,
  .kc-public-shell .kc-nav a[aria-current="page"] {
    text-decoration: none !important;
    border-bottom: 0 !important;
    box-shadow: none !important;
  }
  .kc-public-shell .kc-nav a[aria-current="page"] {
    color: var(--ink) !important;
    font-weight: 750;
  }
}
`;

function occurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}
function oneMatch(haystack, re, label) {
  const matches = [...haystack.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))];
  if (matches.length !== 1) throw new Error(`${label}: expected one occurrence, found ${matches.length}; no changes made.`);
  return matches[0];
}
function repairHeaderLogo(html) {
  const anchor = oneMatch(html, /<a\b[^>]*\bclass\s*=\s*["'][^"']*\bkc-logo\b[^"']*["'][^>]*>[\s\S]*?<\/a\s*>/gi, "Shared logo anchor");
  const region = anchor[0];
  const svg = oneMatch(region, /<svg\b[^>]*>/gi, "Shared logo SVG");
  const oldAttr = /\bsc-camel-view-box\s*=\s*(["'])([^"']+)\1/i;
  const newAttr = /\bviewBox\s*=\s*(["'])([^"']+)\1/i;
  const old = svg[0].match(oldAttr);
  const modern = svg[0].match(newAttr);
  let rewritten = svg[0];
  if (old && modern) {
    if (old[2] !== modern[2]) throw new Error("Conflicting SVG viewBox values; no changes made.");
    rewritten = svg[0].replace(oldAttr, "");
  } else if (old) {
    rewritten = svg[0].replace(oldAttr, (_matched, quote, value) => `viewBox=${quote}${value}${quote}`);
  } else if (!modern) {
    throw new Error("Shared logo has neither designer nor standard viewBox; no changes made.");
  }
  return html.slice(0, anchor.index + svg.index) + rewritten + html.slice(anchor.index + svg.index + svg[0].length);
}
function appendNavRule(text) {
  // Add a narrow final rule rather than assuming that older CSS is byte-for-byte identical.
  if (text.includes(MARK)) {
    if (occurrences(text, MARK) !== 1) throw new Error("Duplicate nav correction marker; no changes made.");
    return text;
  }
  return text.replace(/\s*$/, "\n") + NAV_CSS;
}
function patchExtractor(original) {
  let code = original;
  // Repair source-generation logic even if a prior version already installed the converter.
  if (!code.includes("KATCODE_SHARED_LOGO_VIEWBOX_V1") && !code.includes(GENERATOR_MARK)) {
    const match = oneMatch(code, /\blet\s+h\s*=\s*learnHeader\s*;/g, "makeHeader initialization");
    const generatorFix = `\n  // ${GENERATOR_MARK}: normalize the original designer logo when moving it outside DCLogic.\n` +
      `  h = h.replace(/(<a\\b[^>]*\\bclass=["']kc-logo["'][^>]*>[\\s\\S]*?<svg\\b[^>]*?)\\bsc-camel-view-box=(["'])([^"']+)\\2/i,\n` +
      `    (_all, prefix, quote, value) => prefix + 'viewBox=' + quote + value + quote);`;
    code = code.slice(0, match.index + match[0].length) + generatorFix + code.slice(match.index + match[0].length);
  }
  if (!code.includes(MARK)) {
    const start = code.indexOf("function headerCSS()");
    if (start < 0) throw new Error("Extractor missing headerCSS() generator; no changes made.");
    const beginTick = code.indexOf("`", start);
    const endTick = code.indexOf("`", beginTick + 1);
    if (beginTick < 0 || endTick < 0) throw new Error("Cannot find headerCSS() template boundaries; no changes made.");
    const prefix = code.slice(start, beginTick);
    if (!/\breturn\s*$/.test(prefix)) throw new Error("Unexpected headerCSS() format; no changes made.");
    const suffix = code.slice(endTick + 1, endTick + 50);
    if (!/^\s*;\s*}/.test(suffix)) throw new Error("Unexpected headerCSS() termination; no changes made.");
    code = code.slice(0, endTick) + NAV_CSS + code.slice(endTick);
  }
  if (occurrences(code, MARK) !== 1) throw new Error("Unexpected extractor correction markers; no changes made.");
  return code;
}
function assertReady(html, css, extractor) {
  if (!/<svg\b[^>]*\bviewBox\s*=/.test(html)) throw new Error("Logo validation failed; no changes made.");
  if (!html.includes("data-kc-menu") || !html.includes('id="kc-mobile-navigation"'))
    throw new Error("Hamburger/menu hooks are missing; no changes made.");
  if (!css.includes(MARK) || !extractor.includes(MARK))
    throw new Error("Generated and source nav corrections are inconsistent; no changes made.");
  if (!extractor.includes("KATCODE_SHARED_LOGO_VIEWBOX_V1") && !extractor.includes(GENERATOR_MARK))
    throw new Error("Source logo fix is missing; no changes made.");
}

const original = {};
for (const [key, filename] of Object.entries(DEST)) {
  if (!fs.existsSync(filename)) throw new Error(`Missing ${filename}; no changes made.`);
  original[key] = fs.readFileSync(filename, "utf8");
}
const revised = {
  html: repairHeaderLogo(original.html),
  css: appendNavRule(original.css),
  extractor: patchExtractor(original.extractor),
};
assertReady(revised.html, revised.css, revised.extractor);
const changed = Object.keys(DEST).filter(key => revised[key] !== original[key]);
if (!changed.length) {
  console.log("PASS: shared logo and desktop navigation already corrected. Nothing changed.");
  process.exit(0);
}
for (const key of changed) {
  const backup = `${DEST[key]}.before-logo-nav-v2.bak`;
  if (!fs.existsSync(backup)) fs.copyFileSync(DEST[key], backup);
}
for (const key of changed) {
  fs.writeFileSync(DEST[key], revised[key], "utf8");
  console.log("Updated:", path.relative(SRC, DEST[key]));
}
console.log("PASS: logo SVG viewBox and desktop navigation override; mobile menu and behavior untouched.");
console.log("Now run: node src/script-runner.cjs build");
