"use strict";

const constructors = Object.freeze({
    landing: require("./construct-landing.cjs"),
    learn: require("./construct-learn.cjs"),
    projects: require("./construct-projects.cjs"),
    hackathons: require("./construct-hackathons.cjs"),
    "public-profile": require("./construct-public-profile.cjs")
});

module.exports = function constructPublic(page) {
    if (!Object.hasOwn(constructors, page)) throw new Error(`Page is not public: ${page}`);
    return constructors[page]();
};
