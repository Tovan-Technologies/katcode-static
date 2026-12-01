"use strict";

const fs = require("node:fs");
const path = require("node:path");

async function discoverPublicPages(root, output) {
    const { Eleventy } = await import("@11ty/eleventy");

    const buildDirectory = path.join(root, ".build");

    fs.mkdirSync(buildDirectory, { recursive: true });

    if (fs.lstatSync(buildDirectory).isSymbolicLink()) {
        throw new Error("Unsafe build directory.");
    }

    const workspace = fs.mkdtempSync(path.join(buildDirectory, "reference-"));

    const reference = path.join(workspace, "output");

    const pages = new Map();

    function discover(directory) {
        for (const entry of fs.readdirSync(directory, {
            withFileTypes: true
        })) {
            const file = path.join(directory, entry.name);

            if (entry.isSymbolicLink()) {
                throw new Error(`Unexpected symbolic link: ${file}`);
            }

            if (entry.isDirectory()) {
                discover(file);
                continue;
            }

            if (!entry.isFile() || !/\.html$/i.test(file)) {
                continue;
            }

            const relative = path.relative(reference, file);

            pages.set(relative, {
                output: path.join(output, relative),
                html: fs.readFileSync(file, "utf8")
            });
        }
    }

    try {
        const eleventy = new Eleventy("src", path.relative(root, reference), {
            source: "cli",
            configPath: "eleventy.config.js",
            quietMode: true
        });

        await eleventy.init();

        const resolvedOutput = path.resolve(root, eleventy.outputDir);

        if (resolvedOutput !== path.resolve(reference)) {
            throw new Error(`Unsafe reference build destination: ${resolvedOutput}`);
        }

        console.log(`[KATCODE] Reference output: ${path.relative(root, reference)}`);

        await eleventy.write();

        discover(reference);

        if (pages.size === 0) {
            throw new Error("No reference HTML pages discovered.");
        }

        return pages;
    } finally {
        fs.rmSync(workspace, {
            recursive: true,
            force: true
        });
    }
}

module.exports = { discoverPublicPages };
