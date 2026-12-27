// Code a developer is shown imports each name from its component's own subpath (`patine-ui/text`), never from the package root,
// which brings the whole library into the app. The map is read from the source, so a new component needs nothing here.
const path = require('node:path');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');

/** `[subpath, its index.ts]`, from package.json `exports`. */
const entries = () =>
  Object.entries(require('../package.json').exports)
    .filter(([key]) => key !== '.' && key !== './package.json')
    .map(([key, { types }]) => [key.slice(2), path.join(root, types.replace('./lib/', 'src/').replace(/\.d\.ts$/, '.ts'))]);

let names;
/** `Map<exported name, subpath>`. A name two indexes hand on goes to the folder that declares it. */
const subpathsByName = () => {
  if (names) return names;
  const list = entries();
  const program = ts.createProgram(
    list.map(([, file]) => file),
    {
      baseUrl: root,
      paths: { '@/*': ['src/*'] },
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      noEmit: true,
      types: [],
    }
  );
  const checker = program.getTypeChecker();
  names = new Map();
  for (const [subpath, file] of list) {
    const folder = path.dirname(file) + path.sep;
    for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)))) {
      const real = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const own = path.resolve(real.declarations?.[0]?.getSourceFile().fileName ?? src).startsWith(folder);
      if (own || !names.has(symbol.name)) names.set(symbol.name, subpath);
    }
  }
  return names;
};

/** An import or re-export of names from the root, over one line or many, in either quote. */
const ROOT_IMPORT = /^([ \t>]*)(import|export)(\s+type)?\s*\{([^{}]*)\}\s*from\s*(\\?['"])patine-ui\5(;?)/gm;

/** The same code, each name from its subpath. A name with no subpath stays at the root. */
const toSubpaths = (code) =>
  code.replace(ROOT_IMPORT, (whole, indent, verb, type = '', list, quote, semi) => {
    const from = new Map();
    for (const entry of list
      .replace(/\/\/.*/g, '')
      .split(',')
      .map((each) => each.trim())
      .filter(Boolean)) {
      const name = entry.replace(/^type\s+/, '').split(/\s+as\s+/)[0];
      const subpath = subpathsByName().get(name);
      const to = subpath ? `patine-ui/${subpath}` : 'patine-ui';
      from.set(to, [...(from.get(to) ?? []), entry]);
    }
    if (!from.size) return whole;
    return [...from]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([to, entries]) => {
        const one = `${indent}${verb}${type} { ${entries.join(', ')} } from ${quote}${to}${quote}${semi}`;
        if (one.length <= 130) return one;
        return `${indent}${verb}${type} {\n${entries.map((each) => `${indent}  ${each},`).join('\n')}\n${indent}} from ${quote}${to}${quote}${semi}`;
      })
      .join('\n');
  });

/** Whether shown code still takes something from the root. */
const ROOT_USE = /(from\s+|require\(\s*|import\(\s*)\\?['"]patine-ui\\?['"]/;

module.exports = { subpathsByName, toSubpaths, ROOT_USE };
