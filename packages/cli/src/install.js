// The npm packages an item needs, installed by the project's own package manager.
const fs = require('node:fs');
const path = require('node:path');

const { Failure } = require('./errors');
const { foldersUp, readJson } = require('./project');

/** `name` or `name@range`, in letters that mean nothing to a shell once quoted. */
const DEPENDENCY = /^((?:@[a-z0-9~-][\w.~-]*\/)?[a-z0-9~][\w.~-]*)(?:@([\w.^~<>=*+-]+))?$/;

/** The native packages Pro's install notes give to `npx expo install`, for a project that hasn't installed Expo yet. */
const EXPO_KNOWS = new Set([
  '@shopify/react-native-skia',
  'react-native-gesture-handler',
  'react-native-reanimated',
  'react-native-svg',
  'react-native-worklets',
]);

const parseDependency = (text) => {
  const [, name, range] = DEPENDENCY.exec(text) ?? [];
  if (!name) throw new Failure(`The registry asked to install "${text}", which isn't an npm package. Nothing was written.`);
  return {
    name,
    range,
  };
};

/** The lowest version a simple range takes, as numbers, or undefined (`workspace:*`, `latest`, a git address). */
const lowest = (range = '') => /^[\^~]?(\d+)\.(\d+)\.(\d+)/.exec(range)?.slice(1).map(Number);

const isOlder = (a, b) => {
  const at = a.findIndex((number, i) => number !== b[i]);
  return at !== -1 && a[at] < b[at];
};

/** What the project lacks. A package it lists stays at its version, unless the item needs a later one. */
const missing = (dependencies, manifest) => {
  const listed = { ...manifest.peerDependencies, ...manifest.devDependencies, ...manifest.dependencies };
  return [...new Set(dependencies)].map(parseDependency).filter(({ name, range }) => {
    if (!(name in listed)) return true;
    const has = lowest(listed[name]);
    const needs = lowest(range);
    return Boolean(has && needs && isOlder(has, needs));
  });
};

const usesExpo = ({ dependencies, devDependencies }) => 'expo' in { ...devDependencies, ...dependencies };

/** The packages the project's Expo SDK has a version for, from Expo's own list. */
const expoPackages = (root, home) => {
  const file = foldersUp(root, home)
    .map((folder) => path.join(folder, 'node_modules/expo/bundledNativeModules.json'))
    .find((each) => fs.existsSync(each));
  return file ? new Set(Object.keys(readJson(file))) : { has: (name) => EXPO_KNOWS.has(name) || name.startsWith('expo-') };
};

/** Installing in a workspace's root on purpose needs a flag in pnpm and Yarn 1. */
const rootFlag = ({ name, berry, workspaceRoot }, root, manifest) => {
  if (workspaceRoot !== root) return [];
  if (name === 'pnpm' && fs.existsSync(path.join(root, 'pnpm-workspace.yaml'))) return ['-w'];
  return name === 'yarn' && !berry && manifest.workspaces ? ['-W'] : [];
};

/** The commands to run in the project, as lists of arguments. */
const installCommands = ({ dependencies, manifest, manager, root, home }) => {
  const needed = missing(dependencies, manifest);
  const known = usesExpo(manifest) ? expoPackages(root, home) : new Set();
  const byExpo = needed.filter(({ name }) => known.has(name)).map(({ name }) => name);
  const others = needed.filter(({ name }) => !known.has(name)).map(({ name, range }) => (range ? `${name}@${range}` : name));
  const add = [manager.name, manager.name === 'npm' ? 'install' : 'add', ...rootFlag(manager, root, manifest)];
  return [...(byExpo.length ? [['npx', 'expo', 'install', ...byExpo]] : []), ...(others.length ? [[...add, ...others]] : [])];
};

/**
 * On Windows npm, npx, pnpm and Yarn are .cmd files, which Node runs only through cmd.exe. Every argument is in quotes, and
 * `DEPENDENCY` lets through nothing that means something inside them (`"` or `%`).
 */
const toSpawn = ([program, ...args], { platform, env }) =>
  platform === 'win32'
    ? {
        program: env.ComSpec || 'cmd.exe',
        args: ['/d', '/s', '/c', `"${[program, ...args.map((arg) => `"${arg}"`)].join(' ')}"`],
        options: { windowsVerbatimArguments: true },
      }
    : {
        program,
        args,
        options: {},
      };

const runInstall = (command, root, io) => {
  const { program, args, options } = toSpawn(command, io);
  const { status, error } = io.spawn(program, args, { cwd: root, stdio: 'inherit', ...options });
  if (status === 0) return;
  const reason = error?.code === 'ENOENT' ? `${command[0]} isn't installed` : `${command[0]} failed`;
  throw new Failure(`${reason}, so some packages are missing. The files are in place; when it's fixed, run:\n  ${command.join(' ')}`);
};

module.exports = { installCommands, missing, parseDependency, runInstall, toSpawn, usesExpo };
