// What a developer is shown, and what our packages ship, imports from the component's own subpath, never from the root.
const fs = require('node:fs');
const path = require('node:path');

const { ROOT_USE, toSubpaths } = require('../../ui/scripts/subpaths');

const REPO = path.resolve(__dirname, '../../..');
const PLACES = [
  'README.md',
  'context7.json',
  'packages/ui/README.md',
  'packages/icons/README.md',
  'packages/icons/src',
  'skills',
  'packages/mcp/src',
];

const filesIn = (at) =>
  fs.statSync(at).isDirectory() ? fs.readdirSync(at).flatMap((name) => filesIn(path.join(at, name))) : /\.test\./.test(at) ? [] : [at];

it('shows no import from the root', () => {
  const shown = PLACES.flatMap((place) => filesIn(path.join(REPO, place)));
  expect(shown.filter((file) => ROOT_USE.test(fs.readFileSync(file, 'utf8'))).map((file) => path.relative(REPO, file))).toEqual([]);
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
