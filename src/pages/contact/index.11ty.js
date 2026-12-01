"use strict";
const construct = require("../../rendering/construct-information.cjs");
module.exports = class {
    data() {
        return { permalink: "/contact/index.html", eleventyExcludeFromCollections: true };
    }
    render() {
        return construct("contact");
    }
};
