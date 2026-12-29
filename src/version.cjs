// CommonJS because Node loads the .ts sources as ESM in tests, where require() is missing.
exports.version = require("../package.json").version;
