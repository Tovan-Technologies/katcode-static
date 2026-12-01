"use strict";

const fs = require("node:fs");

module.exports = function (eleventyConfig) {
    for (const directory of [
        "src/pages",
        "src/rendering",
        "src/config",
        "src/css",
        "src/_includes/fragments",
        ".build/public/js",
        "src/_includes/fragments/css"
    ]) {
        eleventyConfig.addWatchTarget(directory);
    }

    eleventyConfig.addTransform("katcode-public-head", function (content) {
        const { outputPath, url } = this.page;

        if (typeof outputPath !== "string" || !/\.html$/i.test(outputPath)) {
            return content;
        }

        return require("./src/rendering/public-head-transform.cjs")(content, url);
    });
    const generatedStylesheets = new Set([
        "landing.css",
        "learn.css",
        "projects.css",
        "hackathons.css"
    ]);

    for (const entry of fs.readdirSync("src/css", {
        withFileTypes: true
    })) {
        if (!generatedStylesheets.has(entry.name)) {
            eleventyConfig.addPassthroughCopy({
                [`src/css/${entry.name}`]: `css/${entry.name}`
            });
        }
    }

    for (const stylesheet of [
        "fonts",
        "public-theme",
        "public-header",
        "public-footer",
        "information-shell",
        "legal"
    ]) {
        eleventyConfig.addPassthroughCopy({
            [`src/_includes/fragments/css/${stylesheet}.css`]: `css/shared/${stylesheet}.css`
        });
    }
    eleventyConfig.addPassthroughCopy("src/assets");
    if (fs.existsSync(".build/public")) {
        eleventyConfig.addPassthroughCopy({ ".build/public": "assets/build" });
    }

    return {
        dir: { input: "src", includes: "_includes", output: "_src" },
        templateFormats: ["11ty.js"]
    };
};
