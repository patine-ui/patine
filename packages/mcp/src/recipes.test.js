const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createElement } = require('react');
const { render } = require('@testing-library/react-native');
const { PatineProvider } = require('patine-ui');
const { Dimensions } = require('react-native');
const ts = require('typescript');

const { check } = require('./check');
const { FOLDER, RECIPES, findRecipe, recipeAnswer } = require('./recipes');
const { REPO, tsconfig } = require('../bench/workspace');

// The example app has a copy of its own, and only the library's is set up for tests.
jest.mock('react-native-gesture-handler', () => jest.requireActual('../../ui/node_modules/react-native-gesture-handler'));
jest.mock(
  'react-native-safe-area-context',
  () => require('../../../apps/example/node_modules/react-native-safe-area-context/jest/mock').default,
  {
    virtual: true,
  }
);

const SAFE_AREA = path.join(REPO, 'apps/example/node_modules/react-native-safe-area-context');
const GESTURES = path.join(REPO, 'packages/ui/node_modules/react-native-gesture-handler');
const keys = RECIPES.map(({ key }) => key);

/** The recipes in an app of their own, as an agent would leave them. */
const writeApp = () => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-recipes-')));
  const config = tsconfig();
  Object.assign(config.compilerOptions.paths, {
    'react-native-safe-area-context': [SAFE_AREA],
    'react-native-gesture-handler': [GESTURES],
  });
  fs.writeFileSync(path.join(root, 'tsconfig.json'), JSON.stringify(config));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ dependencies: { expo: '*', 'patine-ui': '*' } }));
  for (const key of keys) fs.copyFileSync(path.join(FOLDER, `${key}.tsx`), path.join(root, `${key}.tsx`));
  return root;
};

describe('the recipes', () => {
  let root;
  beforeAll(() => {
    root = writeApp();
  });
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  it('has a file for each, and lists each file', () => {
    expect(fs.readdirSync(FOLDER).sort()).toEqual(keys.map((key) => `${key}.tsx`).sort());
  });

  it('finds nothing wrong in them, warnings included', () => {
    // The app mounts the Toaster, as the root of a real one does.
    expect(check([], root).problems).toEqual([]);
  }, 120_000);

  it('type checks', () => {
    const { config } = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
    const program = ts.createProgram(
      keys.map((key) => path.join(root, `${key}.tsx`)),
      options
    );
    const problems = keys.flatMap((key) =>
      program
        .getSemanticDiagnostics(program.getSourceFile(path.join(root, `${key}.tsx`)))
        .map(({ messageText }) => `${key}: ${ts.flattenDiagnosticMessageText(messageText, '\n')}`)
    );
    expect(problems).toEqual([]);
  }, 120_000);

  describe.each([
    ['a phone', 390, 844],
    ['a desktop', 1440, 900],
  ])('on %s', (_name, width, height) => {
    beforeAll(() => {
      const size = { width, height, scale: 2, fontScale: 1 };
      Dimensions.set({ window: size, screen: size });
    });

    it.each(keys)('draws in light and dark: %s', async (key) => {
      const Screen = require(path.join(FOLDER, `${key}.tsx`)).default;
      for (const colorScheme of ['light', 'dark']) {
        const screen = await render(createElement(PatineProvider, { colorScheme }, createElement(Screen, { scheme: 'auto' })));
        expect(screen.toJSON()).not.toBeNull();
        await screen.unmount();
      }
    });
  });
});

describe('findRecipe', () => {
  it.each([
    ['settings', 'settings'],
    ['Log in page', 'sign-in'],
    ['a todo list', 'list'],
    ['subscription screen', 'paywall'],
    ['support chat', 'chat'],
    ['workout stats', 'dashboard'],
    ['book a table', 'booking'],
    ['doctor appointment', 'booking'],
  ])('knows "%s"', (asked, key) => expect(findRecipe(asked).key).toBe(key));

  it('says nothing rather than something wrong', () => {
    expect(findRecipe('a spaceship')).toBeNull();
    expect(findRecipe(undefined)).toBeNull();
  });
});

it('fits a context window', () => {
  for (const recipe of RECIPES) expect(recipeAnswer(recipe).length).toBeLessThan(8500);
});
