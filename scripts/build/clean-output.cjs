"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const output = path.join(root, "_src");

if (fs.existsSync(output)) {
    const stat = fs.lstatSync(output);

    if (stat.isSymbolicLink() || !stat.isDirectory()) {
        throw new Error(`Unsafe deployment directory: ${output}`);
    }

    fs.rmSync(output, {
        recursive: true,
        force: true
    });
}

console.log("[KATCODE] Deployment output cleaned.");
