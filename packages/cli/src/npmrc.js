// The license key in .npmrc, where npm, pnpm, Yarn 1 and Bun look for the token of a private registry.
const fs = require('node:fs');
const path = require('node:path');

const { UsageError } = require('./errors');
const { SCOPE } = require('./registry');

const KEY = /^[\w-]{8,200}$/;
const SCOPE_LINE = `${SCOPE}:registry`;

const parseKey = (text) => {
  const key = text.trim();
  if (!KEY.test(key)) throw new UsageError("That doesn't look like a license key. Copy it whole from your customer portal.");
  return key;
};

/** Where the registry serves npm packages, and the name of the token line for it. */
const npmAddress = (registry) => `${registry}/npm/`;
const tokenLine = (registry) => `${npmAddress(registry).replace(/^https?:/, '')}:_authToken`;

const userNpmrc = (io) => io.env.NPM_CONFIG_USERCONFIG || io.env.npm_config_userconfig || path.join(io.home, '.npmrc');

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');

/** The name a line of .npmrc sets, or undefined for a comment or a blank. */
const nameOf = (line) => /^\s*([^#;=\s][^=]*?)\s*=/.exec(line)?.[1];

const valueIn = (text, name, env) => {
  const line = text.split(/\r?\n/).findLast((each) => nameOf(each) === name);
  return line
    ?.slice(line.indexOf('=') + 1)
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .replace(/\$\{(\w+)\}/g, (whole, variable) => env[variable] ?? whole);
};

/** The text with `name=value` set once and every other line as it was. */
const setLine = (text, name, value) => {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/).filter((line) => nameOf(line) !== name);
  while (lines.at(-1) === '') lines.pop();
  return [...lines, `${name}=${value}`, ''].join(eol);
};

const save = (file, values) =>
  fs.writeFileSync(
    file,
    Object.entries(values).reduce((text, [name, value]) => setLine(text, name, value), read(file))
  );

/** Whether git would take the file into a commit: it's in a repository (a dotfiles one, say) that doesn't ignore it. */
const gitWouldTake = (file, io) => {
  const real = fs.existsSync(file) ? fs.realpathSync(file) : file;
  return io.spawn('git', ['-C', path.dirname(real), 'check-ignore', '-q', '--', real], { stdio: 'ignore' }).status === 1;
};

/**
 * The key goes to the user's own .npmrc and never the project's, which teams commit. The project gets the line that names
 * the registry, so teammates and CI need only their key. Returns what was written where.
 */
const saveKey = ({ key, registry, projectRoot, io }) => {
  const user = userNpmrc(io);
  const shared = gitWouldTake(user, io);
  // biome-ignore lint/suspicious/noTemplateCurlyInString: npm expands it
  const token = { [tokenLine(registry)]: shared ? '${PATINE_KEY}' : key };
  const scope = { [SCOPE_LINE]: npmAddress(registry) };
  // Closed to other users before the key is in it. Windows has no such mode, and a home folder there is already private.
  fs.closeSync(fs.openSync(user, 'a', 0o600));
  fs.chmodSync(user, 0o600);
  save(user, projectRoot ? token : { ...token, ...scope });
  if (projectRoot) save(path.join(projectRoot, '.npmrc'), scope);
  return {
    user,
    shared,
    project: projectRoot && path.join(projectRoot, '.npmrc'),
  };
};

/** Takes the key out of the user's own .npmrc and leaves every other line. Says which file, and whether there was a key in it. */
const removeKey = ({ registry, io }) => {
  const user = userNpmrc(io);
  const lines = read(user).split('\n');
  const kept = lines.filter((line) => nameOf(line) !== tokenLine(registry));
  const removed = kept.length < lines.length;
  if (removed) fs.writeFileSync(user, kept.join('\n'));
  return {
    user,
    removed,
  };
};

/** The key: the flag, then the environment (PATINE_LICENSE is the shadcn setup's), then what `login` saved. */
const findKey = ({ flag, registry, roots, io }) => {
  const saved = [...roots.map((root) => path.join(root, '.npmrc')), userNpmrc(io)]
    .map((file) => valueIn(read(file), tokenLine(registry), io.env))
    .find((value) => value && !value.startsWith('$'));
  const key = flag ?? (io.env.PATINE_KEY || io.env.PATINE_LICENSE || saved);
  return key === undefined ? undefined : parseKey(key);
};

/** Whether the package manager knows where the scope's packages come from. Yarn 2 and later read only .yarnrc.yml. */
const knowsScope = ({ roots, berry, io }) =>
  berry
    ? roots.some((root) => read(path.join(root, '.yarnrc.yml')).includes(SCOPE.slice(1)))
    : [...roots.map((root) => path.join(root, '.npmrc')), userNpmrc(io)].some((file) => valueIn(read(file), SCOPE_LINE, io.env));

module.exports = { findKey, knowsScope, npmAddress, parseKey, removeKey, saveKey, setLine, tokenLine, valueIn };
