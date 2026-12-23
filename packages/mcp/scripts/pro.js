// Writes src/pro.json: what only Patine Pro has (its pieces, blocks and screens, and the icons beyond the free set), so search can
// point agents at it with the exact item, import and packages. Nothing here imports Pro at runtime. Run it on a machine that has the
// private repo, then the skill is written again from it:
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
/** Every app has these, and the CLI installs Patine's own with the item. */
const NOT_NEEDED = /^(react|react-native|patine-ui|@patine-ui\/.+)(\/|$)/;

/**
 * Where each kind lives: its folder in pro/src, and the constants of the site that list it. A folder without a page there isn't
 * announced yet, so it's left out and named in the output. Blocks have no pages yet: their list is read from the day it's there.
 */
const KINDS = [
  { category: 'signature piece', folder: 'signature', at: 'signature', list: 'signature/pieces.constants.ts', name: 'PIECES' },
  { category: 'block', folder: 'blocks', at: 'blocks', list: 'blocks/blocks.constants.ts', name: 'BLOCKS' },
  { category: 'screen', folder: 'screens', at: 'screens', list: 'screens-site/screens.constants.ts', name: 'SCREENS' },
];

/** What a constants module of the docs site exports, with the constants it puts together from files beside it. */
const readConstants = (file) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const exported = {};
  new Function('exports', 'require', outputText)(exported, (from) => readConstants(`${path.join(path.dirname(file), from)}.ts`));
  return exported;
};

const ENDS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];

/** The npm packages a file of Pro's needs, itself or through another file of Pro's. Type imports are gone when it runs. */
const packagesOf = (pro, file, seen = new Set()) => {
  if (seen.has(file)) return [];
  seen.add(file);
  // `import … from '…'`, and `import('…')`, which is how a piece loads Skia.
  const imports = fs.readFileSync(file, 'utf8').matchAll(/(?:(?:import|export) (?!type )[^;]*?from |import\(\s*)'([^']+)'/g);
  return [...imports].flatMap(([, from]) => {
    const at = from.startsWith('@pro/') ? path.join(pro, from.slice(5)) : from.startsWith('.') && path.join(path.dirname(file), from);
    if (!at) return [from.startsWith('@') ? from.split('/').slice(0, 2).join('/') : from.split('/')[0]];
    const next = ENDS.map((end) => at + end).find((each) => fs.statSync(each, { throwIfNoEntry: false })?.isFile());
    return next ? packagesOf(pro, next, seen) : [];
  });
};

/** The components an item's index exports, the one it's named after first. */
const componentsOf = (index) => {
  const all = [...fs.readFileSync(index, 'utf8').matchAll(/^export \{([^}]*)\} from '([^']+)'/gm)].flatMap(([, names, from]) =>
    names.split(',').map((name) => ({
      name: name.trim(),
      nested: from.split('/').length > 2,
    }))
  );
  return all
    .filter(({ name }) => /^[A-Z][A-Za-z]*[a-z][A-Za-z]*$/.test(name))
    .sort((a, b) => Number(a.nested) - Number(b.nested))
    .map(({ name }) => name);
};

/** What each kind holds, and the finished-looking folders that have no page yet. */
const readPages = (root) => {
  const pro = path.join(root, 'pro/src');
  const pages = [];
  const unlisted = [];
  for (const { category, folder, at, list, name } of KINDS) {
    const constants = path.join(root, 'docs/src', list);
    const listed = fs.existsSync(constants) ? readConstants(constants)[name] : [];
    const items = new Set();
    for (const entry of listed) {
      const item = entry.folder ?? entry.key;
      const index = path.join(pro, folder, item, 'index.ts');
      if (!fs.existsSync(index)) throw new Error(`${list} lists "${entry.slug}", and there is no ${path.relative(root, index)}`);
      items.add(item);
      const exported = componentsOf(index);
      const main = (each) => each.toLowerCase() === item.replaceAll('-', '') || /Screen$/.test(each);
      pages.push({
        name: entry.title && category !== 'screen' ? entry.title : entry.name,
        item,
        category,
        ...(entry.free && { free: true }),
        tags: entry.query ?? entry.title,
        description: entry.line,
        exports: [...exported].sort((a, b) => Number(main(b)) - Number(main(a))),
        needs: [...new Set(packagesOf(pro, index))].filter((each) => !NOT_NEEDED.test(each)).sort(),
        url: `${SITE}/${at}/${entry.slug}`,
      });
    }
    const all = fs.existsSync(path.join(pro, folder)) ? fs.readdirSync(path.join(pro, folder)) : [];
    const shared = new Set(['kit', 'shared', 'shell']);
    unlisted.push(
      ...all
        .filter((each) => !items.has(each) && !shared.has(each) && fs.existsSync(path.join(pro, folder, each, 'index.ts')))
        .map((each) => `${folder}/${each}`)
    );
  }
  return {
    pages,
    unlisted,
  };
};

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
  const { pages, unlisted } = readPages(root);
  fs.writeFileSync(OUT, `${JSON.stringify({ pages, icons })}\n`);
  execFileSync(path.join(REPO, 'node_modules', '.bin', 'biome'), ['check', '--write', OUT], {
    cwd: REPO,
    stdio: 'ignore',
  });
  process.stdout.write(`${pages.length} Pro pages, ${icons.length} Pro icons written.\n`);
  if (unlisted.length > 0) process.stdout.write(`Left out, because the site has no page for them yet: ${unlisted.join(', ')}.\n`);
};

main();
