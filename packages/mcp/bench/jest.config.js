// Renders the benchmark's answers. Not part of `pnpm test`: run.js starts it.
const { REPO, librarySource } = require('./workspace');
const root = require('../../../jest.config');

const { '^patine-ui$': _root, '^patine-ui/core$': _core, ...shared } = root.moduleNameMapper;

module.exports = {
  ...root,
  rootDir: REPO,
  roots: ['<rootDir>/packages/mcp/bench'],
  testMatch: ['**/bench/render.test.js'],
  moduleNameMapper: {
    ...Object.fromEntries(Object.entries(librarySource()).map(([name, file]) => [`^${name}$`, file])),
    ...shared,
    '^react-native-svg$': '<rootDir>/packages/icons/node_modules/react-native-svg',
  },
};
