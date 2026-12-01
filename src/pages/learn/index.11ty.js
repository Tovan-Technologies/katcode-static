"use strict";

const constructLearn = require("../../rendering/construct-learn.cjs");

module.exports = class {
    data() {
        return {
            permalink: "/learn/index.html",
            eleventyExcludeFromCollections: true
        };
    }

    render() {
        return constructLearn();
    }
};
