"use strict";

const { catalogueStyles, renderStyles } = require("./public-styles.cjs");

const fs = require("node:fs");
const path = require("node:path");
const { sharedScript } = require("./shared-browser.cjs");

function read(file) {
    return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

module.exports = function constructLanding() {
    const config = JSON.parse(read("config/catalogue-endpoints.json"));
    const escape = (value) =>
        String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    let markup = read("pages/landing/markup.html");
    for (const key of ["courses", "modules", "hackathons"]) {
        const marker = `data-${key}-url=""`;
        if (markup.split(marker).length !== 2)
            throw new Error(`Missing or repeated ${key} endpoint slot`);
        markup = markup.replace(marker, () => `data-${key}-url="${escape(config[key])}"`);
    }
    const header = read("_includes/fragments/html/public-header.html");
    const footer = read("_includes/fragments/html/public-footer.html");
    if (!footer.includes("data-kc-native-footer")) throw new Error("Expected native shared footer");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>KATCODE | Logic Precedes Code</title>
<script>${sharedScript("public-theme")}</script>
${renderStyles([
    ...catalogueStyles("landing"),
    {
        source: "generated/landing-palette.css",
        href: "/css/landing-palette.css"
    }
])}
<script>${sharedScript("public-header")}</script>
</head>
<body>
${header}
${markup}
${footer}
<script type="module" src="/assets/build/js/pages/landing.js"></script>
</body>
</html>
`;
};
