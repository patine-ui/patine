// Puts the design skills `get_design_guide` reads into the package, at release: packages/mcp/skills/ is never committed.
const fs = require('node:fs');
const path = require('node:path');

const { TOPICS } = require('../src/design');

const FROM = path.resolve(__dirname, '../../../skills');
const TO = path.resolve(__dirname, '../skills');

fs.rmSync(TO, { recursive: true, force: true });
for (const [name] of Object.values(TOPICS)) fs.cpSync(path.join(FROM, name), path.join(TO, name), { recursive: true });
console.log(`Copied ${Object.keys(TOPICS).length} design skills into packages/mcp/skills.`);
