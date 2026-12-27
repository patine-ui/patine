const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const root = path.resolve(__dirname, '../..');
const lib = path.join(root, 'packages/ui');
const icons = path.join(root, 'packages/icons');
const pkg = require('../../packages/ui/package.json');
const config = getDefaultConfig(__dirname);
const singletons = ['react', 'react-native', 'react-dom', 'react-native-web', 'react-native-svg'];

config.watchFolders = [root];

// The package name and every subpath, on the source: from lib/ a subpath would be a second copy of the library.
const LIBRARY = Object.fromEntries(
  Object.entries(pkg.exports)
    .filter(([, to]) => to.types)
    .map(([key, to]) => [`${pkg.name}${key.slice(1)}`, path.join(lib, to.types.replace('./lib/', 'src/').replace('.d.ts', '.ts'))])
);

// Import the library and its icons by their package names, straight from src/, like a real consumer would.
// Singletons resolve from this app so src/ never loads the root's dev copy of react.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (Object.hasOwn(LIBRARY, moduleName))
    return {
      type: 'sourceFile',
      filePath: LIBRARY[moduleName],
    };
  if (moduleName === require('../../packages/icons/package.json').name)
    return {
      type: 'sourceFile',
      filePath: path.join(icons, 'src/index.ts'),
    };
  // The library's own imports: `@/core/...` is packages/ui/src/core/...
  if (moduleName.startsWith('@/')) return context.resolveRequest(context, path.join(lib, 'src', moduleName.slice(2)), platform);
  const isSingleton = singletons.some((name) => moduleName === name || moduleName.startsWith(`${name}/`));
  const ctx = isSingleton ? { ...context, originModulePath: path.join(__dirname, 'index.tsx') } : context;
  return ctx.resolveRequest(ctx, moduleName, platform);
};

module.exports = config;
