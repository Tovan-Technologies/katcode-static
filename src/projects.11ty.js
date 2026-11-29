"use strict";
const construct = require("./construct-public.cjs");
module.exports = class {
  data() {
    return {
      permalink: "/projects/index.html",
      eleventyExcludeFromCollections: true,
    };
  }
  render() {
    return construct("projects");
  }
};
