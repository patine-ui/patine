// `patine-ui/babel` through Babel itself.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const { FILE, text } = require('../scripts/babel-names');
const { subpathsByName } = require('../scripts/subpaths');

const MODULES = path.join(__dirname, '../../../node_modules/.pnpm/node_modules');
const { transformSync } = require(path.join(MODULES, '@babel/core'));
const TYPESCRIPT = require.resolve(path.join(MODULES, '@babel/preset-typescript'));
const WORKLETS = require.resolve('react-native-worklets/plugin', { paths: [path.dirname(require.resolve('react-native-reanimated'))] });
const PATINE = require.resolve('../babel');

const run = (code, plugins = [PATINE], presets = []) =>
  transformSync(code, {
    babelrc: false,
    configFile: false,
    filename: '/app/App.tsx',
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins,
    presets,
  }).code;

describe('patine-ui/babel', () => {
  it('moves each name to its subpath, several of one subpath as one import', () => {
    expect(run("import { Button, Card, toast, CardTitle } from 'patine-ui';")).toBe(
      'import { Button } from "patine-ui/button";\nimport { Card, CardTitle } from "patine-ui/card";\nimport { toast } from "patine-ui/toast";'
    );
  });

  it('keeps aliases, inline types and the names it cannot place', () => {
    const used = "import { Button as B, type ButtonProps, Gone, constructor } from 'patine-ui';\nexport const a = [B, Gone, constructor];";
    expect(run(used, [PATINE], [TYPESCRIPT])).toContain(
      'import { Button as B } from "patine-ui/button";\nimport { Gone, constructor } from "patine-ui";'
    );
    // With `verbatimModuleSyntax` an import left empty would still load the whole root.
    const kept = run("import { Button, type ButtonProps } from 'patine-ui';", [PATINE], [[TYPESCRIPT, { onlyRemoveTypeImports: true }]]);
    expect(kept).toBe('import { Button } from "patine-ui/button";');
  });

  it.each([
    "import type { ButtonProps } from 'patine-ui';",
    "import * as Patine from 'patine-ui';",
    "import 'patine-ui';",
    "import { Gone } from 'patine-ui';",
    "import { Button } from 'patine-ui/button';",
    "import { Button } from 'another';",
    "export * from 'patine-ui';",
    "export * as patine from 'patine-ui';",
    "export type { ButtonProps } from 'patine-ui';",
  ])('leaves %s', (code) => {
    expect(run(code, [PATINE], [])).toBe(run(code, [], []));
  });

  it('moves a re-export too', () => {
    expect(run("export { Button, Card as Panel, Gone } from 'patine-ui';")).toBe(
      'export { Button } from "patine-ui/button";\nexport { Card as Panel } from "patine-ui/card";\nexport { Gone } from "patine-ui";'
    );
  });

  it('leaves a TypeScript file whole: a type used as one still goes', () => {
    const code = "import { Button, Theme } from 'patine-ui';\nexport const a = (t: Theme) => <Button />;";
    const out = run(code, [PATINE], [[TYPESCRIPT, { isTSX: true, allExtensions: true }]]);
    expect(out).toContain('from "patine-ui/button"');
    expect(out).not.toContain('Theme');
  });

  it.each([
    ['before', [PATINE, WORKLETS]],
    ['after', [WORKLETS, PATINE]],
  ])('works with the worklets plugin %s it', (_order, plugins) => {
    const code = "import { spring } from 'patine-ui';\nexport const move = (to) => {\n  'worklet';\n  return spring(to);\n};";
    const out = run(code, plugins);
    expect(out).toMatch(/from "patine-ui\/core"/);
    expect(out).not.toMatch(/from "patine-ui"/);
    expect(out).toMatch(/__closure = \[spring\]/);
  });

  it('has a map that is up to date', () => {
    expect(fs.readFileSync(FILE, 'utf8')).toBe(text());
  });

  it('places every name the root exports', () => {
    const entry = path.join(__dirname, 'index.ts');
    const program = ts.createProgram([entry], {
      baseUrl: path.join(__dirname, '..'),
      paths: { '@/*': ['src/*'] },
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      types: [],
    });
    const checker = program.getTypeChecker();
    const root = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)));
    expect(root.length).toBeGreaterThan(500);
    expect(root.map(({ name }) => name).filter((name) => !subpathsByName().has(name))).toEqual([]);
  });
});
