"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const html = fs.readFileSync(path.resolve(__dirname,"../_src/privacy/index.html"),"utf8");
for (const [label, rx] of Object.entries({
  header: /<div\b[^>]*\bdata-kc-public-shell(?=[\s=>])[^>]*>/g,
  footer: /<footer\b/g,
  main: /<main\b[^>]*class="kc-legal"[^>]*>/g,
  title: /<title\b/g, favicon: /<link\b[^>]*rel="icon"/g,
  reading: /<div\b[^>]*class="reading-surface"/g
})) assert.equal((html.match(rx)||[]).length,1,`${label}: expected one`);
assert.match(html,/<title>Privacy Policy \| KATCODE<\/title>/);
assert.match(html,/<h1>Privacy Policy<\/h1>/);
assert.match(html,/\.kc-legal\s+\.reading-surface\s*\{/);
assert.match(html,/color-scheme:\s*light/);
assert.match(html,/Draft for review/);
assert.doesNotMatch(html,/<!--LEGAL_|<x-dc\b|<sc-if\b|<[^>]+class="kc-loader\b/);
const toc = html.match(/<ol\b[^>]*id="toc-list"[\s\S]*?<\/ol>/)?.[0];
const article = html.match(/<article\b[\s\S]*?<\/article>/)?.[0];
assert.ok(toc && article);
const links = [...toc.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
const ids = [...article.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,14); assert.equal(new Set(ids).size,14); assert.deepEqual(links,ids);
console.log("PASS: Privacy Policy, 14 matching TOC links, shared components and theme isolation rule");
console.log("Manual browser checks: OS theme, mobile header and sticky TOC.");
