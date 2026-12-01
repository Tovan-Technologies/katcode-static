"use strict";

const { readLegalCss } = require("./legal-styles.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const html = fs.readFileSync(path.resolve(__dirname, "../../_src/privacy/index.html"), "utf8");
for (const [label, rx] of Object.entries({
    header: /<div\b[^>]*\bdata-kc-public-shell(?=[\s=>])[^>]*>/g,
    footer: /<footer\b/g,
    main: /<main\b[^>]*class="kc-legal"[^>]*>/g,
    title: /<title\b/g,
    favicon: /<link\b[^>]*rel="icon"/g,
    reading: /<div\b[^>]*class="reading-surface"/g
}))
    assert.equal((html.match(rx) || []).length, 1, `${label}: expected one`);
assert.match(html, /<title>Privacy Policy \| KATCODE<\/title>/);
assert.match(html, /<h1>Privacy Policy<\/h1>/);
assert.match(readLegalCss(html), /\.kc-legal\s+\.reading-surface\s*\{/);
assert.match(readLegalCss(html), /color-scheme:\s*light/);
assert.doesNotMatch(html, /Draft for review/);
assert.match(html, /July 2026/);
assert.doesNotMatch(html, /<!--LEGAL_|<x-dc\b|<sc-if\b|<[^>]+class="kc-loader\b/);
const toc = html.match(/<ol\b[^>]*id="toc-list"[\s\S]*?<\/ol>/)?.[0];
const article = html.match(/<article\b[\s\S]*?<\/article>/)?.[0];
assert.ok(toc && article);
const links = [...toc.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const ids = [...article.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
assert.ok(ids.length > 0, "Privacy Policy has no sections");
assert.equal(new Set(ids).size, ids.length, "Duplicate Privacy Policy section IDs");
assert.deepEqual(links, ids);
console.log("PASS: Privacy Policy, matching TOC links, shared components and theme isolation rule");
console.log("Manual browser checks: OS theme, mobile header and sticky TOC.");
