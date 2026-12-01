"use strict";

const { legalStyles, renderStyles } = require("./public-styles.cjs");
const { sharedScript } = require("./shared-browser.cjs");
const fs = require("node:fs");
const path = require("node:path");
const read = (rel) => fs.readFileSync(path.join(__dirname, "..", rel), "utf8");
const fragments = "_includes/fragments/";
const fragment = (rel) => read(fragments + rel);
function once(text, slot, value) {
    if (text.split(slot).length !== 2) throw new Error(`Expected one ${slot}`);
    return text.replace(slot, () => value);
}
function escape(value) {
    return String(value).replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
}
function renderFooter() {
    return fragment("html/public-footer.html");
}
module.exports = function constructLegal(page) {
    if (!["terms", "privacy", "cookies", "refunds"].includes(page))
        throw new Error(`Unknown legal page: ${page}`);
    const shell = JSON.parse(read(`pages/${page}/shell.json`));
    const markup = read(`pages/${page}/markup.html`);
    const toc = markup.match(/<ol\b[\s\S]*?<\/ol>/i)?.[0];
    const article = markup.match(/<article\b[\s\S]*?<\/article>/i)?.[0];
    if (!toc || !article) throw new Error("Missing legal document or TOC");
    let layout = fragment("html/legal-layout.html");
    for (const [key, value] of Object.entries({
        TITLE: shell.title,
        DESCRIPTION: shell.description,
        EFFECTIVE: shell.effective,
        UPDATED: shell.updated,
        STATUS: shell.status
    }))
        layout = once(layout, `<!--LEGAL_${key}-->`, escape(value));
    layout = once(layout, "<!--LEGAL_TOC-->", toc);
    layout = once(layout, "<!--LEGAL_ARTICLE-->", article);
    // Shared head transform is already registered in eleventy.config.js.
    // It inserts the shared favicon and the registered title after rendering.

    const theme = sharedScript("public-theme");
    const headerJS = sharedScript("public-header");
    const header = fragment("html/public-header.html");
    const logic = sharedScript("legal");
    // KATCODE_PRODUCTION_METADATA
    layout = layout.replace(/<span\b[^>]*class=["']status["'][^>]*>[\s\S]*?<\/span>/i, "");
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escape(shell.title)} | KATCODE</title>\n<script>${theme}</script>\n${renderStyles(legalStyles())}\n<script>${headerJS}</script>\n</head>\n<body>\n${header}\n${layout}\n${renderFooter()}\n<script>${logic}</script>\n</body>\n</html>\n`;
};
