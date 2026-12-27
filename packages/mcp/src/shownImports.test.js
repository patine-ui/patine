// Code a developer is shown imports from the root on one line (`patine-ui/babel` keeps the bundle small); what our packages ship
// imports from subpaths, as an app may run without the plugin.
const fs = require('node:fs');
const path = require('node:path');

const { ROOT_USE, toSubpaths } = require('../../ui/scripts/subpaths');

const REPO = path.resolve(__dirname, '../../..');
/** An import from a component's path, in code. Prose may name one, and so may the text that teaches them. */
const SUBPATH_IMPORT = /^[ \t]*import [^;\n]*from ['"]patine-ui\/(?!babel)[a-z]+['"]/m;

const filesIn = (at) =>
  fs.statSync(at).isDirectory() ? fs.readdirSync(at).flatMap((name) => filesIn(path.join(at, name))) : /\.test\./.test(at) ? [] : [at];
const where = (places, test) =>
  places
    .flatMap((place) => filesIn(path.join(REPO, place)))
    .filter((file) => test.test(fs.readFileSync(file, 'utf8')))
    .map((file) => path.relative(REPO, file));

it('shows one root import', () => {
  expect(where(['packages/icons/README.md', 'skills', 'packages/mcp/src'], SUBPATH_IMPORT)).toEqual([]);
});

it('ships no import from the root', () => {
  expect(where(['packages/icons/src'], ROOT_USE)).toEqual([]);
});

it('moves each name to the folder that has it, and leaves one that has none', () => {
  expect(toSubpaths("import { Button, Text, type ThemeColor, PatineProvider, Gone } from 'patine-ui';")).toBe(
    [
      "import { Gone } from 'patine-ui';",
      "import { Button } from 'patine-ui/button';",
      "import { PatineProvider } from 'patine-ui/core';",
      "import { Text, type ThemeColor } from 'patine-ui/text';",
    ].join('\n')
  );
});
