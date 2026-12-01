"use strict";

const resolveCss = require("../../rendering/resolve-css.cjs");

module.exports = class {
    data() {
        return {
            permalink: "/css/landing.css",
            eleventyExcludeFromCollections: true
        };
    }

    render() {
        return resolveCss("css/landing.css");
    }
};
