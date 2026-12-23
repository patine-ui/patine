const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { findComponents, findPackageManager, findRoot, parseJsonc, resolveTarget } = require('./project');

let home;
beforeEach(() => {
  home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-project-')));
});
afterEach(() => fs.rmSync(home, { recursive: true, force: true }));

/** Lays files under the home folder; an object is written as JSON. */
const lay = (files) => {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(home, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
  }
};
const at = (name) => path.join(home, name);

describe('findPackageManager', () => {
  it.each([
    ['the field', { 'app/package.json': { packageManager: 'pnpm@10.1.0' } }, 'pnpm', 'app', false],
    ['the field over a lockfile', { 'app/package.json': { packageManager: 'bun@1.3.0' }, 'app/yarn.lock': '' }, 'bun', 'app', false],
    ['pnpm-lock.yaml', { 'app/package.json': {}, 'app/pnpm-lock.yaml': '' }, 'pnpm', 'app', false],
    ['yarn.lock', { 'app/package.json': {}, 'app/yarn.lock': '' }, 'yarn', 'app', false],
    ['bun.lock', { 'app/package.json': {}, 'app/bun.lock': '' }, 'bun', 'app', false],
    ['bun.lockb', { 'app/package.json': {}, 'app/bun.lockb': '' }, 'bun', 'app', false],
    ['package-lock.json', { 'app/package.json': {}, 'app/package-lock.json': '{}' }, 'npm', 'app', false],
    ['nothing', { 'app/package.json': {} }, 'npm', 'app', false],
    ['a later Yarn by its field', { 'app/package.json': { packageManager: 'yarn@4.6.0' } }, 'yarn', 'app', true],
    ['a later Yarn by its config', { 'app/package.json': {}, 'app/yarn.lock': '', 'app/.yarnrc.yml': '' }, 'yarn', 'app', true],
    ['a stray lockfile in the home folder', { 'app/package.json': {}, 'yarn.lock': '' }, 'npm', 'app', false],
    ['a lockfile outside the repository', { 'app/package.json': {}, 'app/.git/HEAD': '' }, 'npm', 'app', false],
  ])('reads %s', (_, files, name, root, berry) => {
    lay(files);
    expect(findPackageManager(at('app'), home)).toEqual({ name, berry, workspaceRoot: at(root) });
  });

  it("finds the workspace's from one of its packages, which stays the place to install", () => {
    lay({
      'repo/.git/HEAD': '',
      'repo/package.json': { packageManager: 'pnpm@10.0.0' },
      'repo/pnpm-lock.yaml': '',
      'repo/apps/mobile/package.json': {},
      'repo/apps/mobile/src/a.ts': '',
    });
    expect(findRoot(at('repo/apps/mobile/src'), home)).toBe(at('repo/apps/mobile'));
    expect(findPackageManager(at('repo/apps/mobile'), home)).toEqual({ name: 'pnpm', berry: false, workspaceRoot: at('repo') });
  });
});

describe('findComponents', () => {
  const alias = (components) => ({ aliases: { components } });
  const paths = (map, rest) => ({ compilerOptions: { paths: map, ...rest } });

  it.each([
    [
      'an alias to src',
      { 'components.json': alias('@/components'), 'tsconfig.json': paths({ '@/*': ['./src/*'] }) },
      'src/components',
      false,
    ],
    ['an alias to the root', { 'components.json': alias('@/ui'), 'tsconfig.json': paths({ '@/*': ['./*'] }) }, 'ui', false],
    [
      'the longest pattern that fits',
      { 'components.json': alias('@/ui'), 'tsconfig.json': paths({ '*': ['./types/*'], '@/*': ['./*'] }) },
      'ui',
      false,
    ],
    [
      'a base URL',
      { 'components.json': alias('@/ui'), 'tsconfig.json': paths({ '@/*': ['*'] }, { baseUrl: './source' }) },
      'source/ui',
      false,
    ],
    [
      'an extended config, whose paths start from its own folder',
      {
        'components.json': alias('@/ui'),
        'tsconfig.json': { extends: './config/base' },
        'config/base.json': paths({ '@/*': ['../lib/*'] }),
      },
      'lib/ui',
      false,
    ],
    ['a relative alias', { 'components.json': alias('./app/ui') }, 'app/ui', false],
    ['components.json over ours', { 'components.json': alias('./a'), 'patine.json': { components: 'b' } }, 'a', false],
    ['our own config', { 'patine.json': { components: 'lib/ui' } }, 'lib/ui', false],
    ["the project's @/ when there's no config", { 'tsconfig.json': paths({ '@/*': ['./source/*'] }) }, 'source/components', true],
    ['src when there is one', { 'src/a.ts': '' }, 'src/components', true],
    ['components otherwise', {}, 'components', true],
  ])('takes %s', (_, files, folder, isNew) => {
    lay(files);
    const found = findComponents(home);
    expect(found.folder).toBe(at(folder));
    expect(Boolean(found.isNew)).toBe(isNew);
  });

  it.each([
    ['an alias nothing maps', { 'components.json': alias('@/components') }, 'has no path for it'],
    ['an alias to another package', { 'components.json': alias('../ui') }, 'outside this project'],
    ['a folder outside the project', { 'patine.json': { components: '../ui' } }, 'not a folder inside'],
    ['a config that is not JSON', { 'components.json': '{' }, "Couldn't read"],
  ])('refuses %s', (_, files, message) => {
    lay(files);
    expect(() => findComponents(home)).toThrow(message);
  });
});

it('reads JSON with comments and trailing commas, and leaves strings alone', () => {
  expect(parseJsonc('\uFEFF{ // a\n "@/*": ["./*", ], /* b */ "url": "http://x,}", }')).toEqual({ '@/*': ['./*'], url: 'http://x,}' });
});

describe('resolveTarget', () => {
  const place = { root: path.resolve('/app'), components: path.resolve('/app/src/components') };

  it.each([
    ['@components/patine/receipt.tsx', '/app/src/components/patine/receipt.tsx'],
    ['@components/patine/receipt/a.styles.ts', '/app/src/components/patine/receipt/a.styles.ts'],
    ['~/app/(tabs)/[id].tsx', '/app/app/(tabs)/[id].tsx'],
  ])('puts %s in the project', (target, file) => {
    expect(resolveTarget(target, place)).toBe(path.resolve(file));
  });

  it.each([
    '@components/../../../etc/passwd',
    '@components/a/..',
    '~/../a.ts',
    '~/.git/hooks/pre-commit',
    '/etc/passwd',
    'C:/a.ts',
    '~/C:/a.ts',
    '~/a:stream',
    '@components/..\\..\\a.ts',
    '@components//a.ts',
    '@components',
    '@other/a.ts',
    'a.ts',
    '',
    undefined,
  ])('refuses %p', (target) => {
    expect(() => resolveTarget(target, place)).toThrow('Nothing was written');
  });
});
