// `check`: reads an app's code and reports the mistakes agents make with Patine. The parsing and the types are TypeScript's, the
// copy the app already has; what Patine exports and takes comes from the `patine-ui` the app has installed.
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');

const { createChecker } = require('./check.rules');

const SKIPPED_FOLDERS = new Set(['node_modules', 'dist', 'build', 'coverage', 'ios', 'android']);
const CODE = /\.[jt]sx?$/;
const DEFAULT_OPTIONS = {
  jsx: 'react-jsx',
  module: 'esnext',
  moduleResolution: 'bundler',
  target: 'es2022',
  strict: true,
};

/** A problem with the project rather than its code, said in one line. */
class CheckError extends Error {}

const filesUnder = (target) => {
  if (!fs.existsSync(target)) throw new CheckError(`No such file or folder: ${target}`);
  if (!fs.statSync(target).isDirectory()) return CODE.test(target) ? [target] : [];
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory())
      return SKIPPED_FOLDERS.has(entry.name) || entry.name.startsWith('.') ? [] : filesUnder(path.join(target, entry.name));
    return entry.isFile() && CODE.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path.join(target, entry.name)] : [];
  });
};

const loadTypeScript = (from) => {
  for (const folder of [from, __dirname]) {
    try {
      const ts = createRequire(path.join(folder, 'noop.js'))('typescript');
      if (typeof ts.createProgram === 'function') return ts;
    } catch {}
  }
  throw new CheckError(
    "`check` reads your code with your project's own TypeScript (5 or 6), and found none. Add it: npm install --save-dev typescript"
  );
};

/** The nearest `name` in a folder or above it, or null. */
const nearestFile = (folder, name) => {
  const file = path.join(folder, name);
  if (fs.existsSync(file)) return file;
  const parent = path.dirname(folder);
  return parent === folder ? null : nearestFile(parent, name);
};

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
};

/** Whether the code runs on phones, where a web tag crashes: a Next.js, Vite or Docusaurus site may use both. */
const isNative = (file) => {
  if (/\.web\.[jt]sx?$|[/\\]\+html\.[jt]sx?$/.test(file)) return false;
  const manifest = nearestFile(path.dirname(file), 'package.json');
  const { dependencies, devDependencies, peerDependencies } = manifest ? readJson(manifest) : {};
  const all = {
    ...peerDependencies,
    ...devDependencies,
    ...dependencies,
  };
  return 'expo' in all || ('react-native' in all && !('react-dom' in all));
};

const optionsOf = (ts, config, folder) => {
  const read = config ? ts.readConfigFile(config, ts.sys.readFile).config : null;
  const parsed = ts.parseJsonConfigFileContent(
    read ?? { compilerOptions: DEFAULT_OPTIONS, files: [] },
    ts.sys,
    config ? path.dirname(config) : folder
  );
  return {
    // Ambient types, such as a styling tool's extra props, change what a component takes.
    ambient: parsed.fileNames.filter((file) => file.endsWith('.d.ts')),
    options: {
      ...parsed.options,
      allowJs: true,
      checkJs: true,
      noEmit: true,
      skipLibCheck: true,
    },
  };
};

/** Whether the app mounts a Toaster anywhere, also outside the files being checked. */
const mountsToaster = (files, folder) => {
  const mounts = (file) => /<Toaster\b/.test(fs.readFileSync(file, 'utf8'));
  return files.some(mounts) || filesUnder(folder).some(mounts);
};

const checkGroup = (ts, config, files) => {
  const folder = path.dirname(config ?? files[0]);
  const { ambient, options } = optionsOf(ts, config, folder);
  const host = ts.createCompilerHost(options, true);
  const entry = ts.resolveModuleName('patine-ui', files[0], options, host).resolvedModule?.resolvedFileName;
  if (!entry) throw new CheckError(`patine-ui isn't installed for ${folder}. Install it first: npm install patine-ui`);
  const program = ts.createProgram([...files, ...ambient, entry], options, host);
  const symbol = program.getTypeChecker().getSymbolAtLocation(program.getSourceFile(entry));
  const manifest = readJson(nearestFile(path.dirname(entry), 'package.json'));
  const subpaths = Object.keys(manifest.exports ?? {})
    .filter((key) => key.startsWith('./'))
    .map((key) => key.slice(2));
  const { checkFile } = createChecker(ts, program, { symbol, subpaths });
  const hasToaster = mountsToaster(files, folder);
  return {
    version: manifest.version,
    problems: files.flatMap((file) =>
      checkFile(program.getSourceFile(file), {
        hasToaster,
        native: isNative(file),
      })
    ),
  };
};

/** An icon button without a name breaks a type and a rule for screen readers. The second says why, so it speaks for both. */
const isUnnamed = ({ rule, message }) => rule === 'missing-prop' && message.includes('`aria-label`');
const isSamePlace = (a, b) => a.file === b.file && a.line === b.line && a.column === b.column;

/** Checks files and folders. Throws `CheckError` when it can't run at all. */
const check = (paths, cwd = process.cwd()) => {
  const files = [...new Set((paths.length > 0 ? paths : ['.']).flatMap((target) => filesUnder(path.resolve(cwd, target))))];
  if (files.length === 0) throw new CheckError(`No .tsx, .jsx, .ts or .js files in ${paths.join(', ') || cwd}`);
  const ts = loadTypeScript(path.dirname(files[0]));
  const byConfig = new Map();
  for (const file of files) {
    const config = nearestFile(path.dirname(file), 'tsconfig.json');
    byConfig.set(config, [...(byConfig.get(config) ?? []), file]);
  }
  const results = [...byConfig].map(([config, group]) => checkGroup(ts, config, group));
  return {
    files: files.length,
    version: results[0].version,
    problems: results
      .flatMap((result) => result.problems)
      .filter(
        (problem, _, all) => !(isUnnamed(problem) && all.some((other) => other.rule === 'missing-name' && isSamePlace(other, problem)))
      )
      .map((problem) => ({
        ...problem,
        file: path.relative(cwd, problem.file),
      })),
  };
};

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The report people and agents read: a line for the place, the reason, then the fix. */
const formatCheck = ({ files, problems, version }, limit = Number.POSITIVE_INFINITY) => {
  const errors = problems.filter((p) => p.severity === 'error').length;
  const against = `${plural(files, 'file')} against patine-ui ${version}`;
  if (problems.length === 0) return `No problems in ${against}.`;
  const shown = problems
    .slice(0, limit)
    .map((p) => `${p.file}:${p.line}:${p.column} ${p.severity} ${p.rule}\n  ${p.message}\n  Fix: ${p.fix}`);
  const rest = problems.length > limit ? [`…and ${problems.length - limit} more. Fix these, then check again.`] : [];
  return [...shown, ...rest, `${plural(errors, 'error')} and ${plural(problems.length - errors, 'warning')} in ${against}.`].join('\n\n');
};

const USAGE = `Usage: npx @patine-ui/mcp check [files or folders] [--json]

Reads your code with your project's TypeScript and reports what won't work with the patine-ui you have installed.
Exits with 1 when it finds an error, 0 when it finds only warnings or nothing, and 2 when it can't run.`;

/** The command: returns what to print and the exit code. */
const runCheck = (args, cwd) => {
  if (args.includes('--help') || args.includes('-h'))
    return {
      code: 0,
      output: USAGE,
    };
  const unknown = args.find((arg) => arg.startsWith('-') && arg !== '--json');
  if (unknown)
    return {
      code: 2,
      output: `Unknown option ${unknown}\n\n${USAGE}`,
    };
  try {
    const result = check(
      args.filter((arg) => !arg.startsWith('-')),
      cwd
    );
    return {
      code: result.problems.some((p) => p.severity === 'error') ? 1 : 0,
      output: args.includes('--json') ? JSON.stringify(result, null, 2) : formatCheck(result),
    };
  } catch (error) {
    if (error instanceof CheckError)
      return {
        code: 2,
        output: error.message,
      };
    throw error;
  }
};

module.exports = {
  CheckError,
  check,
  formatCheck,
  runCheck,
};
