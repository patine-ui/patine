// Writes src/pro.json: what only Patine Pro has (its signature pieces, its screens and the icons beyond the free set), so
// search can point agents at it. Nothing here imports Pro at runtime. Run it on a machine that has the private repo:
//   node scripts/pro.js [path/to/private]   default: ../../private from this package
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');

const PACKAGE = path.join(__dirname, '..');
const REPO = path.join(PACKAGE, '..', '..');
const OUT = path.join(PACKAGE, 'src', 'pro.json');
const FREE_ICONS = require('../../icons/scripts/free-icons.json');
const SITE = 'https://patine.dev';

/** What a constants module of the docs site exports. Its imports are types only, so it runs by itself. */
const readConstants = (file) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const exported = {};
  new Function('exports', outputText)(exported);
  return exported;
};

/** The paid signature pieces and the screens, each with its page. */
const readPages = (docs) => [
  ...readConstants(path.join(docs, 'signature/pieces.constants.ts'))
    .PIECES.filter((piece) => !piece.free)
    .map((piece) => ({
      name: piece.title,
      category: 'signature piece',
      tags: piece.query,
      description: piece.line,
      url: `${SITE}/signature/${piece.slug}`,
    })),
  ...readConstants(path.join(docs, 'screens-site/screens.constants.ts')).SCREENS.map((screen) => ({
    name: screen.name,
    category: 'screen',
    tags: screen.title,
    description: screen.line,
    url: `${SITE}/screens/${screen.slug}`,
  })),
];

const main = () => {
  const root = path.resolve(process.argv[2] ?? path.join(REPO, 'private'));
  const free = new Set(FREE_ICONS);
  const { readIcons } = require(path.join(root, 'pro', 'scripts', 'icons.js'));
  const icons = readIcons()
    .icons.filter((icon) => !free.has(icon.glyph.name))
    .map((icon) => ({
      name: icon.glyph.name,
      ...icon.meta,
    }));
  const pages = readPages(path.join(root, 'docs', 'src'));
  fs.writeFileSync(OUT, `${JSON.stringify({ pages, icons })}\n`);
  execFileSync(path.join(REPO, 'node_modules', '.bin', 'biome'), ['check', '--write', OUT], {
    cwd: REPO,
    stdio: 'ignore',
  });
  process.stdout.write(`${pages.length} Pro pages, ${icons.length} Pro icons written.\n`);
};

main();
