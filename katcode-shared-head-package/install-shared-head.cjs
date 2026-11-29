"use strict";
/**
 * KATCODE public <head> — guarded, source-preserving installer.
 * Location: katcode-ui/src/install-shared-head.cjs
 * Usage: node src/install-shared-head.cjs --check | --apply
 *
 * Touches only:
 * - eleventy.config.js (small, marked Eleventy transform and asset passthrough if needed)
 * - src/public-head-transform.cjs (new)
 * - src/_includes/fragments/html/public-head.html (new)
 * - src/assets/katcode/favicon.svg (new, derived from original shared logo mark)
 *
 * Does not alter extract-public.cjs, construct-public.cjs, shell JSON,
 * header, footer, theme, markup, CSS, JS, or the original KATCODE.html.
 */
const fs = require("node:fs");
const path = require("node:path");
const SRC = path.basename(__dirname) === "src" ? __dirname : path.resolve(__dirname, "../src");
const ROOT = path.resolve(SRC, "..");
const action = process.argv.includes("--apply") ? "apply" : process.argv.includes("--check") ? "check" : null;
if (!action || (process.argv.includes("--apply") && process.argv.includes("--check"))) {
  console.error("Usage: node src/install-shared-head.cjs --check | --apply");
  process.exit(2);
}
const paths = {
  config: path.join(ROOT, "eleventy.config.js"),
  header: path.join(SRC, "_includes/fragments/html/public-header.html"),
  head: path.join(SRC, "_includes/fragments/html/public-head.html"),
  transform: path.join(SRC, "public-head-transform.cjs"),
  icon: path.join(SRC, "assets/katcode/favicon.svg"),
};
const MARK = "KATCODE_PUBLIC_HEAD_V1";
const read = name => fs.readFileSync(paths[name], "utf8");
function requireFile(name) {
  if (!fs.existsSync(paths[name])) throw new Error(`Required file missing: ${path.relative(ROOT, paths[name])}`);
}
function countMatches(text, regex) { return [...text.matchAll(new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : regex.flags + "g"))].length; }
function createFaviconFromApprovedLogo(header) {
  const a = header.match(/<a\b[^>]*class\s*=\s*["'][^"']*\bkc-logo\b[^"']*["'][^>]*>[\s\S]*?<\/a\s*>/i);
  if (!a) throw new Error("Can't find the existing shared .kc-logo anchor; refusing to invent a favicon.");
  const svg = a[0].match(/<svg\b[\s\S]*?<\/svg\s*>/i);
  if (!svg) throw new Error("Shared KATCODE logo has no SVG. Keep using your existing approved logo.");
  const box = svg[0].match(/\b(?:viewBox|sc-camel-view-box)\s*=\s*["']([^"']+)["']/i);
  if (!box) throw new Error("The shared logo SVG has no viewBox. Aborting safely.");
  const coords = box[1].trim().split(/[ ,]+/).map(Number);
  if (coords.length !== 4 || coords.some(n => !Number.isFinite(n)) || coords[2] <= coords[3])
    throw new Error("Unexpected logo viewBox: " + box[1]);
  const pathTags = [...svg[0].matchAll(/<path\b[^>]*>/gi)];
  const mark = pathTags[0]?.[0].match(/\bd\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!mark || mark.length < 80) throw new Error("Can't extract approved mark from first logo path.");
  const [x, y, , h] = coords;
  const escapeAttr = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  // Keep the actual first vector path from KATCODE's existing logo.
  // The square viewBox isolates its symbol and excludes the letter paths.
  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${h} ${h}">\n` +
    `  <rect x="${x}" y="${y}" width="${h}" height="${h}" rx="6" fill="#0E0D20"/>\n` +
    `  <path d="${escapeAttr(mark)}" fill="#ECECF6"/>\n` +
    `</svg>\n`;
}
const HEAD = `<!-- ${MARK}: shared public head wrapper. Do not rearrange designer resources. -->\n` +
  `<head>\n` +
  `<!--KATCODE_PAGE_ORIGINAL_HEAD_CONTENT-->\n` +
  `<link rel="icon" type="image/svg+xml" href="/assets/katcode/favicon.svg">\n` +
  `</head>\n`;
const TRANSFORM = `"use strict";
/* ${MARK}: shared <head> for constructed marketing pages and draft routes. */
const fs = require("node:fs");
const path = require("node:path");
const HEAD_FILE = path.join(__dirname, "_includes/fragments/html/public-head.html");
const FAVICON = "/assets/katcode/favicon.svg";
const TITLES = Object.freeze({
  landing: "KATCODE — Logic Precedes Code",
  learn: "Courses — KATCODE",
  projects: "Projects — KATCODE",
  hackathons: "Hackathons — KATCODE",
  about: "About — KATCODE",
  pricing: "Pricing — KATCODE",
  contact: "Contact — KATCODE",
  privacy: "Privacy Policy — KATCODE",
  terms: "Terms of Use — KATCODE",
  policies: "Platform Policies — KATCODE",
  cookies: "Cookie Policy — KATCODE",
  accessibility: "Accessibility — KATCODE"
  // public-profile intentionally retains the learner's own existing title.
});
const ROUTES = new Set([...Object.keys(TITLES), "public-profile"]);
function pageFromOutput(outputPath) {
  if (!outputPath || !/\\.html$/i.test(outputPath)) return null;
  const segments = outputPath.replace(/\\\\/g, "/").split("/").filter(Boolean);
  if (segments[segments.length-1] !== "index.html") return null;
  const parent = segments[segments.length-2];
  if (ROUTES.has(parent)) return parent;
  // Both the original \'_src\' and later \'_site\' output directories are supported.
  if (["_src", "_site"].includes(parent)) return "landing";
  return null;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function applyPublicHead(html, outputPath) {
  const page = pageFromOutput(outputPath);
  if (!page) return html;
  if (typeof html !== "string") throw new Error("Public head: rendered HTML must be a string");
  const heads = [...html.matchAll(/<head\\b[^>]*>[\\s\\S]*?<\\/head\\s*>/gi)];
  if (heads.length !== 1) throw new Error(Public head:  + page +  expected one original <head>, got  + heads.length);
  const original = heads[0][0];
  const open = original.match(/^<head\\b([^>]*)>/i);
  if (open[1].trim()) throw new Error("Public head: preserve unexpected head attributes manually: " + page);
  let inner = original.slice(open[0].length).replace(/<\\/head\\s*>$/i, "");
  const titles = [...inner.matchAll(/<title\\b[^>]*>[\\s\\S]*?<\\/title\\s*>/gi)];
  if (titles.length !== 1) throw new Error("Public head: " + page + " expected exactly one source <title>");
  if (TITLES[page]) {
    const title = titles[0];
    const opening = title[0].match(/^<title\\b[^>]*>/i)[0];
    const replacement = opening + escapeHtml(TITLES[page]) + "</title>";
    inner = inner.slice(0, title.index) + replacement + inner.slice(title.index + title[0].length);
  }
  // The original KATCODE shell has no favicon. An identical icon may already be
  // in a future page: dedupe it; refuse to replace any different, custom icon.
  const links = [...inner.matchAll(/<link\\b[^>]*>/gi)];
  for (const link of links.reverse()) {
    const rel = link[0].match(/\\brel\\s*=\\s*["']([^"']+)["']/i)?.[1] || "";
    if (!/^(?:shortcut\\s+)?icon$/i.test(rel)) continue;
    const href = link[0].match(/\\bhref\\s*=\\s*["']([^"']+)["']/i)?.[1];
    if (href !== FAVICON) throw new Error("Public head: " + page + " already has another favicon: " + (href || "(no URL)"));
    inner = inner.slice(0, link.index) + inner.slice(link.index + link[0].length);
  }
  const template = fs.readFileSync(HEAD_FILE, "utf8");
  const slot = "<!--KATCODE_PAGE_ORIGINAL_HEAD_CONTENT-->";
  if (template.split(slot).length !== 2 || (template.match(/<head\\b/gi) || []).length !== 1 ||
      (template.match(/<\\/head>/gi) || []).length !== 1)
    throw new Error("Public head: shared template is malformed; expected one <head> and one slot");
  const result = template.replace(slot, inner.trim());
  if ((result.match(/<title\\b/gi) || []).length !== 1 ||
      (result.match(/rel="icon"/gi) || []).length !== 1)
    throw new Error("Public head: duplicate title or favicon detected in " + page);
  return html.slice(0, heads[0].index) + result + html.slice(heads[0].index + original.length);
}
module.exports = function (html, outputPath) { return applyPublicHead(html, outputPath); };
module.exports.applyPublicHead = applyPublicHead;
module.exports.pageFromOutput = pageFromOutput;
module.exports.titles = TITLES;
` .replace(/\u001f/g,'"');
function patchConfig(code) {
  if (code.includes(MARK)) {
    const matches = code.match(/KATCODE_PUBLIC_HEAD_V1/g) || [];
    if (matches.length !== 1 || !code.includes('"katcode-public-head"') || !code.includes('"./src/public-head-transform.cjs"'))
      throw new Error("Existing shared-head installation does not match expected signature; inspect eleventy.config.js manually.");
    return code;
  }
  if (/addTransform\s*\(\s*["']katcode-public-head["']/.test(code))
    throw new Error("Another katcode-public-head transform already exists. Nothing changed.");
  const exportMatch = code.match(/module\.exports\s*=\s*(?:function\s*\(\s*([\w$]+)\s*\)|\(\s*([\w$]+)\s*\)\s*=>)\s*\{/);
  if (!exportMatch) throw new Error("Unrecognized Eleventy config export. No code changed; inspect manually.");
  const cfg = exportMatch[1] || exportMatch[2];
  const assetsAlreadyCopied = /\.addPassthroughCopy\s*\(\s*["'\x60]src\/assets(?:\/)?["'\x60]\s*\)/.test(code);
  const inject = `\n  // ${MARK}: common favicon and per-page browser titles; source head content stays intact.\n` +
    `  ${cfg}.addWatchTarget("src/_includes/fragments/html/public-head.html");\n` +
    `  ${cfg}.addTransform("katcode-public-head", require("./src/public-head-transform.cjs"));\n` +
    (assetsAlreadyCopied ? `` : `  ${cfg}.addPassthroughCopy({ "src/assets/katcode/favicon.svg": "assets/katcode/favicon.svg" });\n`);
  return code.slice(0, exportMatch.index + exportMatch[0].length) + inject + code.slice(exportMatch.index + exportMatch[0].length);
}
try {
  requireFile("config"); requireFile("header");
  const configBefore = read("config");
  const configAfter = patchConfig(configBefore);
  const generated = { head: HEAD, transform: TRANSFORM, icon: createFaviconFromApprovedLogo(read("header")) };
  const plans = [];
  for (const name of ["head", "transform", "icon"]) {
    if (fs.existsSync(paths[name])) {
      const current = read(name);
      if (name === "icon") {
        // An intentionally provided SVG favicon is authoritative: preserve it.
        if (!/<svg\b[\s\S]*<\/svg>/i.test(current))
          throw new Error("Existing favicon.svg isn't an SVG; review manually.");
        console.log(`KEEP existing favicon: ${path.relative(ROOT, paths[name])}`);
      } else if (current !== generated[name]) {
        throw new Error(`Refusing to overwrite different ${path.relative(ROOT, paths[name])}; no changes made.`);
      }
    } else plans.push({name, content:generated[name]});
  }
  if (configBefore !== configAfter) plans.push({name:"config", content:configAfter});
  if (action === "check") {
    if (!plans.length) console.log("PASS: shared public head is already installed.");
    else plans.forEach(p=>console.log(`WOULD ${p.name === "config" ? "PATCH" : "CREATE"}: ${path.relative(ROOT, paths[p.name])}`));
    console.log("PASS: dry run complete. No files changed.");
    process.exit(0);
  }
  if (configBefore !== configAfter) {
    const bak = paths.config + ".before-public-head-v1.bak";
    if (!fs.existsSync(bak)) fs.copyFileSync(paths.config, bak);
  }
  for (const p of plans) {
    fs.mkdirSync(path.dirname(paths[p.name]), {recursive:true});
    // Existing custom assets / templates must never be overwritten.
    if (p.name !== "config") fs.writeFileSync(paths[p.name], p.content, {encoding:"utf8",flag:"wx"});
  }
  if (configBefore !== configAfter) fs.writeFileSync(paths.config, configAfter, "utf8");
  console.log(plans.length ? "PASS: Installed KATCODE shared head." : "PASS: Shared head already installed; nothing changed.");
  console.log("Check generated /_src or /_site HTML: one <title>, one favicon link, same runtime/styles order.");
  console.log("Build: node src/script-runner.cjs build");
} catch(err) {
  console.error("STOP: " + err.message);
  process.exitCode = 1;
}
