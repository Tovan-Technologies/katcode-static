"use strict";

const { matchesBuildHtml } = require("./build-html.cjs");
const fs = require("node:fs"),
    path = require("node:path"),
    assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../../_src");
const construct = require("../../src/rendering/construct-final-page.cjs"),
    transform = require("../../src/rendering/public-head-transform.cjs");
for (const [page, title] of [
    ["pricing", "Pricing"],
    ["notifications", "Notifications"],
    ["404", "Page not found"],
    ["maintenance", "Maintenance"]
]) {
    const file = path.join(root, page === "404" ? "404.html" : page + "/index.html");
    assert.ok(fs.existsSync(file), "Missing " + file);
    const html = fs.readFileSync(file, "utf8");
    const constructed = transform.applyPublicHead(construct(page), page);
    const matches = matchesBuildHtml(html.trim(), constructed.trim(), file);
    assert.equal(matches, true, page + ": generated output differs from expected build output");
    assert.equal(html.match(/<title>(.*?)<\/title>/)?.[1], title + " | KATCODE", page + ": title");
    assert.equal((html.match(/<main\b/g) || []).length, 1, page + ": main");
    assert.equal((html.match(/<footer\b/g) || []).length, 1, page + ": footer");
    assert.ok(!/href\s*=\s*["'](?:#|\/#|)["']/i.test(html), page + ": placeholder link");
    if (page === "404" || page === "maintenance")
        assert.match(
            html,
            /<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex["']/i,
            page + ": noindex"
        );
    const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)[0];
    assert.ok(!/data:image\//.test(main), page + ": inline image");
    for (const m of main.matchAll(/<img\b[^>]*\bsrc=["'](\/assets\/[^"']+)["']/gi))
        assert.ok(fs.existsSync(path.join(root, m[1].slice(1))), page + ": missing " + m[1]);
    console.log("PASS:", page);
}
