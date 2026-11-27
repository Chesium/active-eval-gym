/* Entry point so that `node --test ese6180/atlas-overlay/tests/` works: Node 26 resolves a directory argument as a
   module, which loads this file; it requires every *.test.js here. `node --test tests/*.test.js` also works. */
const fs = require("fs");
const path = require("path");
for (const f of fs.readdirSync(__dirname).filter((f) => f.endsWith(".test.js")).sort()) require(path.join(__dirname, f));
