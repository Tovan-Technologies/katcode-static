"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function resolveCss(file, visited = new Set()) {
    if (visited.has(file)) {
        throw new Error(`Circular CSS fragment: ${file}`);
    }

    const source = fs.readFileSync(path.join(root, file), "utf8");

    return source.replace(/\/\*KATCODE_CSS:([^*]+)\*\//g, (_, fragment) =>
        resolveCss(fragment, new Set([...visited, file]))
    );
}

module.exports = resolveCss;
