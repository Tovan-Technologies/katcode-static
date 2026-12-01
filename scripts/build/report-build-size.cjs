"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const root = path.resolve(__dirname, "../..");
const output = path.join(root, "_src");
const groups = new Map();

function scan(directory) {
    for (const entry of fs.readdirSync(directory, {
        withFileTypes: true
    })) {
        const filename = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            scan(filename);
            continue;
        }

        if (!entry.isFile()) {
            continue;
        }

        const extension = path.extname(filename) || "(none)";
        const size = fs.statSync(filename).size;

        const group = groups.get(extension) || {
            files: 0,
            bytes: 0
        };

        group.files++;
        group.bytes += size;

        groups.set(extension, group);
    }
}

scan(output);

let totalFiles = 0;
let totalBytes = 0;

console.log("\n[KATCODE] Production build report\n");

console.table(
    [...groups.entries()]
        .sort((a, b) => b[1].bytes - a[1].bytes)
        .map(([extension, group]) => {
            totalFiles += group.files;
            totalBytes += group.bytes;

            return {
                Type: extension,
                Files: group.files,
                "Size (KiB)": (group.bytes / 1024).toFixed(2)
            };
        })
);

console.log(`Published files: ${totalFiles}`);
console.log(`Deployment size: ${(totalBytes / 1024 / 1024).toFixed(2)} MiB`);

const landing = fs.readFileSync(path.join(output, "index.html"));

console.log(`Landing HTML: ${(landing.length / 1024).toFixed(2)} KiB`);
console.log(`Landing gzip estimate: ${(zlib.gzipSync(landing).length / 1024).toFixed(2)} KiB`);
