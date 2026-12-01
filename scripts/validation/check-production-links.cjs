"use strict";

const { readLegalCss } = require("./legal-styles.cjs");
const fs = require("node:fs"),
    path = require("node:path");
const { reserved, anchors } = require("./legal-routes.cjs");
const root = path.resolve(__dirname, "../../_src");
const strict = process.argv.includes("--strict");
let errors = 0,
    warnings = 0;
const files = [
    "index.html",
    "learn/index.html",
    "projects/index.html",
    "hackathons/index.html",
    "public-profile/index.html",
    "terms/index.html",
    "privacy/index.html",
    "cookies/index.html",
    "refunds/index.html",
    "about/index.html",
    "contact/index.html",
    "faq/index.html",
    "pricing/index.html",
    "notifications/index.html",
    "maintenance/index.html",
    "404.html"
];
const warn = (f, m) => {
    warnings++;
    console.log("WARN", f, m);
};
const fail = (f, m) => {
    errors++;
    console.log("FAIL", f, m);
};
for (const f of files) {
    const target = path.join(root, f);
    if (!fs.existsSync(target)) {
        fail(f, "missing generated page");
        continue;
    }
    const html = fs.readFileSync(target, "utf8");
    const ids = new Set(
        [
            ...html
                .replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
                .matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)
        ].map((m) => m[1])
    );
    const route = f === "index.html" ? "/" : "/" + f.replace(/index\.html$/, "");
    const legal = /^(terms|privacy|cookies|refunds)\//.test(f);
    anchors(html, (a, open, h, url, label, offset) => {
        const location = `${label || "(unlabelled)"} @${html.slice(0, offset).split("\n").length}`;
        if (
            url === null ||
            !url.trim() ||
            url === "#" ||
            url.startsWith("/#") ||
            /^javascript:/i.test(url) ||
            /\.dc\.html(?:[?#]|$)/i.test(url)
        ) {
            fail(f, `${location}: invalid href ${JSON.stringify(url)}`);
            return a;
        }
        if (/\{\{|\$\{/.test(url)) {
            warn(f, `${location}: dynamic href requires browser verification: ${url}`);
            return a;
        }
        if (url.startsWith("#")) {
            if (!ids.has(url.slice(1)))
                (legal ? fail : warn)(f, `${location}: fragment target not in static HTML: ${url}`);
            return a;
        }
        if (/^(mailto:|tel:)/i.test(url)) return a;
        let u;
        try {
            u = new URL(url, "https://katcode.co.za" + route);
        } catch {
            fail(f, `${location}: malformed URL ${url}`);
            return a;
        }
        if (!["https:", "http:"].includes(u.protocol)) {
            fail(f, `${location}: unsupported scheme ${url}`);
            return a;
        }
        if (u.hostname !== "katcode.co.za" && u.hostname !== "www.katcode.co.za") return a; // External availability not tested.
        if (!url.startsWith("/") && !/^https?:/i.test(url)) {
            fail(f, `${location}: use a root-relative internal route: ${url}`);
            return a;
        }
        const p = u.pathname;
        // KATCODE_CANONICAL_LINK_CHECK
        if (p !== "/" && p.endsWith("/")) {
            fail(f, `${location}: non-canonical trailing slash ${url}`);
            return a;
        }
        let decoded;
        try {
            decoded = decodeURIComponent(p);
        } catch {
            fail(f, `${location}: invalid URL encoding ${url}`);
            return a;
        }
        const disk = path.resolve(root, "." + decoded);
        if (disk !== root && !disk.startsWith(root + path.sep)) {
            fail(f, `${location}: target outside build ${url}`);
            return a;
        }
        const exists =
            (fs.existsSync(disk) && fs.statSync(disk).isFile()) ||
            fs.existsSync(path.join(disk, "index.html"));
        if (!exists) {
            if (reserved.has(p)) warn(f, `${location}: reserved route not implemented ${p}`);
            else fail(f, `${location}: missing target ${p}`);
        } else if (u.hash) {
            const file = fs.statSync(disk).isDirectory() ? path.join(disk, "index.html") : disk;
            const dest = fs.readFileSync(file, "utf8");
            if (
                !dest.includes(`id="${u.hash.slice(1)}"`) &&
                !dest.includes(`id='${u.hash.slice(1)}'`)
            )
                warn(f, `${location}: check fragment ${url}`);
        }
        return a;
    });
    if (legal) {
        if (
            !html.includes("July 2026") ||
            !html.includes("29 November 2026") ||
            html.includes("Draft for review")
        )
            fail(f, "incorrect legal metadata");
        if (!/\bcolor-scheme:\s*light\b/.test(readLegalCss(html)))
            fail(f, "missing legal light isolation");
    }
}
console.log(
    `${errors} error(s), ${warnings} warning(s). Static HTML only; external reachability and runtime links require additional tests.`
);
if (errors || (strict && warnings)) process.exitCode = 1;
