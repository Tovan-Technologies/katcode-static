"use strict";

const fs = require("node:fs");
const path = require("node:path");

const output = path.resolve(__dirname, "../../_src");

function readLegalCss(html) {
    const links = [...html.matchAll(/<link\b[^>]*>/gi)];

    const hasLegalStylesheet = links.some(([tag]) => {
        const rel = tag.match(/\srel\s*=\s*["']([^"']+)["']/i)?.[1];
        const href = tag.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1];

        return (
            rel?.toLowerCase().split(/\s+/).includes("stylesheet") &&
            href === "/css/shared/legal.css"
        );
    });

    if (hasLegalStylesheet) {
        const file = path.join(output, "css/shared/legal.css");

        if (!fs.existsSync(file)) {
            throw new Error(`Missing published legal stylesheet: ${file}`);
        }

        return fs.readFileSync(file, "utf8");
    }

    const embedded = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map(
        (match) => match[1]
    );

    if (!embedded.length) {
        throw new Error("No linked or embedded legal stylesheet found");
    }

    return embedded.join("\n");
}

module.exports = { readLegalCss };
