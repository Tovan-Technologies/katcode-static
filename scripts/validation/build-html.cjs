"use strict";

const { optimiseHtml } = require("../build/html-optimiser.mjs");

function matchesBuildHtml(actual, expected, file) {
    const optimised = optimiseHtml(expected, file);

    if (actual === optimised) {
        return true;
    }

    if (process.env.KATCODE_VALIDATE_PRODUCTION === "1") {
        return false;
    }

    return actual === expected;
}

module.exports = { matchesBuildHtml };
