const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const { name } = require('../package.json');

const ROOT = path.join(__dirname, '../../..');
/** A command from when the package was to be called `patine`, a name npm refuses. */
const OLD = /npx (?:-y |--yes )?patine(?![\w@/.-])|(?<![\w/-])patine (?:login|logout|add|list)\b/;

it('is called by the package npm has, everywhere the repo names it', () => {
  expect(name).toBe('@patine-ui/cli');
  const files = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const old = files.filter((file) => {
    const full = path.join(ROOT, file);
    return !file.endsWith('CHANGELOG.md') && fs.existsSync(full) && fs.statSync(full).isFile() && OLD.test(fs.readFileSync(full, 'utf8'));
  });
  expect(old).toEqual([]);
});
