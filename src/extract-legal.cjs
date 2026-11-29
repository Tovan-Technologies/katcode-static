"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
function single(text, regex, label) {
  const hits = [
    ...text.matchAll(
      new RegExp(
        regex.source,
        regex.flags.includes("g") ? regex.flags : regex.flags + "g",
      ),
    ),
  ];
  if (hits.length !== 1)
    throw new Error(`${label}: expected one match, got ${hits.length}`);
  return hits[0][0];
}
const source = read("legal-v7.markup.source.html");
const hero = single(
  source,
  /<div class="masthead">[\s\S]*?(?=<div class="wrap reading")/,
  "Hero",
).trim();
const reading = single(
  source,
  /<div class="wrap reading"[\s\S]*?(?=<\/main>)/,
  "Reading",
).trim();
const article = single(reading, /<article\b[\s\S]*?<\/article>/, "Article");
const sidebar = single(reading, /<aside\b[\s\S]*?<\/aside>/, "TOC");
const toc = single(sidebar, /<ol\b[\s\S]*?<\/ol>/, "TOC links");
const title = single(hero, /<h1>[^<]*<\/h1>/, "Title");
const description = single(hero, /<p>[^<]*<\/p>/, "Description");
const dates = [...hero.matchAll(/<span class="meta-value">([^<]*)<\/span>/g)];
if (dates.length !== 2) throw new Error("Expected two date fields");
const status = single(hero, /<span class="status">[^<]*<\/span>/, "Status");
let layoutHero = hero
  .replace(title, "<h1><!--LEGAL_TITLE--></h1>")
  .replace(description, "<p><!--LEGAL_DESCRIPTION--></p>");
for (const [i, m] of dates.entries())
  layoutHero = layoutHero.replace(
    m[0],
    `<span class="meta-value"><!--LEGAL_${i === 0 ? "EFFECTIVE" : "UPDATED"}--></span>`,
  );
layoutHero = layoutHero.replace(
  status,
  '<span class="status"><!--LEGAL_STATUS--></span>',
);
const layout = `<main class="kc-legal">\n${layoutHero}\n<div class="reading-surface">\n${reading.replace(article, "<!--LEGAL_ARTICLE-->").replace(sidebar, sidebar.replace(toc, "<!--LEGAL_TOC-->"))}\n</div>\n</main>\n`;
const strip = (value) => value.replace(/<[^>]+>/g, "");
const shell = {
  title: strip(title),
  description: strip(description),
  effective: dates[0][1],
  updated: dates[1][1],
  status: strip(status),
};
const outputs = {
  "_includes/fragments/html/legal-layout.html": layout,
  "_includes/fragments/css/legal.css": read("legal-v7.styles.source.css"),
  "_includes/fragments/js/legal.js": read("legal-v7.logic.source.js"),
  "terms.markup.html": `${toc}\n${article}\n`,
  "terms.shell.json": JSON.stringify(shell, null, 2) + "\n",
};
// Refuse to replace any existing edited file. Identical files are safe on rerun.
for (const [rel, content] of Object.entries(outputs)) {
  const target = path.join(root, rel);
  if (fs.existsSync(target) && fs.readFileSync(target, "utf8") !== content)
    throw new Error(`Refusing to overwrite differing file: ${rel}`);
}
for (const [rel, content] of Object.entries(outputs)) {
  const target = path.join(root, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!fs.existsSync(target)) fs.writeFileSync(target, content, { flag: "wx" });
  console.log("PASS", rel);
}
