"use strict";

const fs = require("node:fs");
const path = require("node:path");

function read(file) {
    return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

function coverTokens() {
    const palette = read("_includes/fragments/css/catalogue-base.css");
    return [".kc-root", '.kc-root[data-theme="dark"]']
        .map((selector, i) => {
            const start = palette.indexOf(`${selector} {`);
            if (start < 0) throw new Error(`Missing catalogue palette: ${selector}`);
            const block = palette.slice(start, palette.indexOf("}", start));
            const tokens = [
                ...block.matchAll(/--(?:cv|ink)-(?:start|process|decision|end):[^;]+;/g)
            ].map((match) => match[0]);
            if (tokens.length !== 8) throw new Error(`Incomplete catalogue palette: ${selector}`);
            return `${i ? ':root[data-theme="dark"]' : ":root"} {\n${tokens.join("\n")}\n}`;
        })
        .join("\n");
}

module.exports = coverTokens;
