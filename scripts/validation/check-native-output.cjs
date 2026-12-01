"use strict";

const { matchesBuildHtml } = require("./build-html.cjs");

const { discoverPublicPages } = require("./discover-public-pages.cjs");

const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const output = path.join(root, "_src");

const retired = [
    "README-slashless-routes.md",
    "src/_includes/fragments/js/faqVals-316c8039de.js",
    "src/_includes/fragments/js/themeVals-b0c98b09b4.js",
    "src/_includes/fragments/js/videoVals-9715b05888.js",
    "src/apply-slashless-routes.cjs",
    "src/assets/0ff0ce1b-0edf-4a2a-8726-11c12378bf98.js",
    "src/assets/2855144e-c655-42eb-9cbd-370ac9e085f3.js",
    "src/assets/41f39fa3-7d9b-4ab9-a712-603078885d74.js",
    "src/assets/4dd74258-6c82-4d16-9cf2-fb83a019e0db.js",
    "src/assets/59d0fa09-fb00-457c-a2f2-cb4646c816fe.js",
    "src/assets/71f63c87-b1e0-4807-888d-f1530c328276.js",
    "src/assets/a1a525a2-d533-4c29-9733-691aab9bfcc5.js",
    "src/assets/b6f3db7a-7952-45e2-b482-4eb59c079fdd.js",
    "src/assets/ba446263-9590-4b5e-b626-bd474e9904ae.js",
    "src/assets/dd83de5e-9706-4369-bf65-ebfb484d1216.js",
    "src/assets/f69922b0-a393-4936-8209-b25e4a005470.js",
    "src/assets/f872dcf9-3f83-45d4-bfdb-547f55c71e5d.js",
    "src/assets/katcode/00a6121902a91ff4252705bf6ba20f9060b046bed266c31120ec0ad86dfa0809.js",
    "src/assets/katcode/35f4f974f4b2bcd44da73963347f8952e341f83909e4498227d4e26b98f66f0d.js",
    "src/assets/katcode/d949f1c3687aedadcedac85261865f29b17cd273997e7f6b2bfc53b2f9d4c4dd.js",
    "src/js/resources.js"
];
const retiredNames = new Set(
    retired
        .filter(
            (file) =>
                file.startsWith("src/assets/") ||
                file.startsWith("src/js/") ||
                file.includes("/fragments/js/")
        )
        .map((file) => path.basename(file))
);
const markers =
    /<\/?(?:x-dc|sc-if|sc-for|helmet)\b|\bsc-camel-[\w-]+\s*=|\btext\/x-dc\b|\bdata-dc-script\b|\bDCLogic\b|\bwindow\.__resources\b|dc-runtime\/src\/|@license React\b|react(?:-dom)?\.production\.min\.js|\bcdn\.jsdelivr\.net\/npm\/react(?:-dom)?@/i;
const failures = [];
for (const file of retired)
    if (fs.existsSync(path.join(root, file)))
        failures.push(`Retired source still present: ${file}`);
function scan(directory, predicate) {
    if (!fs.existsSync(directory)) {
        failures.push(`Missing directory: ${directory}`);
        return;
    }
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isSymbolicLink()) {
            failures.push(`Unexpected symlink: ${file}`);
            continue;
        }
        if (entry.isDirectory()) scan(file, predicate);
        else if (entry.isFile()) predicate(file);
    }
}
function check(file) {
    const name = path.relative(root, file);
    if (retiredNames.has(path.basename(file))) failures.push(`Retired file: ${name}`);
    if (!/\.(?:html|[cm]?js|css)$/i.test(file)) return;
    const source = fs.readFileSync(file, "utf8");
    if (markers.test(source)) failures.push(`Designer/runtime marker: ${name}`);
    for (const retiredName of retiredNames)
        if (source.includes(retiredName))
            failures.push(`Retired reference ${retiredName}: ${name}`);
}

async function main() {
    process.chdir(root);

    const expected = await discoverPublicPages(root, output);
    const published = new Set();

    scan(output, (file) => {
        check(file);

        if (/\.html$/i.test(file)) {
            published.add(path.relative(output, file));
        }
    });

    for (const [route, page] of expected) {
        if (!published.has(route)) {
            failures.push(`Missing generated page: ${route}`);
            continue;
        }

        const actual = fs.readFileSync(page.output, "utf8");

        if (!matchesBuildHtml(actual.trim(), page.html.trim(), page.output)) {
            failures.push(`Unexpected generated HTML: ${route}`);
        }
    }

    for (const route of published) {
        if (!expected.has(route)) {
            failures.push(`Unexpected published page: ${route}`);
        }
    }

    scan(path.join(root, "src/assets"), (file) => {
        if (/\.[cm]?js$/i.test(file)) {
            check(file);
        }
    });

    if (failures.length) {
        for (const failure of failures) {
            console.error(`FAIL: ${failure}`);
        }

        process.exitCode = 1;
        return;
    }

    console.log(`PASS: ${expected.size} automatically discovered public pages verified.`);

    console.log("PASS: No missing pages, unexpected pages or retired runtime references.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
