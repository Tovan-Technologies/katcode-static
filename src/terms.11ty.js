"use strict";
const construct = require("./construct-legal.cjs");
module.exports = class {
  data() {
    return {
      permalink: "/terms/index.html",
      eleventyExcludeFromCollections: true,
    };
  }
  render() {
    return construct("terms");
  }
};
