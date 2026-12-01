"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { transform } = require("lightningcss");

const output = path.resolve(__dirname, "../../_src/css");
const pending = [];

function collect(directory) {
    const stat = fs.lstatSync(directory);

    if (stat.isSymbolicLink() || !stat.isDirectory()) {
        throw new Error(`Unsafe CSS directory: ${directory}`);
    }

    for (const entry of fs.readdirSync(directory, {
        withFileTypes: true
    })) {
        const file = path.join(directory, entry.name);

        if (entry.isSymbolicLink()) {
            throw new Error(`Unexpected symbolic link: ${file}`);
        }

        if (entry.isDirectory()) {
            collect(file);
            continue;
        }

        if (!entry.isFile() || !file.endsWith(".css")) {
            continue;
        }

        const original = fs.readFileSync(file);

        if (original.toString("utf8").includes("KATCODE_CSS:")) {
            throw new Error(`Unresolved CSS fragment: ${file}`);
        }

        const { code } = transform({
            filename: file,
            code: original,
            minify: true,
            sourceMap: false,
            cssModules: false,
            errorRecovery: false
        });

        pending.push({
            file,
            original,
            optimised: code.length < original.length ? code : original
        });
    }
}

collect(output);

if (pending.length === 0) {
    throw new Error("No published CSS files found.");
}

let before = 0;
let after = 0;
let gzipBefore = 0;
let gzipAfter = 0;

const report = [];

for (const { file, original, optimised } of pending) {
    before += original.length;
    after += optimised.length;

    gzipBefore += zlib.gzipSync(original).length;
    gzipAfter += zlib.gzipSync(optimised).length;

    if (!original.equals(optimised)) {
        fs.writeFileSync(file, optimised);
    }

    report.push({
        Stylesheet: path.relative(output, file),
        "Before (KiB)": (original.length / 1024).toFixed(2),
        "After (KiB)": (optimised.length / 1024).toFixed(2),
        Reduction: original.length
            ? `${((1 - optimised.length / original.length) * 100).toFixed(2)}%`
            : "0.00%"
    });
}

console.log("\n[KATCODE] Production CSS optimisation\n");

console.table(report);

console.log(`Stylesheets processed: ${pending.length}`);
console.log(`Before: ${(before / 1024).toFixed(2)} KiB`);
console.log(`After: ${(after / 1024).toFixed(2)} KiB`);
console.log(`Reduction: ${((1 - after / before) * 100).toFixed(2)}%`);
console.log(`Gzip before: ${(gzipBefore / 1024).toFixed(2)} KiB`);
console.log(`Gzip after: ${(gzipAfter / 1024).toFixed(2)} KiB`);
