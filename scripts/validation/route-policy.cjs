"use strict";
// Browser-facing paths only. Keep API routes and same-document fragments separate.
const courseRoutes = Object.freeze({
    jf: "/learn/java/foundations",
    jfu: "/learn/java/fundamentals",
    py: "/learn/python/basics",
    git: "/learn/git/basics",
    sql: "/learn/sql/basics"
});
const planned = new Set([
    "/about",
    "/faq",
    "/pricing",
    "/contact",
    "/sign-in",
    "/sign-up",
    "/community/github",
    "/community/linkedin",
    "/community/instagram",
    "/notifications",
    "/profile/edit",
    "/projects/shop-till",
    "/projects/marks-report",
    "/projects/tuck-shop-stock",
    ...Object.values(courseRoutes)
]);
function canonical(url) {
    if (typeof url !== "string" || /\{\{|\$\{/.test(url)) return url;
    // Do not touch external links, protocol-relative URLs, assets or fragment-only links.
    const m = url.match(
        /^((?:https:\/\/(?:www\.)?katcode\.co\.za)?)(\/(?!\/)[^?#]*)([?#][\s\S]*)?$/i
    );
    if (!m || m[2] === "/" || /\.[^/]+\/?$/.test(m[2])) return url;
    return m[1] + (m[2].replace(/\/+$/, "") || "/") + (m[3] || "");
}
function rewriteHref(anchor, opening, attr, value) {
    if (!attr) throw new Error("Expected href attribute");
    return (
        opening.slice(0, attr.index) +
        'href="' +
        value +
        '"' +
        opening.slice(attr.index + attr[0].length) +
        anchor.slice(opening.length)
    );
}
function canonicalAnchor(url, label) {
    const value = canonical(url);
    if (
        value === "/sign-in" &&
        ["start module 1 free", "start free, add it later", "start learning free"].includes(label)
    )
        return "/sign-up";
    return value;
}
module.exports = { courseRoutes, planned, canonical, canonicalAnchor, rewriteHref };
