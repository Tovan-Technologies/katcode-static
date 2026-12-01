"use strict";
const construct = require("../../rendering/construct-final-page.cjs");
module.exports = class {
    data() {
        return { permalink: "/404.html", eleventyExcludeFromCollections: true };
    }
    render() {
        return construct("404");
    }
};
