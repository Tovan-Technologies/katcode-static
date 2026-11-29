"use strict";
const fs = require("node:fs");
const path = require("node:path");
const read = (rel) => fs.readFileSync(path.join(__dirname, rel), "utf8");
const fragments = "_includes/fragments/";
const fragment = (rel) => read(fragments + rel);
function once(text, slot, value) {
  if (text.split(slot).length !== 2) throw new Error(`Expected one ${slot}`);
  return text.replace(slot, () => value);
}
function escape(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function renderFooter() {
  let footer = fragment("html/public-footer.html");
  // Same route rewrites as the existing public constructor. No source edits.
  for (const [from, to] of [
    ["HeroLogic", "/"],
    ["LearnPublic", "/learn/"],
    ["Catalog", "/projects/"],
    ["HackathonsPublic", "/hackathons/"],
  ])
    footer = footer.replaceAll(`./${from}.dc.html`, to);
  // The shared footer contains DCLogic conditionals. Render only the initial
  // newsletter state and disable submission until a real endpoint is connected.
  let count = 0;
  footer = footer.replace(
    /<sc-if\b([^>]*)>([\s\S]*?)<\/sc-if\s*>/gi,
    (_, attrs, body) => {
      if (/\{\{\s*newsOpen\s*\}\}/.test(attrs)) {
        count++;
        return (
          body
            .replace(/(<input\b)/i, "$1 disabled")
            .replace(
              /\s+sc-camel-on-click="\{\{\s*newsGo\s*\}\}"/,
              " disabled",
            ) +
          '<p class="kc-news-unavailable">Email subscriptions are not available yet.</p>'
        );
      }
      if (/\{\{\s*news(?:Done|Err)\s*\}\}/.test(attrs)) return "";
      throw new Error("Unexpected footer conditional; review before rendering");
    },
  );
  if (count !== 1 || /<\/?sc-|\{\{/.test(footer))
    throw new Error("Footer runtime adaptation failed");
  return footer.replaceAll("sc-camel-view-box", "viewBox");
}
module.exports = function constructLegal(page) {
  if (!["terms", "privacy", "cookies", "refunds"].includes(page))
    throw new Error(`Unknown legal page: ${page}`);
  const shell = JSON.parse(read(`${page}.shell.json`));
  const markup = read(`${page}.markup.html`);
  const toc = markup.match(/<ol\b[\s\S]*?<\/ol>/i)?.[0];
  const article = markup.match(/<article\b[\s\S]*?<\/article>/i)?.[0];
  if (!toc || !article) throw new Error("Missing legal document or TOC");
  let layout = fragment("html/legal-layout.html");
  for (const [key, value] of Object.entries({
    TITLE: shell.title,
    DESCRIPTION: shell.description,
    EFFECTIVE: shell.effective,
    UPDATED: shell.updated,
    STATUS: shell.status,
  }))
    layout = once(layout, `<!--LEGAL_${key}-->`, escape(value));
  layout = once(layout, "<!--LEGAL_TOC-->", toc);
  layout = once(layout, "<!--LEGAL_ARTICLE-->", article);
  // Shared head transform is already registered in eleventy.config.js.
  // It inserts the shared favicon and the registered title after rendering.
  const styles = [
    "fonts.css",
    "public-theme.css",
    "legal.css",
    "public-header.css",
  ]
    .map((x) => fragment("css/" + x))
    .join("\n");
  const theme = fragment("js/public-theme.js");
  const headerJS = fragment("js/public-header.js");
  const header = fragment("html/public-header.html");
  const logic = fragment("js/legal.js");
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escape(shell.title)} | KATCODE</title>\n<script>${theme}</script>\n<style>${styles}</style>\n<script>${headerJS}</script>\n</head>\n<body>\n${header}\n${layout}\n${renderFooter()}\n<script>${logic}</script>\n</body>\n</html>\n`;
};
