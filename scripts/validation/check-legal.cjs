"use strict";

const { readLegalCss } = require("./legal-styles.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const output = path.resolve(__dirname, "../../_src/terms/index.html");
const html = fs.readFileSync(output, "utf8");
for (const [label, re] of Object.entries({
    header: /data-kc-public-shell(?=[\s>])/g,
    footer: /<footer\b/g,
    main: /<main class="kc-legal">/g,
    title: /<title\b/g,
    favicon: /<link rel="icon"/g,
    reading: /class="reading-surface"/g
})) {
    // Header selector also appears in CSS/JS; only count actual opening tag.
    const rx = label === "header" ? /<div class="kc-public-shell" data-kc-public-shell>/g : re;
    assert.equal((html.match(rx) || []).length, 1, `${label}: expected exactly one`);
}
assert.match(html, /<title>Terms of Use \| KATCODE<\/title>/);
assert.doesNotMatch(html, /<!--LEGAL_|<x-dc\b|<sc-if\b|<[^>]+class="kc-loader\b/);
assert.match(html, /class="kc-news-unavailable"/);
assert.match(readLegalCss(html), /\.kc-legal\s+\.reading-surface\s*\{/);
assert.match(readLegalCss(html), /color-scheme:\s*light/);
console.log(
    "PASS: generated Terms page structure, shared head, theme isolation rule and safe newsletter state."
);
console.log(
    "Manual browser checks still required: OS theme switching, header/menu, responsive footer and TOC."
);
