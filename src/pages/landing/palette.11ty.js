"use strict";

const coverTokens = require("../../rendering/landing-palette.cjs");

module.exports = class {
    data() {
        return {
            permalink: "/css/landing-palette.css",
            eleventyExcludeFromCollections: true
        };
    }

    render() {
        return coverTokens();
    }
};
