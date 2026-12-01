"use strict";

const { catalogueStyles, renderStyles } = require("./public-styles.cjs");
const { sharedScript } = require("./shared-browser.cjs");

const fs = require("node:fs");
const path = require("node:path");

function read(file) {
    return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

module.exports = function constructLearn() {
    const header = read("_includes/fragments/html/public-header.html").replace(
        /<a\b[^>]*>/g,
        (tag) =>
            tag.includes('href="/learn"') ? tag.replace(/\s*>$/, ' aria-current="page">') : tag
    );

    const theme = sharedScript("public-theme");
    const navigation = sharedScript("public-header");
    const config = JSON.parse(read("config/catalogue-endpoints.json"));
    const escape = (value) =>
        String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    const markup = read("pages/learn/markup.html")
        .replace('data-courses-url=""', () => `data-courses-url="${escape(config.courses)}"`)
        .replace('data-modules-url=""', () => `data-modules-url="${escape(config.modules)}"`);
    const footer = read("_includes/fragments/html/public-footer.html");
    if (!footer.includes("data-kc-native-footer")) {
        throw new Error("Apply the native shared footer migration first.");
    }
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Learn | KATCODE</title>
<script>${theme}</script>
${renderStyles(catalogueStyles("learn"))}
<script>${navigation}</script>
</head>
<body>
${header}
${markup}
<script>document.getElementById("kc-learn").dataset.theme = document.documentElement.dataset.theme;</script>
${footer}
<script type="module" src="/assets/build/js/pages/learn.js"></script>
</body>
</html>
`;
};
