"use strict";

const { matchesBuildHtml } = require("./build-html.cjs");
const fs = require("node:fs"),
    path = require("node:path"),
    assert = require("node:assert/strict");
const construct = require("../../src/rendering/construct-legal.cjs");
const transform = require("../../src/rendering/public-head-transform.cjs");
for (const page of ["cookies", "refunds"]) {
    const target = path.join(__dirname, "../..", "_src", page, "index.html");
    const actual = fs.readFileSync(target, "utf8");
    const expected = transform.applyPublicHead(construct(page), page);
    assert.ok(
        matchesBuildHtml(actual.trim(), expected.trim(), target),
        `Stale or unexpected generated ${page} output`
    );
    for (const rx of [
        /<title\b/gi,
        /<footer\b/gi,
        /<article\b/gi,
        /data-kc-public-shell(?=[\s>])/g,
        /rel="icon"/gi
    ]) {
        // Header script contains selector text too; count HTML opening tag only separately.
        if (rx.source.startsWith("data-kc")) continue;
        assert.equal((actual.match(rx) || []).length, 1, `Duplicate or missing ${rx}`);
    }
    assert.equal((actual.match(/<div\b[^>]*\bdata-kc-public-shell(?=[\s>])/g) || []).length, 1);
    const toc = actual.match(/<ol\b[^>]*id="toc-list"[\s\S]*?<\/ol>/i)[0];
    const article = actual.match(/<article\b[\s\S]*?<\/article>/i)[0];
    assert.deepEqual(
        [...toc.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
        [...article.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1])
    );
    console.log("PASS", page);
}
