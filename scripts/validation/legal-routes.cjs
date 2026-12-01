"use strict";
// Canonical browser-facing routes. These are not API endpoints.
const reserved = new Set([
    "/about/",
    "/faq/",
    "/pricing/",
    "/contact/",
    "/sign-in/",
    "/sign-up/",
    "/community/github/",
    "/community/linkedin/",
    "/community/instagram/"
]);
const labels = new Map(
    Object.entries({
        home: "/",
        "katcode home": "/",
        courses: "/learn/",
        learn: "/learn/",
        "browse courses": "/learn/",
        "view courses": "/learn/",
        "explore courses": "/learn/",
        projects: "/projects/",
        "browse projects": "/projects/",
        "view projects": "/projects/",
        hackathons: "/hackathons/",
        faq: "/faq/",
        faqs: "/faq/",
        about: "/about/",
        "about us": "/about/",
        pricing: "/pricing/",
        "view pricing": "/pricing/",
        contact: "/contact/",
        "contact us": "/contact/",
        "log in": "/sign-in/",
        login: "/sign-in/",
        "sign in": "/sign-in/",
        "sign up": "/sign-up/",
        register: "/sign-up/",
        "start free": "/sign-up/",
        "start for free": "/sign-up/",
        "free to start": "/sign-up/",
        "get started": "/sign-up/",
        "terms of service": "/terms/",
        "terms of use": "/terms/",
        "privacy policy": "/privacy/",
        "cookie policy": "/cookies/",
        "refund policy": "/refunds/",
        github: "/community/github/",
        linkedin: "/community/linkedin/",
        instagram: "/community/instagram/"
    })
);
const legacy = {
    HeroLogic: "/",
    LearnPublic: "/learn/",
    Catalog: "/projects/",
    HackathonsPublic: "/hackathons/",
    Auth: "/sign-in/"
};
// Quoted attributes may include >. Exclude script/style/comment text; preserve bytes outside hrefs.
const token =
    /<!--[\s\S]*?-->|<(script|style)\b(?:"[^"]*"|'[^']*'|[^'">])*?>[\s\S]*?<\/\1\s*>|<a(?=[\s>])(?:"[^"]*"|'[^']*'|[^'">])*?>[\s\S]*?<\/a\s*>/gi;
const hrefRx = /(?<=\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const openingRx = /^<a(?=[\s>])(?:"[^"]*"|'[^']*'|[^'">])*?>/i;
function anchors(html, fn) {
    return html.replace(token, (a, skip, offset) => {
        if (!/^<a(?=[\s>])/i.test(a)) return a;
        const open = a.match(openingRx)[0];
        const h = open.match(hrefRx);
        const body = a.slice(open.length).replace(/<\/a\s*>$/i, "");
        const label = (
            body
                .replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, "")
                .replace(/<[^>]+>/g, " ")
                .replace(/&nbsp;/g, " ")
                .trim()
                .replace(/\s+/g, " ") ||
            open.match(/aria-label\s*=\s*["']([^"']+)["']/i)?.[1] ||
            ""
        ).toLowerCase();
        return fn(a, open, h, h ? (h[1] ?? h[2] ?? h[3]) : null, label, offset);
    });
}
function normalize(html) {
    return anchors(html, (a, open, h, url, label) => {
        const named = labels.get(label);
        let next;
        if (url !== null) {
            const u = url.trim();
            const m = u.match(/^(?:\.\/|\/)?([A-Za-z]+)\.dc\.html$/);
            if (m && legacy[m[1]])
                next =
                    m[1] === "Auth" || m[1] === "HeroLogic" ? named || legacy[m[1]] : legacy[m[1]];
            if (
                (!u ||
                    u === "#" ||
                    u === "/#" ||
                    u === "/#kc-faq" ||
                    u === "#kc-faq" ||
                    /^javascript:\s*(?:void\(0\)|;?)$/i.test(u)) &&
                named
            )
                next = named;
            if (u === "/" && ["about", "about us", "faq", "faqs"].includes(label)) next = named;
            const policy = u.match(
                /^(?:https:\/\/katcode\.co\.za)?\/legal\/(terms|privacy|cookies|refunds)\/?$/i
            );
            if (policy) next = `/${policy[1].toLowerCase()}/`;
            if (
                /^\/(?:learn|projects|hackathons|about|faq|pricing|contact|terms|privacy|cookies|refunds|sign-in|sign-up)$/.test(
                    u
                )
            )
                next = u + "/";
        } else if (named) next = named;
        if (!next || next === url) return a;
        const replacement = `href="${next}"`;
        const newOpen = h
            ? open.slice(0, h.index) + replacement + open.slice(h.index + h[0].length)
            : open.replace(/>$/, ` ${replacement}>`);
        return newOpen + a.slice(open.length);
    });
}
module.exports = { anchors, normalize, reserved };

// KATCODE_SLASHLESS_ROUTES_V1
{
    const policy = require("./route-policy.cjs");
    const previous = module.exports.normalize;
    module.exports.normalize = (html) =>
        module.exports.anchors(previous(html), (a, o, h, u, label) =>
            u !== null && policy.canonicalAnchor(u, label) !== u
                ? policy.rewriteHref(a, o, h, policy.canonicalAnchor(u, label))
                : a
        );
    module.exports.reserved = policy.planned;
}
