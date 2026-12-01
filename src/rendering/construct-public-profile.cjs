"use strict";

const { catalogueStyles, renderStyles } = require("./public-styles.cjs");
const fs = require("node:fs");
const path = require("node:path");
const { sharedScript } = require("./shared-browser.cjs");

function read(file) {
    return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

module.exports = function constructPublicProfile() {
    const header = read("_includes/fragments/html/public-header.html");
    const footer = read("_includes/fragments/html/public-profile-footer.html");

    const markup = read("pages/public-profile/markup.html");
    const slot = "<!--KATCODE_PUBLIC_FOOTER-->";
    if (markup.split(slot).length !== 2) throw new Error("Expected one profile footer slot");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Thabo Mokoena (@thabo.m) on KATCODE</title>
<script>${sharedScript("public-theme")}</script>
${renderStyles(catalogueStyles("public-profile"))}
<script>${sharedScript("public-header")}</script>
</head>
<body>
${header}
${markup.replace(slot, () => footer)}
<script>document.getElementById("kc-public-profile").dataset.theme = document.documentElement.dataset.theme;</script>
<script type="module" src="/assets/build/js/pages/public-profile.js"></script>
</body>
</html>
`;
};
