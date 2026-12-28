const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { run } = require('./cli');

const KEY = 'PATINE-0F1E2D3C-4B5A-4978-8796-000000000001';
const ITEMS = {
  receipt: {
    dependencies: ['patine-ui@^0.4.5'],
    registryDependencies: ['@patine-pro/kit'],
    docs: 'Rebuild the app.',
    files: [{ target: '@components/patine/receipt.tsx', content: 'receipt\nend\n' }],
  },
  kit: { files: [{ target: '@components/patine/kit/index.ts', content: 'kit\n' }] },
  core: { dependencies: ['@patine-pro/core@^1.0.0'], files: [{ target: '@components/patine/core.ts', content: 'core\n' }] },
  ticket: {
    meta: { tier: 'free' },
    dependencies: ['patine-ui@^0.4.5'],
    files: [{ target: '@components/patine/ticket.tsx', content: 'ticket\n' }],
  },
  'half-free': {
    meta: { tier: 'free' },
    dependencies: ['@patine-pro/core@^1.0.0'],
    files: [{ target: '@components/patine/half-free.tsx', content: 'half-free\n' }],
  },
  ticker: {
    meta: { native: ['react-native-svg'], next: ['Wrap the root.', 'Rebuild.', 'Without Expo, pods.'] },
    docs: 'Install it all.',
    files: [{ target: '@components/patine/ticker.tsx', content: '' }],
  },
  dial: { meta: { next: ['Wrap the root.'] }, files: [{ target: '@components/patine/dial.tsx', content: '' }] },
  pay: {
    meta: {
      next: ["Wrap your app's root in GestureHandlerRootView, from react-native-gesture-handler.", 'Rebuild.'],
      use: { code: "import { Pay } from '@/components/patine/pay';\n\n<Pay />", page: 'https://patine.dev/signature/pay' },
    },
    files: [{ target: '@components/patine/pay.tsx', content: 'one\ntwo\n' }],
  },
  escape: { files: [{ target: '@components/../../a.ts', content: '' }] },
};

let base;
let app;
let home;
let installs;
let said;

/** As the Worker answers: a free item to anyone, and the rest, the list too, only to a key. */
const fetch = async (url, { headers }) => {
  const { pathname } = new URL(url);
  const isFree = ITEMS[pathname.slice('/r/'.length, -'.json'.length)]?.meta?.tier === 'free';
  if (!headers.Authorization && !isFree) return Response.json({ message: 'Set PATINE_KEY.' }, { status: 401 });
  if (pathname === '/registry.json') return Response.json({ items: Object.keys(ITEMS).map((name) => ({ name })) });
  const item = ITEMS[pathname.slice('/r/'.length, -'.json'.length)];
  return item ? Response.json(item) : Response.json({ message: 'none' }, { status: 404 });
};

/** Runs the CLI in the app with nothing real but the disk and git. `answers` are what the user types. */
const cli = (line, { answers, env = { PATINE_KEY: KEY }, ...rest } = {}) =>
  run(line.split(' ').filter(Boolean), {
    cwd: app,
    home,
    env,
    platform: 'linux',
    interactive: Boolean(answers),
    fetch,
    ask: async () => answers.shift(),
    spawn: (program, args, options) => {
      if (program === 'git') return spawnSync(program, args, options);
      installs.push({ command: [program, ...args].join(' '), cwd: options.cwd });
      return { status: 0 };
    },
    out: (text) => said.push(text),
    error: (text) => said.push(text),
    ...rest,
  });

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
const read = (...parts) => fs.readFileSync(path.join(...parts), 'utf8');
const output = () => said.join('\n');

beforeEach(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-cli-')));
  app = path.join(base, 'app');
  home = path.join(base, 'home');
  fs.mkdirSync(home);
  write(path.join(app, 'package.json'), '{}');
  installs = [];
  said = [];
});
afterEach(() => fs.rmSync(base, { recursive: true, force: true }));

describe('add', () => {
  it('writes the item and what it needs, installs, and remembers the folder', async () => {
    expect(await cli('add receipt', { answers: ['lib/ui'] })).toBe(0);
    expect(read(app, 'lib/ui/patine/receipt.tsx')).toBe('receipt\nend\n');
    expect(read(app, 'lib/ui/patine/kit/index.ts')).toBe('kit\n');
    expect(JSON.parse(read(app, 'patine.json'))).toEqual({ components: 'lib/ui' });
    expect(installs).toEqual([{ command: 'npm install patine-ui@^0.4.5', cwd: app }]);
    expect(output()).toContain('receipt, kit: 2 written.');
    expect(output()).toContain('Rebuild the app.');
    said = [];
    expect(await cli('add @patine-pro/receipt')).toBe(0);
    expect(output()).toContain('0 written, 2 already there');
  });

  it('shows everything and touches nothing with --dry-run', async () => {
    write(path.join(app, 'components/patine/receipt.tsx'), 'mine');
    const before = fs.readdirSync(app, { recursive: true });
    expect(await cli('add receipt --dry-run')).toBe(0);
    expect(said).toEqual([
      'differs components/patine/receipt.tsx',
      'write   components/patine/kit/index.ts',
      'run     npm install patine-ui@^0.4.5',
      'Dry run: nothing was written or installed.',
    ]);
    expect(fs.readdirSync(app, { recursive: true })).toEqual(before);
    expect(installs).toEqual([]);
  });

  it('says what is left to do once, however many items ask for it', async () => {
    await cli('add ticker dial --yes');
    expect(output().match(/Wrap the root\./g)).toHaveLength(1);
    expect(output()).toContain('  - Rebuild.');
    expect(output()).not.toContain('Install it all.');
    expect(installs.map(({ command }) => command)).toEqual(['npm install react-native-svg']);
  });

  it('keeps the steps for an app without Expo out of an Expo app', async () => {
    await cli('add ticker --yes');
    expect(output()).toContain('Without Expo');
    write(path.join(app, 'package.json'), '{"dependencies":{"expo":"~58.0.0"}}');
    said = [];
    await cli('add ticker --yes');
    expect(output()).toContain('Rebuild.');
    expect(output()).not.toContain('Without Expo');
  });

  it('says so when the project has no path for the imports in our examples', async () => {
    await cli('add ticket --yes');
    expect(output()).toContain('tsconfig.json has no path for "@/"');
    write(path.join(app, 'tsconfig.json'), '{"compilerOptions":{"paths":{"@/*":["./*"]}}}');
    said = [];
    await cli('add ticket --yes');
    expect(output()).not.toContain('tsconfig.json');
  });

  describe('ends with code to paste', () => {
    it('the two wrappers once, then the item as its page uses it', async () => {
      write(path.join(app, 'src/app/_layout.tsx'), '<Stack />');
      await cli('add pay --yes');
      expect(output()).toContain('Once per app, around everything in src/app/_layout.tsx:');
      expect(output()).toContain('<GestureHandlerRootView style={{ flex: 1 }}>\n  <PatineProvider>');
      expect(output()).toContain('  - Rebuild.');
      expect(output()).not.toContain('- Wrap your app');
      expect(
        output().endsWith("import { Pay } from '@/components/patine/pay';\n\n<Pay />\n\nMore on its page: https://patine.dev/signature/pay")
      ).toBe(true);

      write(path.join(app, 'src/app/_layout.tsx'), '<GestureHandlerRootView>\n<PatineProvider><Stack /></PatineProvider>');
      said = [];
      await cli('add pay --yes');
      expect(output()).not.toContain('Once per app');
      expect(output()).toContain('<Pay />');
    });

    it.each([
      ['the folder it chose', './*', 'lib/ui', '@/lib/ui/patine/pay'],
      ['a folder "@/" does not reach', './src/*', 'lib/ui', './lib/ui/patine/pay'],
    ])('imported from %s', async (_, target, folder, from) => {
      write(path.join(app, 'tsconfig.json'), JSON.stringify({ compilerOptions: { paths: { '@/*': [target] } } }));
      write(path.join(app, 'patine.json'), JSON.stringify({ components: folder }));
      await cli('add pay');
      expect(output()).toContain(`import { Pay } from '${from}';`);
    });

    it('says how much it writes before it does, and nothing when all of it is there', async () => {
      await cli('add pay --yes');
      expect(said[0]).toBe('To write: 1 file, 2 lines.');
      said = [];
      await cli('add pay');
      expect(output()).not.toContain('To write');
    });
  });

  describe('over a file that was changed', () => {
    const file = () => path.join(app, 'components/patine/receipt.tsx');
    beforeEach(() => {
      write(path.join(app, 'patine.json'), '{"components":"components"}');
      write(file(), 'mine\r\n');
    });

    it.each([
      ['stops when it cannot ask', 'add receipt', undefined, 2, 'mine\r\n', false],
      ['keeps it with --yes', 'add receipt --yes', undefined, 0, 'mine\r\n', true],
      ['keeps it on a no', 'add receipt', [''], 0, 'mine\r\n', true],
      ['replaces it on a yes', 'add receipt', ['y'], 0, 'receipt\r\nend\r\n', true],
      ['replaces it with --overwrite, line endings kept', 'add receipt --overwrite', undefined, 0, 'receipt\r\nend\r\n', true],
    ])('%s', async (_, line, answers, code, content, others) => {
      expect(await cli(line, { answers })).toBe(code);
      expect(fs.readFileSync(file(), 'utf8')).toBe(content);
      expect(fs.existsSync(path.join(app, 'components/patine/kit/index.ts'))).toBe(others);
      if (!line.includes('overwrite')) expect(output()).toContain('  components/patine/receipt.tsx');
    });

    it('says that replacing loses the changes, and how to see them', async () => {
      await cli('add receipt', { answers: ['y'] });
      expect(output()).toContain('your changes in it are lost');
      expect(output()).toContain('git diff components/patine/receipt.tsx');
    });

    it('takes only its line endings as no change', async () => {
      write(file(), 'receipt\r\nend\r\n');
      expect(await cli('add receipt')).toBe(0);
      expect(output()).toContain('1 written, 1 already there');
    });
  });

  it('says what was written and what was not when the disk refuses', async () => {
    write(path.join(app, 'components/patine/kit'), 'a file where a folder goes');
    expect(await cli('add receipt --yes')).toBe(1);
    expect(output()).toMatch(/Written:\n {2}components\/patine\/receipt\.tsx\nNot written:\n {2}components\/patine\/kit\/index\.ts/);
    expect(installs).toEqual([]);
  });

  it.each([
    ['an unknown item among good ones', 'add receipt kitt --yes', 1, 'Did you mean kit?'],
    ['a target outside the project', 'add escape --yes', 1, "isn't a place in your project"],
    ['a private package before login', 'add core --yes', 1, 'Run `npx @patine-ui/cli login`'],
    ['the folder question with no one to ask', 'add receipt', 2, 'Pass --yes'],
    ['no item', 'add', 2, 'Say which items'],
    ['a bad name', 'add ../x', 2, 'not an item name'],
    ['an unknown flag', 'add receipt --force', 2, '--force'],
    ['an unknown command', 'remove receipt', 2, 'no command "remove"'],
    ['a folder that is not there', 'add receipt --cwd nowhere', 2, 'There is no folder'],
    ['a folder with no project', 'add receipt --cwd ../home', 2, 'no package.json'],
  ])('writes nothing after %s', async (_, line, code, message) => {
    expect(await cli(line)).toBe(code);
    expect(output()).toContain(message);
    expect(fs.readdirSync(app)).toEqual(['package.json']);
  });

  describe('without a key', () => {
    const env = {};
    const files = () => fs.readdirSync(app);

    it('adds a free piece and says nothing of a key', async () => {
      const asked = [];
      const spy = (url, options) => {
        asked.push(options.headers);
        return fetch(url, options);
      };
      expect(await cli('add ticket --yes', { env, fetch: spy })).toBe(0);
      expect(read(app, 'components/patine/ticket.tsx')).toBe('ticket\n');
      expect(installs.map(({ command }) => command)).toEqual(['npm install patine-ui@^0.4.5']);
      expect(output()).not.toMatch(/key|login/i);
      expect(asked).toEqual([{ Accept: 'application/json' }]);
    });

    it.each([
      [
        'a Pro piece',
        'add receipt --yes',
        '"receipt" isn\'t one of the free pieces (https://patine.dev/signature marks them), so it needs a license key.',
      ],
      ['a Pro piece beside a free one', 'add ticket receipt --yes', '"receipt" isn\'t one of the free pieces'],
      ['a name there is nothing under', 'add nothing --yes', '"nothing" isn\'t one of the free pieces'],
      ['a free piece on a locked package', 'add half-free --yes', 'half-free: free, but built on a @patine-pro package'],
      ['a dry run of that one', 'add half-free --dry-run', 'half-free: free, but built on a @patine-pro package'],
      ['the list', 'list', 'The list needs a license key.'],
    ])('writes nothing for %s, and says where a key comes from', async (_, line, message) => {
      expect(await cli(line, { env })).toBe(1);
      expect(output()).toContain(message);
      expect(output()).toContain('https://patine.dev/pricing');
      expect(output()).toContain('run `npx @patine-ui/cli login` in your own terminal');
      expect(files()).toEqual(['package.json']);
      expect(installs).toEqual([]);
    });

    it('offers the login to a person', async () => {
      expect(await cli('add receipt', { env, answers: [] })).toBe(1);
      expect(output()).toContain('If you have one, run `npx @patine-ui/cli login`, or set PATINE_KEY.');
    });
  });
});

describe('login', () => {
  it('works with a license that ended, and says so: its projects still install', async () => {
    const message = 'This license ended on 2027-05-01.';
    const ended = async () => Response.json({ items: [{ name: 'kit' }], licence: { code: 'licence_expired', message } });
    expect(await cli('login', { fetch: ended })).toBe(0);
    expect(output()).toContain(`${message}\nThe packages your projects already use still install.`);
    expect(output()).not.toContain('The key works');
  });

  const TOKEN = `//registry.patine.dev/npm/:_authToken=${KEY}\n`;
  const SCOPE = '@patine-pro:registry=https://registry.patine.dev/npm/\n';

  it("saves the key in the user's file, the registry in the project's, and then add needs nothing more", async () => {
    write(path.join(home, '.npmrc'), 'other=1\n');
    expect(await cli('login', { answers: [` ${KEY} `], env: {} })).toBe(0);
    expect(read(home, '.npmrc')).toBe(`other=1\n${TOKEN}`);
    expect(read(app, '.npmrc')).toBe(SCOPE);
    expect(output()).not.toContain(KEY);
    if (process.platform !== 'win32') expect(fs.statSync(path.join(home, '.npmrc')).mode & 0o777).toBe(0o600);
    expect(await cli('add core --yes', { env: {} })).toBe(0);
    expect(installs.map(({ command }) => command)).toEqual(['npm install @patine-pro/core@^1.0.0']);
  });

  it("names the registry at the workspace's root, where every package manager reads it", async () => {
    write(path.join(app, 'yarn.lock'), '');
    write(path.join(app, 'apps/mobile/package.json'), '{}');
    expect(await cli('login --cwd apps/mobile')).toBe(0);
    expect(read(app, '.npmrc')).toBe(SCOPE);
    expect(fs.existsSync(path.join(app, 'apps/mobile/.npmrc'))).toBe(false);
  });

  it('puts both lines in the user file outside a project', async () => {
    expect(await cli('login --cwd ../home')).toBe(0);
    expect(read(home, '.npmrc')).toBe(TOKEN + SCOPE);
  });

  it.each([
    // biome-ignore lint/suspicious/noTemplateCurlyInString: npm expands it
    ['takes', '', '${PATINE_KEY}\n'],
    ['ignores', '.npmrc\n', `${KEY}\n`],
  ])('in a home folder kept in git, which %s .npmrc', async (_, ignore, token) => {
    execFileSync('git', ['init', '-q', home]);
    write(path.join(home, '.gitignore'), ignore);
    expect(await cli('login')).toBe(0);
    expect(read(home, '.npmrc')).toBe(`//registry.patine.dev/npm/:_authToken=${token}`);
  });

  it('gives a later Yarn the lines for its own config', async () => {
    write(path.join(app, 'package.json'), '{"packageManager":"yarn@4.6.0"}');
    expect(await cli('login')).toBe(0);
    expect(output()).toContain('npmRegistryServer: "https://registry.patine.dev/npm"');
    said = [];
    expect(await cli('add core --yes')).toBe(1);
    expect(output()).toContain('Add the lines `npx @patine-ui/cli login` prints to .yarnrc.yml');
  });

  it('saves nothing when the registry refuses the key', async () => {
    const refuse = async () => Response.json({ message: 'Not active.' }, { status: 403 });
    expect(await cli('login', { fetch: refuse })).toBe(1);
    expect(output()).toContain('Not active.');
    expect(fs.existsSync(path.join(home, '.npmrc'))).toBe(false);
  });

  it('never asks where no one can answer', async () => {
    expect(await cli('login', { env: {} })).toBe(2);
    expect(output()).toContain('PATINE_KEY');
  });
});

describe('logout', () => {
  it('takes out the key and leaves every other line, and the next command has no key', async () => {
    const other = '//registry.npmjs.org/:_authToken=npm_other\r\n# mine\r\n';
    write(path.join(home, '.npmrc'), other);
    await cli('login', { answers: [KEY], env: {} });
    expect(await cli('logout', { env: {} })).toBe(0);
    expect(read(home, '.npmrc')).toBe(other);
    expect(output()).toContain(`Your license key is no longer in ${path.join(home, '.npmrc')}.`);
    expect(output()).not.toContain(KEY);
    expect(await cli('list', { env: {} })).toBe(1);
  });

  it('has nothing to do without a saved key, and says when the shell still has one', async () => {
    expect(await cli('logout')).toBe(0);
    expect(output()).toContain('There is no license key in');
    expect(output()).toContain('still set in your shell');
    expect(fs.existsSync(path.join(home, '.npmrc'))).toBe(false);
  });
});

it.each([
  ['list', 0, 'receipt\nkit\ncore\nticket\nhalf-free\nticker\ndial\npay\nescape'],
  ['--version', 0, require('../package.json').version],
  ['--help', 0, 'npx @patine-ui/cli add <item...>'],
  ['', 2, 'npx @patine-ui/cli add <item...>'],
])('answers %p', async (line, code, text) => {
  expect(await cli(line)).toBe(code);
  expect(output()).toContain(text);
});

it("doesn't fail when what it's piped to stops reading", () => {
  const { stderr } = spawnSync(
    'sh',
    ['-c', `(sleep 0.2; "${process.execPath}" "${path.join(__dirname, 'index.js')}" --help; echo "exit $?" >&2) | true`],
    {
      encoding: 'utf8',
    }
  );
  expect(stderr).toBe('exit 0\n');
});
