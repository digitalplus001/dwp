// Vercel entry point. Vercel detects Express from this file and runs the
// whole app (static site in public/ + /api routes) as one serverless function.
require("express");
module.exports = require("./server/src/index.js");
