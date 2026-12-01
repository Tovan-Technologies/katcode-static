"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const controllers = new Set(["public-header", "public-theme", "legal"]);

function sharedScript(name) {
    if (!controllers.has(name)) throw new Error(`Unknown shared controller: ${name}`);
    const file = path.join(root, ".build/public/js/shared", `${name}.js`);
    if (!fs.existsSync(file)) throw new Error(`Missing ${file}; run npm run build:js first`);
    const source = fs.readFileSync(file, "utf8");
    if (/<\/script/i.test(source)) throw new Error(`Unsafe inline controller: ${name}`);
    return source;
}

module.exports = { sharedScript };
