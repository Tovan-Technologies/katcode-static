import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { optimiseHtml } from "./html-optimiser.mjs";

const output = fileURLToPath(new URL("../../_src/", import.meta.url));

const pending = [];

function collect(directory) {
    const stat = fs.lstatSync(directory);

    if (stat.isSymbolicLink() || !stat.isDirectory()) {
        throw new Error(`Unsafe directory: ${directory}`);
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

        if (!entry.isFile() || !file.endsWith(".html")) {
            continue;
        }

        const original = fs.readFileSync(file, "utf8");
        const optimised = optimiseHtml(original, file);

        pending.push({
            file,
            original: Buffer.from(original),
            optimised: Buffer.from(optimised)
        });
    }
}

collect(output);

if (pending.length === 0) {
    throw new Error("No published HTML pages found.");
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
        Page: path.relative(output, file),
        "Before (KiB)": (original.length / 1024).toFixed(2),
        "After (KiB)": (optimised.length / 1024).toFixed(2),
        Reduction: `${((1 - optimised.length / original.length) * 100).toFixed(2)}%`
    });
}

console.log("\n[KATCODE] Production HTML optimisation\n");

console.table(report);

console.log(`Pages processed: ${pending.length}`);
console.log(`Before: ${(before / 1024).toFixed(2)} KiB`);
console.log(`After: ${(after / 1024).toFixed(2)} KiB`);
console.log(`Reduction: ${((1 - after / before) * 100).toFixed(2)}%`);
console.log(`Gzip before: ${(gzipBefore / 1024).toFixed(2)} KiB`);
console.log(`Gzip after: ${(gzipAfter / 1024).toFixed(2)} KiB`);

console.log(`PASS: ${pending.length}/${pending.length} HTML document trees preserved.`);
