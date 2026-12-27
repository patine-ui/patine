// Writes babel/names.json, the map `patine-ui/babel` rewrites root imports with. `--check` fails instead of writing.
const fs = require('node:fs');
const path = require('node:path');

const { subpathsByName } = require('./subpaths');

const FILE = path.join(__dirname, '../babel/names.json');

const namesBySubpath = () => {
  const grouped = {};
  for (const [name, subpath] of [...subpathsByName()].sort()) grouped[subpath] = [...(grouped[subpath] ?? []), name];
  return Object.fromEntries(Object.entries(grouped).sort());
};

const text = () => `${JSON.stringify(namesBySubpath(), null, 2)}\n`;

if (require.main === module) {
  const next = text();
  if (fs.existsSync(FILE) && fs.readFileSync(FILE, 'utf8') === next) process.exit(0);
  if (process.argv.includes('--check')) {
    console.error('babel/names.json is out of date with src/. Run `pnpm sync:exports`.');
    process.exit(1);
  }
  fs.writeFileSync(FILE, next);
  console.log('babel/names.json written.');
}

module.exports = { FILE, text };
