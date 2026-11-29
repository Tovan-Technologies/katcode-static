"use strict";
// Eleventy calls this once per page via its .11ty.js renderer.
const fs = require("node:fs");
const path = require("node:path");
const SRC = __dirname;
const ALLOWED = new Set(["landing", "learn", "projects", "hackathons", "public-profile"]);
function read(rel) {
  const file = path.resolve(SRC, rel);
  if (file !== SRC && !file.startsWith(SRC + path.sep)) throw new Error(`Path outside src/: ${rel}`);
  return fs.readFileSync(file, "utf8");
}
function once(haystack, needle, value, label) {
  const a = haystack.indexOf(needle);
  if (a < 0 || haystack.indexOf(needle, a + needle.length) >= 0) {
    throw new Error(`${label}: expected exactly one ${needle}`);
  }
  return haystack.replace(needle, value);
}
function expand(text, kind, seen = new Set()) {
  const rx = kind === "CSS" ? /\/\*KATCODE_CSS:([^*]+)\*\//g : /\/\*KATCODE_JS:([^*]+)\*\//g;
  return text.replace(rx, (_, filename) => {
    if (seen.has(filename)) throw new Error(`Circular shared ${kind} fragment: ${filename}`);
    const updated = new Set(seen); updated.add(filename);
    return expand(read(filename), kind, updated);
  });
}
function headerFor(page) {
  let header = read("_includes/fragments/html/public-header.html");
  const current = {learn:"/learn/", projects:"/projects/", hackathons:"/hackathons/"}[page];
  if (current) {
    // Apply aria-current to the approved common header only, never page content.
    header = header.replace(/<a\b[^>]*>/g, tag =>
      tag.includes(`href="${current}"`) ? tag.replace(/\s*>$/, ' aria-current="page">') : tag);
  }
  return header;
}
module.exports = function constructPublic(page) {
  if (!ALLOWED.has(page)) throw new Error(`Page is not public: ${page}`);
  const shell = JSON.parse(read(`${page}.shell.json`));
  let markup = read(`${page}.markup.html`);
  const css = expand(read(`css/${page}.css`), "CSS");
  const fonts = read("_includes/fragments/css/fonts.css");
  const publicThemeCSS = read("_includes/fragments/css/public-theme.css");
  const publicThemeJS = read("_includes/fragments/js/public-theme.js");
  const headerCSS = read("_includes/fragments/css/public-header.css");
  const headerJS = read("_includes/fragments/js/public-header.js");
  const logic = expand(read(`js/${page}.logic.js`), "JS");
  const originalFooter = page === "public-profile"
    ? read("_includes/fragments/html/public-profile-footer.html")
    : read("_includes/fragments/html/public-footer.html");
  // Only the approved shared marketing footer uses Eleventy public routes.
  // Authentication is excluded, so its original destination is preserved.
  const footer = page === "public-profile" ? originalFooter : originalFooter
    .replace(/\.\/HeroLogic\.dc\.html/g, "/")
    .replace(/\.\/LearnPublic\.dc\.html/g, "/learn/")
    .replace(/\.\/Catalog\.dc\.html/g, "/projects/")
    .replace(/\.\/HackathonsPublic\.dc\.html/g, "/hackathons/");
  // Keep the one shared public header outside the React/DCLogic-managed <x-dc>.
  // Otherwise the runtime can replace its DOM nodes after this constructor's
  // menu script has attached listeners, leaving a visible but inert hamburger.
  // The spacer is part of headerFor(page), and must also stay outside <x-dc>.
  const header = headerFor(page);
  markup = once(markup,"<!--KATCODE_PUBLIC_HEADER-->","",`${page} header`);
  markup = once(markup,"<!--KATCODE_PUBLIC_FOOTER-->",footer,`${page} footer`);
  // CSS belongs in the document head, not inside <x-dc>/<helmet>. Keeping
  // it in the renderer's body causes a light-mode paint before dark CSS loads.
  // Preserve the <helmet> element itself for the designer runtime.
  markup = once(markup,"<!--KATCODE_STYLES-->","",`${page} styles`);
  if (/\bkc-loader\b(?=[^>]*>)/.test(markup)) throw new Error(`${page}: loader wrongly injected`);
  if (/<!--KATCODE_|\/\*KATCODE_(?:JS|CSS):/.test(markup+logic))
    throw new Error(`${page}: unresolved extraction fragment`);
  // First-paint consistency: bootstrap the device theme and load every
  // stylesheet BEFORE any bundled designer/runtime script can run.
  // Both the fixed header and <x-dc> page therefore paint in the same theme.
  const headStart = /<head(?:\s[^>]*)?>/i;
  if (!headStart.test(shell.head) || !/<\/head>/i.test(shell.head))
    throw new Error(`${page}: original head tags missing`);
  const earlyAssets = [
    `<script>${publicThemeJS}</script>`,
    `<style data-katcode-styles="${page}">${fonts}\n${publicThemeCSS}\n${css}\n${headerCSS}</style>`,
    `<script>${headerJS}</script>`
  ].join("\n");
  const themedHead = shell.head.replace(headStart, match => match + "\n" + earlyAssets + "\n");
  const document = `<!DOCTYPE html>\n<html lang="en">\n${themedHead}\n<body>\n${header}\n<x-dc>${markup}</x-dc>\n${shell.scriptOpen}${logic}</script>\n</body>\n</html>\n`;
  return document;
};
