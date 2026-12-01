"use strict";
const construct = require("../../rendering/construct-final-page.cjs");
module.exports = class {
    data() {
        return { permalink: "/pricing/index.html", eleventyExcludeFromCollections: true };
    }
    render() {
        return construct("pricing");
    }
};
