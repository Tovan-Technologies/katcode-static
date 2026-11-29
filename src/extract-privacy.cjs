"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = __dirname;
const file = (rel) => path.join(root, rel);
const read = (rel) => fs.readFileSync(file(rel), "utf8");

// Require the installed Terms implementation; never recreate shared files.
for (const rel of [
  "construct-legal.cjs", "terms.11ty.js", "terms.markup.html", "terms.shell.json",
  "_includes/fragments/html/legal-layout.html",
  "_includes/fragments/css/legal.css", "_includes/fragments/js/legal.js",
  "privacy.11ty.js"
]) assert.ok(fs.existsSync(file(rel)), `Missing prerequisite: ${rel}`);

const markup = read("privacy.markup.source.html");
const shell = JSON.parse(read("privacy.shell.source.json"));
assert.equal(shell.title, "Privacy Policy");
for (const key of ["description", "effective", "updated", "status"]) {
  assert.ok(typeof shell[key] === "string" && shell[key].trim(), `Missing ${key}`);
}
const toc = markup.match(/<ol\b[\s\S]*?<\/ol>/g) || [];
const article = markup.match(/<article\b[\s\S]*?<\/article>/g) || [];
assert.equal(toc.length, 1); assert.equal(article.length, 1);
const links = [...toc[0].matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
const ids = [...article[0].matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, 14); assert.equal(new Set(ids).size, ids.length);
assert.deepEqual(links, ids, "TOC must match document section order");

// Patch only the known allowed-page guard, including Prettier formatting.
const constructor = "construct-legal.cjs";
const before = read(constructor);
const guard = /if\s*\(\s*!\s*\[\s*(['"])terms\1\s*,?\s*\]\s*\.includes\(\s*page\s*\)\s*\)/g;
const installed = /if\s*\(\s*!\s*\[\s*(['"])terms\1\s*,\s*(['"])privacy\2\s*(?:,\s*(['"])cookies\3\s*,\s*(['"])refunds\4\s*)?,?\s*\]\s*\.includes\(\s*page\s*\)\s*\)/g;
const matches = [...before.matchAll(guard)];
const already = [...before.matchAll(installed)];
assert.ok((matches.length === 1 && already.length === 0) || (matches.length === 0 && already.length === 1), "Unexpected constructor allowlist: no files written. Review local changes first.");
const after = matches.length ? before.replace(guard, (m,q) => m.replace(/(['"])terms\1/, `${q}terms${q}, ${q}privacy${q}`)) : before;
const backup = "construct-legal.cjs.before-privacy.bak";
if (before !== after && fs.existsSync(file(backup))) assert.equal(read(backup), before, "Existing backup differs; refusing to overwrite");
const outputs = {"privacy.markup.html": markup, "privacy.shell.json": JSON.stringify(shell, null, 2) + "\n"};
// Preflight every destination before touching anything.
for (const [rel, content] of Object.entries(outputs)) {
  if (fs.existsSync(file(rel))) assert.equal(read(rel), content, `Refusing to overwrite edited ${rel}`);
}
// Verify patched JavaScript syntax before writing, with no module execution.
new (require("node:vm").Script)(after, { filename: constructor });
for (const [rel, content] of Object.entries(outputs)) {
  if (!fs.existsSync(file(rel))) fs.writeFileSync(file(rel), content, {flag:"wx"});
  console.log("PASS", rel);
}
if (before !== after) {
  if (!fs.existsSync(file(backup))) fs.writeFileSync(file(backup), before, {flag:"wx"});
  assert.equal(read(constructor), before, "Constructor changed during installation");
  const temp = file(`.construct-legal.${process.pid}.tmp`);
  fs.writeFileSync(temp, after, {flag:"wx", mode:fs.statSync(file(constructor)).mode & 0o777});
  fs.renameSync(temp, file(constructor));
  console.log("PASS: constructor allowlist extended; original backed up");
} else console.log("PASS: constructor already supports privacy");
console.log("PASS: existing shared fragments and Terms files untouched");
