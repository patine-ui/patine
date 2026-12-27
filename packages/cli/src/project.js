// The project the command runs in: its root, its package manager and where its components live.
const fs = require('node:fs');
const path = require('node:path');

const { Failure, UsageError } = require('./errors');

const CONFIG = 'patine.json';
const LOCKFILES = {
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'package-lock.json': 'npm',
};

const toPosix = (file) => file.split(path.sep).join('/');

/** JSON as tsconfig.json has it: comments and trailing commas, but not inside strings (`"@/*"`). */
const parseJsonc = (text) =>
  JSON.parse(
    text
      .replace(/^\uFEFF/, '')
      .replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? '')
      .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, string) => string ?? '')
  );

/** A JSON file, or undefined when it isn't there. */
const readJson = (file) => {
  if (!fs.existsSync(file)) return undefined;
  try {
    return parseJsonc(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Failure(`Couldn't read ${file}: ${error.message}`);
  }
};

/** The folder and the ones above it, up to the repository's root or the home folder, whose files belong to no project. */
const foldersUp = (from, home) => {
  const folders = [];
  for (let folder = from; ; folder = path.dirname(folder)) {
    if (folder === home && folders.length) return folders;
    folders.push(folder);
    if (fs.existsSync(path.join(folder, '.git')) || folder === path.dirname(folder)) return folders;
  }
};

const findRoot = (cwd, home) => foldersUp(cwd, home).find((folder) => fs.existsSync(path.join(folder, 'package.json')));

/** The nearest `packageManager` field or lockfile, and the workspace's root: where the lockfile is. npm when nothing says. */
const findPackageManager = (root, home) => {
  const clues = foldersUp(root, home).map((folder) => {
    const field = /^(npm|pnpm|yarn|bun)@(\d+)/.exec(readJson(path.join(folder, 'package.json'))?.packageManager);
    const lockfile = Object.keys(LOCKFILES).find((file) => fs.existsSync(path.join(folder, file)));
    return {
      folder,
      field,
      lockfile,
    };
  });
  const clue = clues.find(({ field, lockfile }) => field || lockfile);
  const name = clue?.field?.[1] ?? LOCKFILES[clue?.lockfile] ?? 'npm';
  const workspaceRoot = clues.find(({ lockfile }) => lockfile)?.folder ?? clue?.folder ?? root;
  const berry = name === 'yarn' && (Number(clue.field?.[2]) > 1 || fs.existsSync(path.join(workspaceRoot, '.yarnrc.yml')));
  return {
    name,
    berry,
    workspaceRoot,
  };
};

/** `compilerOptions.paths` and the folder they start from, following `extends` to files in the project. */
const readPaths = (file) => {
  const config = readJson(file);
  if (!config) return undefined;
  const { baseUrl = '.', paths } = config.compilerOptions ?? {};
  const folder = path.dirname(file);
  if (paths)
    return {
      base: path.resolve(folder, baseUrl),
      paths,
    };
  for (const parent of [config.extends ?? []].flat().reverse()) {
    if (!parent.startsWith('.')) continue;
    const found = readPaths(path.resolve(folder, parent.endsWith('.json') ? parent : `${parent}.json`));
    if (found) return found;
  }
  return undefined;
};

/** The folder an import like `@/components` stands for, or undefined when the project maps no such path. */
const resolveAlias = (root, alias) => {
  if (alias.startsWith('.')) return path.resolve(root, alias);
  const found = ['tsconfig.json', 'tsconfig.app.json', 'jsconfig.json'].map((file) => readPaths(path.join(root, file))).find(Boolean);
  // As TypeScript does, the longest pattern that fits wins (`@/*` before `*`).
  const patterns = Object.entries(found?.paths ?? {}).sort(([a], [b]) => b.length - a.length);
  for (const [pattern, [target] = []] of patterns) {
    const [start, end] = pattern.split('*');
    if (target && (end === undefined ? alias === pattern : alias.startsWith(start)))
      return path.resolve(
        found.base,
        target.replace('*', () => alias.slice(start.length))
      );
  }
  return undefined;
};

const isInside = (root, file) => {
  const relative = path.relative(root, file);
  return relative !== '' && relative.split(path.sep)[0] !== '..' && !path.isAbsolute(relative);
};

/** A components folder the user wrote, as a full path. */
const parseFolder = (root, folder) => {
  const full = path.resolve(root, folder);
  if (!isInside(root, full)) throw new UsageError(`"${folder}" is not a folder inside ${root}.`);
  return full;
};

/**
 * Where components go: shadcn's components.json, so both tools write to one place, then our patine.json. With neither,
 * `isNew` says the folder is only a suggestion.
 */
const findComponents = (root) => {
  const alias = readJson(path.join(root, 'components.json'))?.aliases?.components;
  if (alias) {
    const folder = resolveAlias(root, alias);
    if (!folder)
      throw new Failure(`components.json puts components in "${alias}", and tsconfig.json has no path for it. Add it to "paths".`);
    if (!isInside(root, folder)) throw new Failure(`components.json puts components in ${folder}, outside this project. Run this there.`);
    return { folder };
  }
  const saved = readJson(path.join(root, CONFIG))?.components;
  if (typeof saved === 'string') return { folder: parseFolder(root, saved) };
  const mapped = resolveAlias(root, '@/components');
  const usual = path.join(root, fs.existsSync(path.join(root, 'src')) ? 'src/components' : 'components');
  return {
    folder: mapped && isInside(root, mapped) ? mapped : usual,
    isNew: true,
  };
};

const saveComponents = (root, folder) => {
  const config = { ...readJson(path.join(root, CONFIG)), components: toPosix(path.relative(root, folder)) };
  fs.writeFileSync(path.join(root, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
};

/** Letters every system allows in a name; no `..`, no hidden files, no drive letters or backslashes. */
const SEGMENT = /^[\w@()[\]+-][\w@()[\]+. -]*$/;

/** A registry file's `target` as a full path: `@components/…` in the components folder, `~/…` in the project's root. */
const resolveTarget = (target, { root, components }) => {
  const [place, ...segments] = String(target).split('/');
  const base = { '@components': components, '~': root }[place];
  if (!base || !segments.length || !segments.every((segment) => SEGMENT.test(segment)))
    throw new Failure(`The registry asked to write "${target}", which isn't a place in your project. Nothing was written.`);
  return path.join(base, ...segments);
};

module.exports = {
  findComponents,
  findPackageManager,
  findRoot,
  foldersUp,
  parseFolder,
  parseJsonc,
  readJson,
  resolveAlias,
  resolveTarget,
  saveComponents,
  toPosix,
};
