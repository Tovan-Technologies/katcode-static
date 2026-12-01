"use strict";
const { matchesBuildHtml } = require("./build-html.cjs");

const { readLegalCss } = require("./legal-styles.cjs");
const fs = require("node:fs"),
    path = require("node:path"),
    assert = require("node:assert/strict");
const construct = require("../../src/rendering/construct-legal.cjs");
const transform = require("../../src/rendering/public-head-transform.cjs");
const root = path.join(__dirname, "../..", "_src");
const legal = {
    terms: "Terms of Use",
    privacy: "Privacy Policy",
    cookies: "Cookie Policy",
    refunds: "Refund Policy"
};
function footer(html, page) {
    const f = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer\s*>/i)?.[0];
    assert.ok(f, `${page}: missing footer`);
    for (const [p, title] of Object.entries(legal))
        assert.match(
            f,
            new RegExp(`<a\\b[^>]*href=["']/${p}["'][^>]*>\\s*${title}\\s*</a\\s*>`),
            `${page}: missing ${p} footer link`
        );
}
for (const [page, title] of Object.entries(legal)) {
    const target = path.join(root, page, "index.html");
    const html = fs.readFileSync(target, "utf8");
    assert.ok(
        matchesBuildHtml(
            html.trim(),
            transform.applyPublicHead(construct(page), page).trim(),
            target
        ),
        `${page}: stale build`
    );
    assert.ok(html.includes(`<title>${title} | KATCODE</title>`), `${page}: browser title`);
    assert.equal((html.match(/<title\b/gi) || []).length, 1);
    assert.equal((html.match(/<link\b[^>]*rel="icon"/gi) || []).length, 1);
    assert.equal(
        (html.match(/<div\b[^>]*\bdata-kc-public-shell(?=[\s=>])[^>]*>/g) || []).length,
        1
    );
    assert.equal((html.match(/<footer\b/gi) || []).length, 1);
    assert.match(readLegalCss(html), /\.kc-legal\s+\.reading-surface\s*\{/);
    assert.match(readLegalCss(html), /color-scheme:\s*light/);
    assert.doesNotMatch(html, /<!--LEGAL_|<x-dc\b|<sc-if\b|<[^>]+class="kc-loader\b/);
    assert.doesNotMatch(html, /Draft for review/);
    assert.match(html, /July 2026/);
    assert.match(html, /29 November 2026/);
    const toc = html.match(/<ol\b[^>]*id="toc-list"[\s\S]*?<\/ol>/i)[0];
    const article = html.match(/<article\b[\s\S]*?<\/article>/i)[0];
    assert.deepEqual(
        [...toc.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
        [...article.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1])
    );
    assert.doesNotMatch(article, /katcode\.co\.za\/legal\//);
    if (page === "terms") {
        assert.match(article, /Academic integrity/);
        for (const p of ["privacy", "cookies", "refunds"])
            assert.ok(article.includes(`href="/${p}"`));
    }
    footer(html, page);
    console.log("PASS", page);
}
if (!process.argv.includes("--legal-only")) {
    for (const [page, title] of Object.entries({
        landing: "KATCODE | Logic Precedes Code",
        learn: "Learn | KATCODE",
        projects: "Projects | KATCODE",
        hackathons: "Hackathons | KATCODE"
    })) {
        const target = path.join(root, page === "landing" ? "" : page, "index.html");
        const html = fs.readFileSync(target, "utf8");
        assert.ok(html.includes(`<title>${title}</title>`), `${page}: browser title`);
        footer(html, page);
        console.log("PASS", page, "shared title and footer");
    }
}
console.log(
    "PASS: legal links, browser titles, production metadata, TOC and theme isolation rules. Browser and production checks remain required."
);
