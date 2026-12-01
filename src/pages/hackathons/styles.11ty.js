"use strict";

const resolveCss = require("../../rendering/resolve-css.cjs");

module.exports = class {
    data() {
        return {
            permalink: "/css/hackathons.css",
            eleventyExcludeFromCollections: true
        };
    }

    render() {
        return resolveCss("css/hackathons.css");
    }
};
