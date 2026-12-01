"use strict";
/* KATCODE_PUBLIC_HEAD_V1: shared <head> for constructed marketing pages and draft routes. */
const fs = require("node:fs");
const path = require("node:path");
const HEAD_FILE = path.join(__dirname, "..", "_includes/fragments/html/public-head.html");
const FAVICON = "/assets/brand/favicon.svg";
const TITLES = Object.freeze({
    maintenance: "Maintenance | KATCODE",
    404: "Page not found | KATCODE",
    notifications: "Notifications | KATCODE",
    faq: "FAQ | KATCODE",
    landing: "KATCODE | Logic Precedes Code",
    learn: "Learn | KATCODE",
    projects: "Projects | KATCODE",
    hackathons: "Hackathons | KATCODE",
    about: "About | KATCODE",
    pricing: "Pricing | KATCODE",
    contact: "Contact | KATCODE",
    privacy: "Privacy Policy | KATCODE",
    terms: "Terms of Use | KATCODE",
    policies: "Platform Policies | KATCODE",
    cookies: "Cookie Policy | KATCODE",
    refunds: "Refund Policy | KATCODE",
    accessibility: "Accessibility | KATCODE"
    // public-profile intentionally retains the learner's own existing title.
});
function pageFromUrl(url) {
    if (typeof url !== "string" || !url.startsWith("/")) {
        throw new Error("Public head: expected a logical page URL");
    }

    const route = url
        .replace(/\/index\.html$/i, "/")
        .replace(/\.html$/i, "")
        .replace(/^\/+|\/+$/g, "");

    return route || "landing";
}

function escapeHtml(s) {
    return String(s).replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
}
function applyPublicHead(html, page) {
    if (typeof page !== "string" || !page) {
        throw new Error("Public head: missing page identity");
    }
    if (typeof html !== "string") throw new Error("Public head: rendered HTML must be a string");
    const heads = [...html.matchAll(/<head\b[^>]*>[\s\S]*?<\/head\s*>/gi)];
    if (heads.length !== 1)
        throw new Error(
            "Public head: " + page + " expected one original <head>, got " + heads.length
        );
    const original = heads[0][0];
    const open = original.match(/^<head\b([^>]*)>/i);
    if (open[1].trim())
        throw new Error("Public head: preserve unexpected head attributes manually: " + page);
    let inner = original.slice(open[0].length).replace(/<\/head\s*>$/i, "");
    const titles = [...inner.matchAll(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi)];
    if (titles.length !== 1)
        throw new Error("Public head: " + page + " expected exactly one source <title>");
    if (Object.hasOwn(TITLES, page)) {
        const title = titles[0];
        const opening = title[0].match(/^<title\b[^>]*>/i)[0];
        const replacement = opening + escapeHtml(TITLES[page]) + "</title>";
        inner =
            inner.slice(0, title.index) + replacement + inner.slice(title.index + title[0].length);
    }
    // The original KATCODE shell has no favicon. An identical icon may already be
    // in a future page: dedupe it; refuse to replace any different, custom icon.
    const links = [...inner.matchAll(/<link\b[^>]*>/gi)];
    for (const link of links.reverse()) {
        const rel = link[0].match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1] || "";
        if (!/^(?:shortcut\s+)?icon$/i.test(rel)) continue;
        const href = link[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
        if (href !== FAVICON)
            throw new Error(
                "Public head: " + page + " already has another favicon: " + (href || "(no URL)")
            );
        inner = inner.slice(0, link.index) + inner.slice(link.index + link[0].length);
    }
    const template = fs.readFileSync(HEAD_FILE, "utf8");
    const slot = "<!--KATCODE_PAGE_ORIGINAL_HEAD_CONTENT-->";
    if (
        template.split(slot).length !== 2 ||
        (template.match(/<head\b/gi) || []).length !== 1 ||
        (template.match(/<\/head>/gi) || []).length !== 1
    )
        throw new Error(
            "Public head: shared template is malformed; expected one <head> and one slot"
        );
    const result = template.replace(slot, inner.trim());
    if (
        (result.match(/<title\b/gi) || []).length !== 1 ||
        (result.match(/rel="icon"/gi) || []).length !== 1
    )
        throw new Error("Public head: duplicate title or favicon detected in " + page);
    return html.slice(0, heads[0].index) + result + html.slice(heads[0].index + original.length);
}
module.exports = function (html, pageUrl) {
    return applyPublicHead(html, pageFromUrl(pageUrl));
};
module.exports.applyPublicHead = applyPublicHead;
module.exports.pageFromUrl = pageFromUrl;
module.exports.titles = TITLES;
