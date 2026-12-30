const fs = require('node:fs');
const path = require('node:path');

// Worklets is Reanimated's own peer, so pnpm keeps it beside Reanimated rather than in our node_modules.
const reanimated = fs.realpathSync(path.join(__dirname, 'packages/ui/node_modules/react-native-reanimated'));
const gestures = fs.realpathSync(path.join(__dirname, 'packages/ui/node_modules/react-native-gesture-handler'));

// Every subpath the package opens, on its source.
const SUBPATHS = Object.fromEntries(
  Object.entries(require('./packages/ui/package.json').exports)
    .filter(([key, to]) => key !== '.' && to.types)
    .map(([key, { types }]) => [
      `^patine-ui${key.slice(1)}$`,
      `<rootDir>/packages/ui/${types.replace('./lib', 'src').replace('.d.ts', '.ts')}`,
    ])
);

module.exports = {
  preset: '@react-native/jest-preset',
  roots: [
    '<rootDir>/packages/ui/src',
    '<rootDir>/packages/icons/src',
    '<rootDir>/packages/mcp/src',
    '<rootDir>/packages/mcp/scripts',
    '<rootDir>/packages/cli/src',
    '<rootDir>/apps/example/src',
  ],
  // They have a setup of their own: jest.html.config.js.
  testPathIgnorePatterns: ['/node_modules/', '\\.html\\.test\\.tsx$'],
  // The website imports the library by its package name; Docusaurus aliases it to the source, so Jest does too.
  // React resolves from the root too: the example app pins its own copy, and hooks there must share the renderer's.
  moduleNameMapper: {
    '^patine-ui$': '<rootDir>/packages/ui/src/index.ts',
    ...SUBPATHS,
    '^@patine-ui/icons$': '<rootDir>/packages/icons/src/index.ts',
    // The library's own imports: `@/core/...` is packages/ui/src/core/...
    '^@/(.*)$': '<rootDir>/packages/ui/src/$1',
    // The web's, which does nothing: the native one reaches for the UI runtime, which a test hasn't got.
    '^\\./installUIRuntimeBindings$': path.join(gestures, 'src/handlers/gestures/installUIRuntimeBindings.web.ts'),
    '^react$': '<rootDir>/node_modules/react',
  },
  // Picks the files of Reanimated and worklets that need no native module.
  resolver: path.join(reanimated, 'jest/resolver.js'),
  setupFiles: [path.join(gestures, 'jestSetup.js'), '<rootDir>/packages/ui/jest.setup.js'],
  // pnpm nests packages under node_modules/.pnpm/<id>/node_modules, which the preset's default pattern doesn't expect.
  transformIgnorePatterns: [
    'node_modules/(?!(\\.pnpm/[^/]+/node_modules/)?((jest-)?react-native(-reanimated|-worklets|-gesture-handler)?|@react-native(-community)?)/)',
  ],
  // A file's first test also pays for loading React Native, which can pass 5s on a busy CI runner.
  testTimeout: 30000,
};
