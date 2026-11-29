"use strict";
const construct = require("./construct-legal.cjs");
module.exports = class {
  data() {
    return {
      permalink: "/cookies/index.html",
      eleventyExcludeFromCollections: true,
    };
  }
  render() {
    return construct("cookies");
  }
};
