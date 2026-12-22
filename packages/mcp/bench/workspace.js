// An app on this repo's source: what the benchmark's answers and the tests of `check` are read against. Nothing to build first.
const path = require('node:path');

const REPO = path.resolve(__dirname, '../../..');
const UI = path.join(REPO, 'packages/ui');

/** Every import path patine-ui opens, on its source: `patine-ui/date` is packages/ui/src/pickers/date/index.ts. */
const librarySource = () =>
  Object.fromEntries(
    Object.entries(require(path.join(UI, 'package.json')).exports)
      .filter(([, target]) => typeof target === 'object' && target.types)
      .map(([key, target]) => [`patine-ui${key.slice(1)}`, path.join(UI, target.types.replace('./lib/', './src/').replace('.d.ts', '.ts'))])
  );

const tsconfig = () => ({
  compilerOptions: {
    jsx: 'react-jsx',
    module: 'esnext',
    moduleResolution: 'bundler',
    target: 'es2022',
    lib: ['es2022'],
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
    paths: {
      ...Object.fromEntries(Object.entries(librarySource()).map(([name, file]) => [name, [file]])),
      '@patine-ui/icons': [path.join(REPO, 'packages/icons/src/index.ts')],
      // The library's own imports. An app's `@/components/…` finds nothing there, as in an app without the file.
      '@/*': [path.join(UI, 'src/*')],
      react: [path.join(REPO, 'node_modules/@types/react')],
      'react/*': [path.join(REPO, 'node_modules/@types/react/*')],
      'react-native': [path.join(REPO, 'node_modules/react-native/types_generated/index.d.ts')],
      'react-native-svg': [path.join(REPO, 'packages/icons/node_modules/react-native-svg')],
    },
  },
});

module.exports = {
  REPO,
  librarySource,
  tsconfig,
};
