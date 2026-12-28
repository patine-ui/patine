const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

const { version } = require('../package.json');
const { Failure, UsageError } = require('./errors');
const { planFiles, writeFiles } = require('./files');
const { installCommands, runInstall, usesExpo } = require('./install');
const { findKey, knowsScope, npmAddress, parseKey, removeKey, saveKey } = require('./npmrc');
const {
  findComponents,
  findPackageManager,
  findRoot,
  parseFolder,
  readJson,
  resolveAlias,
  resolveTarget,
  saveComponents,
  toPosix,
} = require('./project');
const { BIN, OWN_TERMINAL, REGISTRY, SCOPE, createRegistry, howToGetKey, parseItemName, parseRegistry } = require('./registry');

const HELP = `Adds Patine Pro pieces and apps to your project.

  ${BIN} login            Check your license key and save it for this computer
  ${BIN} logout           Remove the saved license key from this computer
  ${BIN} add <item...>    Write the items' files and install the packages they need
  ${BIN} list             The items there are

  --yes                 Ask nothing: the usual folder, and files you changed stay yours
  --overwrite           Put our version in place of files you changed. Your changes in them are lost:
                        commit first, and git diff shows what changed
  --dry-run             Show what add would write and install, and do nothing
  --cwd <folder>        Run in another folder
  --key <key>           The license key (or PATINE_KEY)
  --registry <address>  Another registry (or PATINE_REGISTRY)
  --help, --version`;

const OPTIONS = {
  yes: { type: 'boolean', short: 'y' },
  overwrite: { type: 'boolean' },
  'dry-run': { type: 'boolean' },
  cwd: { type: 'string' },
  key: { type: 'string' },
  registry: { type: 'string' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
};

const parse = (argv) => {
  try {
    return parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  } catch (error) {
    throw new UsageError(`${error.message}\nSee \`${BIN} --help\`.`);
  }
};

/** Where the command runs. `root` is undefined outside a project. */
const readProject = ({ cwd = '.' }, io) => {
  const from = path.resolve(io.cwd, cwd);
  if (!fs.existsSync(from)) throw new UsageError(`There is no folder ${from}.`);
  const start = fs.realpathSync(from);
  const root = findRoot(start, io.home);
  const manager = root && findPackageManager(root, io.home);
  return {
    root,
    manager,
    roots: root ? [...new Set([root, manager.workspaceRoot])] : [],
  };
};

const login = async ({ flags, address, project, io }) => {
  const given = flags.key ?? (io.env.PATINE_KEY || io.env.PATINE_LICENSE);
  if (!given && !io.interactive) throw new UsageError(`No license key. ${OWN_TERMINAL}`);
  const key = parseKey(given ?? (await io.ask('Paste your license key (it shows as dots), then press Enter: ', { hidden: true })));
  const { names, ended } = await createRegistry({ address, key, io }).index();
  const { manager } = project;
  const saved = saveKey({ key, registry: address, projectRoot: manager?.workspaceRoot, io });
  io.out(
    ended ? `${ended}\nThe packages your projects already use still install.` : `The key works: ${names.length} items are yours to add.`
  );
  if (saved.shared) {
    io.out(`${saved.user} is in a git repository, so it holds \${PATINE_KEY} and not the key. Set PATINE_KEY in your shell.`);
  } else io.out(`Saved in ${saved.user}, outside the project, so it's never committed.`);
  if (saved.project) io.out(`${saved.project} names the registry and has no key: commit it.`);
  if (manager?.berry)
    io.out(
      [
        "Your Yarn doesn't read .npmrc. Add this to .yarnrc.yml, and set PATINE_KEY in your shell and CI:",
        'npmScopes:',
        `  ${SCOPE.slice(1)}:`,
        `    npmRegistryServer: "${npmAddress(address).slice(0, -1)}"`,
        // biome-ignore lint/suspicious/noTemplateCurlyInString: Yarn expands it
        '    npmAuthToken: "${PATINE_KEY:-}"',
      ].join('\n')
    );
};

const logout = async ({ address, io }) => {
  const { user, removed } = removeKey({ registry: address, io });
  io.out(removed ? `Your license key is no longer in ${user}.` : `There is no license key in ${user}.`);
  if (io.env.PATINE_KEY || io.env.PATINE_LICENSE) io.out('PATINE_KEY or PATINE_LICENSE is still set in your shell, so it is still used.');
};

const keyOf = ({ flags, address, project, io }) => findKey({ flag: flags.key, registry: address, roots: project.roots, io });

const list = async (context) => {
  const { address, io } = context;
  const key = keyOf(context);
  if (!key) throw new Failure(`The list needs a license key. ${howToGetKey(io)}`);
  for (const name of await createRegistry({ address, key, io }).names()) io.out(name);
};

const chooseFolder = async (root, { flags, io }) => {
  const { folder, isNew } = findComponents(root);
  if (!isNew || flags['dry-run']) return folder;
  const usual = toPosix(path.relative(root, folder));
  if (!flags.yes && !io.interactive)
    throw new UsageError(`Pass --yes to write to ${usual}, or name another folder in patine.json: { "components": "…" }`);
  const answer = flags.yes ? '' : await io.ask(`Where do components go? (${usual}) `);
  const chosen = answer ? parseFolder(root, answer) : folder;
  saveComponents(root, chosen);
  return chosen;
};

/** Whether to replace the files that differ. */
const mayOverwrite = async (differing, { flags, io }) => {
  if (!differing.length || flags.overwrite) return true;
  io.out(
    [
      "These files aren't the same as ours: you changed them, or there is a newer version.",
      ...differing.map((file) => `  ${file}`),
      'Replacing puts our version in place of the whole file, so your changes in it are lost. Commit first: git diff then shows what changed.',
    ].join('\n')
  );
  if (flags.yes) return false;
  if (!io.interactive)
    throw new UsageError('Nothing was written. Pass --overwrite to replace them, or --yes to keep them and add the rest.');
  return /^y(es)?$/i.test(await io.ask('Replace them? (y/N) '));
};

/** `3 files, 1,204 lines.` An app is a lot of code to be handed without a word. */
const sizeOf = (files) => {
  const lines = files.reduce((sum, { content }) => sum + content.trimEnd().split('\n').length, 0);
  const count = (number, word) => `${number.toLocaleString('en-US')} ${word}${number === 1 ? '' : 's'}`;
  return `${count(files.length, 'file')}, ${count(lines, 'line')}.`;
};

/** Where an app's root usually is, Expo Router's first. */
const ROOTS = ['src/app/_layout.tsx', 'app/_layout.tsx', 'App.tsx', 'src/App.tsx'];
const isWrap = (step) => step.startsWith('Wrap') && step.includes('GestureHandlerRootView');
const rootFile = (root) => ROOTS.find((file) => fs.existsSync(path.join(root, file)));
const isWrapped = (root) => {
  const file = rootFile(root);
  return Boolean(file) && /<GestureHandlerRootView[\s\S]*<PatineProvider/.test(fs.readFileSync(path.join(root, file), 'utf8'));
};

/** The two wrappers of https://patine.dev/docs/pro/installation, to paste. */
const wrapFor = (root) => `Once per app, around everything ${rootFile(root) ? `in ${rootFile(root)}` : "in your app's root"}:

import { PatineProvider } from 'patine-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

<GestureHandlerRootView style={{ flex: 1 }}>
  <PatineProvider>
    {/* what is there now */}
  </PatineProvider>
</GestureHandlerRootView>`;

/** What an import from the components folder starts with: "@/components", or what the project's own "@/" makes of the folder. */
const importsFrom = (root, components) => {
  const base = resolveAlias(root, '@/');
  const inside = base && toPosix(path.relative(base, components));
  if (inside === undefined) return '@/components';
  return inside.startsWith('..') ? `./${toPosix(path.relative(root, components))}` : `@/${inside}`;
};

/** An item's smallest example, from the registry, with its imports from where the files landed. */
const useOf = ({ code, page }, from) => `Then use it:\n\n${code.replaceAll("'@/components/", `'${from}/`)}\n\nMore on its page: ${page}`;

const add = async (context) => {
  const { flags, names, address, project, io } = context;
  const { root, manager, roots } = project;
  if (!names.length) throw new UsageError(`Say which items: \`${BIN} add receipt\`. \`${BIN} list\` shows them all.`);
  const wanted = names.map(parseItemName);
  if (!root) throw new UsageError('There is no package.json here. Run this in your project, or pass --cwd.');
  // Without a key too: the registry gives the free pieces to anyone, and says no to the rest before anything is written.
  const key = keyOf(context);
  const items = await createRegistry({ address, key, io }).itemsWithNeeds(wanted);
  const show = (file) => toPosix(path.relative(root, file));

  // Everything that can be refused is refused before the first question and the first write.
  const commands = installCommands({
    dependencies: items.flatMap(({ dependencies, meta }) => [...(meta?.native ?? []), ...dependencies]),
    manifest: readJson(path.join(root, 'package.json')),
    manager,
    root,
    home: io.home,
  });
  const place = (folder) =>
    items.flatMap((item) =>
      item.files.map(({ target, content }) => ({
        file: resolveTarget(target, { root, components: folder }),
        content,
      }))
    );
  place(root);
  const isPrivate = commands.flat().some((arg) => arg.startsWith(`${SCOPE}/`));
  // Its files would land and the install after them fail, in a dry run's plan as well.
  if (isPrivate && !key) {
    const their = items.filter(({ dependencies }) => dependencies.some((each) => each.startsWith(`${SCOPE}/`))).map(({ name }) => name);
    throw new Failure(
      `${their.join(', ')}: free, but built on a ${SCOPE} package that still needs a license key. Nothing was written. ${howToGetKey(io)}`
    );
  }
  if (isPrivate && !flags['dry-run'] && !knowsScope({ roots, berry: manager.berry, io }))
    throw new Failure(
      `${manager.name} doesn't know where ${SCOPE} packages come from. ${manager.berry ? `Add the lines \`${BIN} login\` prints to .yarnrc.yml` : `Run \`${BIN} login\` here once`}, then add again.`
    );

  const components = await chooseFolder(root, context);
  const plan = planFiles(place(components));
  const differing = plan.filter(({ state }) => state === 'differs');

  if (flags['dry-run']) {
    const words = { new: 'write', same: 'same', differs: flags.overwrite ? 'replace' : 'differs' };
    for (const { file, state } of plan) io.out(`${words[state].padEnd(8)}${show(file)}`);
    for (const command of commands) io.out(`${'run'.padEnd(8)}${command.join(' ')}`);
    io.out('Dry run: nothing was written or installed.');
    return;
  }

  const sure = plan.filter(({ state }) => state === 'new' || (state === 'differs' && flags.overwrite));
  if (sure.length) io.out(`To write: ${sizeOf(sure)}`);
  const overwrite = await mayOverwrite(
    differing.map(({ file }) => show(file)),
    context
  );
  const writing = plan.filter(({ state }) => state === 'new' || (state === 'differs' && overwrite));
  writeFiles(writing, show);
  const same = plan.length - writing.length - (overwrite ? 0 : differing.length);
  const counts = [`${writing.length} written`, same && `${same} already there`, !overwrite && `${differing.length} kept as yours`];
  io.out(`${items.map(({ name }) => name).join(', ')}: ${counts.filter(Boolean).join(', ')}.`);
  if (overwrite && differing.length) io.out(`What changed in them: git diff ${differing.map(({ file }) => show(file)).join(' ')}`);
  for (const command of commands) runInstall(command, root, io);
  const isExpo = usesExpo(readJson(path.join(root, 'package.json')));
  const asked = items.flatMap(({ docs, meta }) => meta?.next ?? docs ?? []);
  const wraps = asked.some(isWrap);
  const steps = new Set(asked.filter((step) => !isWrap(step) && !(isExpo && step.startsWith('Without Expo'))));
  if (!resolveAlias(root, '@/components'))
    steps.add(
      'tsconfig.json has no path for "@/", which our examples import from: add "@/*" to its "paths", or import the files by their own path.'
    );
  if (steps.size) io.out(["\nWhat is left to do, if you haven't yet:", ...[...steps].map((step) => `  - ${step}`)].join('\n'));
  if (wraps && !isWrapped(root)) io.out(`\n${wrapFor(root)}`);
  for (const { name, meta } of items) if (meta?.use && wanted.includes(name)) io.out(`\n${useOf(meta.use, importsFrom(root, components))}`);
};

const COMMANDS = {
  login,
  logout,
  add,
  list,
};

/** Runs one command and returns the exit code: 0 done, 1 failed, 2 used wrongly. */
const run = async (argv, io) => {
  try {
    const { values: flags, positionals } = parse(argv);
    const [name, ...names] = positionals;
    if (flags.version) io.out(version);
    else if (flags.help) io.out(HELP);
    else if (!Object.hasOwn(COMMANDS, name ?? '')) throw new UsageError(name ? `There is no command "${name}".\n\n${HELP}` : HELP);
    else {
      const address = parseRegistry(flags.registry ?? (io.env.PATINE_REGISTRY || REGISTRY));
      await COMMANDS[name]({ flags, names, address, project: readProject(flags, io), io });
    }
    return 0;
  } catch (error) {
    io.error(error instanceof Failure || error.code ? error.message : (error.stack ?? String(error)));
    return error instanceof Failure ? error.code : 1;
  }
};

module.exports = { run };
