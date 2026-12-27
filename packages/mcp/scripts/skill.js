// Writes what the skill knows of the library: skills/patine-react-native-ui/references/, one file per component folder with
// every prop and its values, read from the library's types, and pro.md, from src/pro.json. Nobody edits those by hand. Run it after a
// component, a prop, a piece or a screen changes (`pro` runs it too):
//
//   pnpm --filter @patine-ui/mcp skill
//
// src/skill.test.js fails when a name in them is missing or no longer in the library. The rules, in SKILL.md, are written by hand.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const { toSubpaths } = require('../../ui/scripts/subpaths');

const REPO = path.join(__dirname, '../../..');
const UI = path.join(REPO, 'packages/ui');
const UI_SRC = path.join(UI, 'src');
const REFERENCES = path.join(REPO, 'skills/patine-react-native-ui/references');
/** The site's sheet for assistants without the skill, in the private repo: absent for contributors. */
const SHEET = path.join(REPO, 'private/docs/docs/resources/ai.mdx');
const SHEET_BLOCK = /(\{\/\* components:start[^\n]*\*\/\}\n)[\s\S]*?(\{\/\* components:end \*\/\})/;

/** What every component takes, said once in SKILL.md. */
const SHARED = new Set(['theme', 'style', 'styles', 'testID', 'children', 'ref', 'key', 'id', 'dir']);
const NOT_DEFINED = /(?:Props|Styles|Labels|Theme|Style|Slot)$|^(?:DeepPartial|NoInferValue|ValueOf|Locale)$/;
const MAX_TYPE_CHARS = 700;
/** A longer set of names (the theme's colours) goes by its own name in the props, and is written once under Types. */
const MAX_VALUES = 12;

const HEAD = '<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->';

const inUi = (node) => Boolean(node) && path.normalize(node.getSourceFile().fileName).startsWith(UI_SRC + path.sep);
const oneLine = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')
    .replace(/\s+/g, ' ')
    .replace(/= \| /, '= ')
    .replace(/; \}/g, ' }')
    .trim();

const createProgram = () => {
  const { config } = ts.readConfigFile(path.join(UI, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent({ ...config, include: ['src/index.ts'] }, ts.sys, UI);
  return ts.createProgram([path.join(UI_SRC, 'index.ts')], { ...options, types: [] });
};

/** The props of a component, with those only one of its modes takes: a calendar's range has other ones than its single day. */
const propsOf = (checker, type) => {
  const found = new Map();
  for (const mode of type.isUnion() ? type.types : [type])
    for (const prop of checker.getPropertiesOfType(mode)) found.set(prop.name, [...(found.get(prop.name) ?? []), prop]);
  return found;
};

const writtenType = (checker, prop, node) => {
  const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, node));
  const members = type.isUnion() ? type.types : [type];
  if (members.length <= MAX_VALUES && members.every((each) => each.isStringLiteral() || each.isNumberLiteral()))
    return members.map((each) => JSON.stringify(each.value).replaceAll('"', "'")).join(' | ');
  const declared = prop.valueDeclaration?.type ?? prop.declarations?.[0]?.type;
  return declared ? oneLine(declared.getText()) : checker.typeToString(type);
};

/** The type as an agent writes it: a set of names spelled out, else what the source says. */
const typeOf = (checker, props, node) => [...new Set(props.map((prop) => writtenType(checker, prop, node)))].join(' | ');

/** A type's own code, or its values where the code only points at them: `keyof Theme['spacing']`. */
const writtenAlias = (checker, node) => {
  const code = oneLine(node.getText().replace(/^export /, ''));
  if (!ts.isTypeAliasDeclaration(node) || node.typeParameters || !/\b(?:keyof|typeof|ValueOf)\b/.test(code)) return code;
  const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias;
  return `type ${node.name.text} = ${checker.typeToString(checker.getTypeAtLocation(node), undefined, flags).replaceAll('"', "'")};`;
};

/** Every component folder's components, with the props the library declares for each. */
const readComponents = (program = createProgram()) => {
  const checker = program.getTypeChecker();
  const folders = Object.keys(require(path.join(UI, 'package.json')).exports);
  const files = program.getSourceFiles().filter(inUi);
  const root = files.find(({ fileName }) => path.relative(UI_SRC, fileName) === 'index.ts');
  const rootNames = new Set(checker.getExportsOfModule(checker.getSymbolAtLocation(root)).map(({ name }) => name));
  return files
    .filter(({ fileName }) => /^[a-z]+\/[a-z]+\/index\.ts$/.test(path.relative(UI_SRC, fileName)))
    .map((file) => {
      const [category, folder] = path.relative(UI_SRC, file.fileName).split(path.sep);
      const types = new Map();
      const addTypes = (text) => {
        for (const [name] of text.replace(/'[^']*'/g, '').matchAll(/\b[A-Z]\w+/g)) {
          if (types.has(name) || NOT_DEFINED.test(name)) continue;
          const node = files
            .flatMap(({ statements }) => statements)
            .find((each) => (ts.isInterfaceDeclaration(each) || ts.isTypeAliasDeclaration(each)) && each.name.text === name);
          const code = node && writtenAlias(checker, node);
          if (!code || code.length > MAX_TYPE_CHARS || /typeof /.test(code)) continue;
          types.set(name, code);
          addTypes(code);
        }
      };
      const exported = checker
        .getExportsOfModule(checker.getSymbolAtLocation(file))
        .map((symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol));
      const functions = exported
        .filter(({ name, valueDeclaration }) => valueDeclaration && /^[a-z]/.test(name))
        .flatMap((symbol) => {
          const type = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration);
          const { NoTruncation, WriteArrowStyleSignature } = ts.TypeFormatFlags;
          const members = checker.getPropertiesOfType(type).filter(({ declarations }) => declarations?.some(inUi));
          const written = (each) =>
            oneLine(
              checker.typeToString(
                checker.getTypeOfSymbolAtLocation(each, symbol.valueDeclaration),
                undefined,
                NoTruncation | WriteArrowStyleSignature
              )
            );
          const [call] = type.getCallSignatures();
          return [
            `${symbol.name}: ${call ? checker.signatureToString(call, undefined, NoTruncation | WriteArrowStyleSignature) : written(symbol)}`,
            ...(call ? members.map((each) => `${symbol.name}.${each.name}: ${written(each)}`) : []),
          ];
        });
      const components = exported
        .filter(({ name, valueDeclaration }) => valueDeclaration && /^[A-Z][a-z]\w*$|^[A-Z][A-Z]+[a-z]\w*$|^[A-Z][a-z]?$/.test(name))
        .flatMap((symbol) => {
          const node = symbol.valueDeclaration;
          const signature = checker.getTypeOfSymbolAtLocation(symbol, node).getCallSignatures().at(-1);
          const param = signature?.parameters[0];
          if (!signature) return [];
          const props = param ? propsOf(checker, checker.getTypeOfSymbolAtLocation(param, node)) : new Map();
          return {
            name: symbol.name,
            props: [...props]
              .filter(([name, modes]) => !SHARED.has(name) && modes.some(({ declarations }) => declarations?.some(inUi)))
              .map(([name, modes]) => ({
                name: /^[\w$]+$/.test(name) ? name : `'${name}'`,
                required: modes.every(({ flags }) => !(flags & ts.SymbolFlags.Optional)),
                type: typeOf(checker, modes, node),
              }))
              .sort((a, b) => Number(b.required) - Number(a.required)),
          };
        });
      for (const { props } of components) for (const { type } of props) addTypes(type);
      for (const code of functions) addTypes(code);
      const own = new Set(exported.map(({ name }) => name));
      const elsewhere = [...types.keys()].filter((name) => !own.has(name) && rootNames.has(name));
      return {
        category,
        folder,
        components,
        functions,
        types: [...types.values()],
        elsewhere,
      };
    })
    .filter(({ folder, components }) => components.length > 0 && folders.includes(`./${folder}`));
};

const propOf = ({ name, required, type }) => `${name}${required ? '' : '?'}: ${type}`;

const folderOf = ({ folder, components, functions, types, elsewhere }) =>
  [
    HEAD,
    `# patine-ui/${folder}`,
    ...components.map(({ name, props }) => `**${name}**${props.length > 0 ? `\n\`\`\`ts\n${props.map(propOf).join('\n')}\n\`\`\`` : ''}`),
    ...(functions.length > 0 ? [`Functions\n\`\`\`ts\n${functions.join('\n')}\n\`\`\``] : []),
    ...(elsewhere.length > 0
      ? [toSubpaths(`Import these types from their own path:\n\`\`\`ts\nimport type { ${elsewhere.join(', ')} } from 'patine-ui';\n\`\`\``)]
      : []),
    ...(types.length > 0 ? [`Types\n\`\`\`ts\n${types.join('\n')}\n\`\`\``] : []),
  ].join('\n\n');

/** The index: what there is, in which file, at which path. */
const indexOf = (folders) =>
  [...new Set(folders.map(({ category }) => category))]
    .map((category) => {
      const own = folders.filter((each) => each.category === category);
      return `**${category}**\n${own.map(({ folder, components }) => `- ${folder}: ${components.map(({ name }) => name).join(', ')}`).join('\n')}`;
    })
    .join('\n\n');

const proOf = ({ pages }) => {
  const group = (title, kept) =>
    kept.length > 0
      ? `## ${title}\n\n${kept
          .map(
            ({ item, name, description, exports, needs, free }) =>
              `- **${name}** \`${item}\`${free ? ' (free)' : ''}: ${description} Exports ${exports.join(', ')}.${needs.length > 0 ? ` Needs ${needs.join(', ')}.` : ''}`
          )
          .join('\n')}`
      : '';
  return [
    HEAD,
    '# Patine Pro items',
    `None of these is in \`patine-ui\`. \`npx @patine-ui/cli add <item>\` writes \`components/patine/<item>.tsx\`, and the import is \`import { WalletStack } from '@/components/patine/wallet-stack'\`. An item's props and rules: \`get_component_docs\`, or https://patine.dev/signature/<slug>.md.`,
    ...['signature piece', 'block', 'app'].map((kind) =>
      group(
        { 'signature piece': 'Signature pieces', block: 'Blocks', app: 'Apps' }[kind],
        pages.filter(({ category }) => category === kind)
      )
    ),
  ]
    .filter(Boolean)
    .join('\n\n');
};

/** Every reference file and its text. */
const buildReferences = (folders) => ({
  'index.md': `${HEAD}\n\n# Components\n\nBy kind: the import path, then what it exports. The props are in \`<path>.md\` beside this file.\n\n${indexOf(folders)}\n`,
  ...Object.fromEntries(folders.map((each) => [`${each.folder}.md`, `${folderOf(each)}\n`])),
  'pro.md': `${proOf(require('../src/pro.json'))}\n`,
});

const main = () => {
  const folders = readComponents();
  const files = buildReferences(folders);
  fs.rmSync(REFERENCES, { recursive: true, force: true });
  fs.mkdirSync(REFERENCES, { recursive: true });
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(REFERENCES, name), text);
  const sheet = fs.existsSync(SHEET) && fs.readFileSync(SHEET, 'utf8');
  if (sheet && SHEET_BLOCK.test(sheet))
    fs.writeFileSync(
      SHEET,
      sheet.replace(SHEET_BLOCK, (_, start, end) => `${start}\n${indexOf(folders)}\n\n${end}`)
    );
  process.stdout.write(`${folders.length} component folders written to ${path.relative(REPO, REFERENCES)}.\n`);
};

if (require.main === module) main();

module.exports = {
  REFERENCES,
  readComponents,
};
