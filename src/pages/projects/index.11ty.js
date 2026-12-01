"use strict";

const constructProjects = require("../../rendering/construct-projects.cjs");

module.exports = class {
    data() {
        return {
            permalink: "/projects/index.html",
            eleventyExcludeFromCollections: true
        };
    }

    render() {
        return constructProjects();
    }
};
