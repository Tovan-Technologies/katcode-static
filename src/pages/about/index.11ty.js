"use strict";
const construct = require("../../rendering/construct-information.cjs");
module.exports = class {
    data() {
        return { permalink: "/about/index.html", eleventyExcludeFromCollections: true };
    }
    render() {
        return construct("about");
    }
};
