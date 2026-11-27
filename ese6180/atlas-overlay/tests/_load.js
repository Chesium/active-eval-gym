/* Load the IIFE engine into globalThis.RL and return RL.coverage. */
const path = require("path");
globalThis.RL = globalThis.RL || {};
if (!globalThis.RL.coverage) require(path.join(__dirname, "..", "lab", "coverage.js"));
module.exports = globalThis.RL.coverage;
