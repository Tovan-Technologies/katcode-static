"use strict";

const { informationStyles, renderStyles } = require("./public-styles.cjs");
const { sharedScript } = require("./shared-browser.cjs");
const fs = require("node:fs"),
    path = require("node:path");
const read = (rel) => fs.readFileSync(path.join(__dirname, "..", rel), "utf8");
const fragment = (rel) => read("_includes/fragments/" + rel);
const allowed = new Set(["about", "contact", "faq"]);
function footerFor() {
    return fragment("html/public-footer.html");
}
function headerFor(page) {
    return fragment("html/public-header.html").replace(/<a\b[^>]*>/gi, (tag) => {
        const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
        if (href !== `/${page}` && href !== `/${page}/`) return tag;
        return tag.includes("aria-current=") ? tag : tag.replace(/>$/, ' aria-current="page">');
    });
}
module.exports = function constructInformation(page) {
    if (!allowed.has(page)) throw new Error("Unknown information page " + page);
    const { title } = JSON.parse(read(`pages/${page}/shell.json`));
    const markup = read(`pages/${page}/markup.html`);

    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<script>${sharedScript("public-theme")}</script>\n${renderStyles(informationStyles(page), page)}\n<script>${sharedScript("public-header")}</script>\n</head>\n<body>\n<a class="skip" href="#main">Skip to content</a>\n${headerFor(page)}\n${markup}\n${footerFor()}\n<script type="module" src="/assets/build/js/pages/${page}.js"></script>\n</body>\n</html>\n`;
};
