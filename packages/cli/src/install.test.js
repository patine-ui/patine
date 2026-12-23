const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { installCommands, missing, parseDependency, runInstall, toSpawn } = require('./install');

let root;
beforeEach(() => {
  root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-install-')));
});
afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

const commandsFor = (manager, manifest, dependencies) =>
  installCommands({
    dependencies,
    manifest,
    manager: { workspaceRoot: '/elsewhere', ...manager },
    root,
    home: path.dirname(root),
  }).map((command) => command.join(' '));

it.each([
  ['npm', 'npm install a b@^1.0.0'],
  ['pnpm', 'pnpm add a b@^1.0.0'],
  ['yarn', 'yarn add a b@^1.0.0'],
  ['bun', 'bun add a b@^1.0.0'],
])('installs with %s', (name, command) => {
  expect(commandsFor({ name }, {}, ['a', 'b@^1.0.0', 'a'])).toEqual([command]);
});

it("passes the flag a workspace's root asks for", () => {
  fs.writeFileSync(path.join(root, 'pnpm-workspace.yaml'), '');
  expect(commandsFor({ name: 'pnpm', workspaceRoot: root }, {}, ['a'])).toEqual(['pnpm add -w a']);
  expect(commandsFor({ name: 'yarn', workspaceRoot: root }, { workspaces: ['x'] }, ['a'])).toEqual(['yarn add -W a']);
  expect(commandsFor({ name: 'yarn', berry: true, workspaceRoot: root }, { workspaces: ['x'] }, ['a'])).toEqual(['yarn add a']);
});

it('leaves the versions Expo knows to Expo, from its own list or the documented one', () => {
  const manifest = { dependencies: { expo: '~58.0.0' } };
  const dependencies = ['patine-ui@^0.4.5', 'react-native-svg@^15.0.0', 'expo-audio', 'some-native'];
  expect(commandsFor({ name: 'pnpm' }, manifest, dependencies)).toEqual([
    'npx expo install react-native-svg expo-audio',
    'pnpm add patine-ui@^0.4.5 some-native',
  ]);
  fs.mkdirSync(path.join(root, 'node_modules/expo'), { recursive: true });
  fs.writeFileSync(path.join(root, 'node_modules/expo/bundledNativeModules.json'), '{"some-native":"1.0.0","expo-audio":"1.0.0"}');
  expect(commandsFor({ name: 'npm' }, manifest, dependencies)).toEqual([
    'npx expo install expo-audio some-native',
    'npm install patine-ui@^0.4.5 react-native-svg@^15.0.0',
  ]);
});

it.each([
  ['nothing listed', undefined, 'a@^1.2.0', true],
  ['the same', '^1.2.0', 'a@^1.2.0', false],
  ['an older one', '^1.1.9', 'a@^1.2.0', true],
  ['an older major with bigger parts', '1.9.9', 'a@^2.0.0', true],
  ['a later one', '~2.0.0', 'a@^1.2.0', false],
  ['any, when the item names none', '^1.0.0', 'a', false],
  ['a workspace link', 'workspace:*', 'a@^1.2.0', false],
])('with %s in package.json', (_, has, needs, installs) => {
  expect(missing([needs], { dependencies: has ? { a: has } : {} })).toHaveLength(installs ? 1 : 0);
});

it.each(['a & calc', 'a"b', '%PATH%', '$(x)', '--global', '-g', 'a;b', 'https://x.test/a.tgz', '../a', 'a@^1.0.0 b', ''])(
  'refuses to install %p',
  (text) => expect(() => parseDependency(text)).toThrow("isn't an npm package")
);

it('runs a .cmd through cmd.exe on Windows, each argument quoted', () => {
  const command = ['pnpm', 'add', 'patine-ui@^0.4.5'];
  expect(toSpawn(command, { platform: 'win32', env: { ComSpec: 'C:\\cmd.exe' } })).toEqual({
    program: 'C:\\cmd.exe',
    args: ['/d', '/s', '/c', '"pnpm "add" "patine-ui@^0.4.5""'],
    options: { windowsVerbatimArguments: true },
  });
  expect(toSpawn(command, { platform: 'linux', env: {} })).toEqual({ program: 'pnpm', args: ['add', 'patine-ui@^0.4.5'], options: {} });
});

it.each([
  ['a failure', { status: 1 }, 'pnpm failed'],
  ['a missing program', { status: null, error: { code: 'ENOENT' } }, "pnpm isn't installed"],
])('says what to run after %s', (_, result, message) => {
  const run = () => runInstall(['pnpm', 'add', 'a'], root, { platform: 'linux', env: {}, spawn: () => result });
  expect(run).toThrow(message);
  expect(run).toThrow('pnpm add a');
});
