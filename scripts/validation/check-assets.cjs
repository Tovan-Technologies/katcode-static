"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "../..");
const source = path.join(root, "src/assets");
const output = path.join(root, "_src");
const errors = [];
const hash = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function walk(directory) {
    if (!fs.existsSync(directory)) {
        errors.push(`Missing directory: ${directory}`);
        return [];
    }
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(directory, entry.name);
        if (entry.isSymbolicLink()) {
            errors.push(`Unexpected symlink: ${file}`);
            return [];
        }
        if (entry.isDirectory()) return walk(file);
        if (entry.isFile()) return [file];
        errors.push(`Unexpected file type: ${file}`);
        return [];
    });
}
const files = walk(source);
const digests = new Map();
for (const file of files) {
    const relative = path.relative(source, file);
    if (!/^(brand|images|videos|fonts)\//.test(relative))
        errors.push(`Unorganised source asset: ${relative}`);
    const sha = hash(file);
    if (digests.has(sha)) errors.push(`Duplicate source assets: ${relative}, ${digests.get(sha)}`);
    else digests.set(sha, relative);
    const published = path.join(output, "assets", relative);
    if (!fs.existsSync(published) || !fs.statSync(published).isFile())
        errors.push(`Missing published asset: ${relative}`);
    else if (hash(published) !== sha)
        errors.push(`Published asset differs from source: ${relative}`);
}
for (const directory of [source, path.join(output, "assets")]) {
    if (fs.existsSync(path.join(directory, "katcode")))
        errors.push(`Obsolete asset directory: ${directory}/katcode`);
}
for (const file of walk(path.join(output, "assets"))) {
    const relative = path.relative(path.join(output, "assets"), file);
    if (!relative.startsWith("build/") && !fs.existsSync(path.join(source, relative)))
        errors.push(`Stale published asset: ${relative}`);
}
const references = new Set();
for (const file of walk(output)) {
    if (!/\.(html|css|[cm]?js|json|webmanifest|svg)$/i.test(file)) continue;
    const content = fs.readFileSync(file, "utf8");
    for (const match of content.matchAll(
        /\/assets\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.[A-Za-z0-9]+(?=[?#\s"'`<>)},;]|$)/g
    )) {
        const url = match[0];
        const disk = path.resolve(output, `.${url}`);
        if (
            !disk.startsWith(output + path.sep) ||
            !fs.existsSync(disk) ||
            !fs.statSync(disk).isFile()
        )
            errors.push(`Missing local asset ${url} in ${path.relative(output, file)}`);
        references.add(url);
    }
    if (content.includes("/assets/katcode/"))
        errors.push(`Obsolete asset URL in ${path.relative(output, file)}`);
}
if (errors.length) {
    for (const error of [...new Set(errors)]) console.error(`FAIL: ${error}`);
    process.exitCode = 1;
} else {
    console.log(
        `PASS: ${files.length} unique source assets; ${references.size} literal published asset URLs verified; no stale public assets`
    );
}
