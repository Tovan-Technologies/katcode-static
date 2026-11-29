"use strict";
const construct = require("./construct-public.cjs");
module.exports = class {
  data() {
    return {
      permalink: "/public-profile/index.html",
      eleventyExcludeFromCollections: true,
    };
  }
  render() {
    return construct("public-profile");
  }
};
