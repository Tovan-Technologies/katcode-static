
"use strict";

module.exports = function (eleventyConfig) {
  // KATCODE_PUBLIC_HEAD_V1: common favicon and per-page browser titles; source head content stays intact.
  eleventyConfig.addWatchTarget("src/_includes/fragments/html/public-head.html");
  eleventyConfig.addTransform("katcode-public-head", require("./src/public-head-transform.cjs"));


  // ================================================
  // START: KATCODE SHARED PUBLIC COMPONENTS
  // ================================================

  // Individual .11ty.js files assemble the header
  // and footer. Watch changes to shared fragments.

  for (const fragment of [
    "public-header.html",
    "footer.html",
    "public-footer-landing.html"
  ]) {
    eleventyConfig.addWatchTarget(
      "src/_includes/fragments/" + fragment
    );
  }

  // END: KATCODE SHARED PUBLIC COMPONENTS


  // ================================================
  // START: KATCODE SHARED THEME FRAGMENT
  // ================================================

  eleventyConfig.addWatchTarget(
    "src/_includes/fragments/theme-toggle.html"
  );

  eleventyConfig.addTransform(
    "katcode-theme-fragment",
    (content, outputPath) => {
      if (
        !outputPath?.endsWith(".html") ||
        !content.includes("__KATCODE_THEME_TOGGLE__")
      ) {
        return content;
      }

      const fs = require("node:fs");
      const path = require("node:path");

      const fragment = fs.readFileSync(
        path.join(
          __dirname,
          "src/_includes/fragments/theme-toggle.html"
        ),
        "utf8"
      );

      return content.replaceAll(
        "__KATCODE_THEME_TOGGLE__",
        fragment
      );
    }
  );

  // END: KATCODE SHARED THEME FRAGMENT


  // ================================================
  // START: STATIC ASSETS
  // ================================================

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/assets");

  // END: STATIC ASSETS


  // ================================================
  // START: PUBLIC PAGE SOURCE WATCHING
  // ================================================

  for (const page of [
    "landing",
    "learn",
    "projects",
    "hackathons"
  ]) {
    eleventyConfig.addWatchTarget(
      `src/${page}.markup.html`
    );

    eleventyConfig.addWatchTarget(
      `src/js/${page}.logic.js`
    );
  }

  // END: PUBLIC PAGE SOURCE WATCHING


  // ================================================
  // START: ELEVENTY CONFIGURATION
  // ================================================

  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_src"
    },

    templateFormats: ["11ty.js"]
  };
};

