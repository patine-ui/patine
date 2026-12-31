// Fails if the npm tarball would ship anything outside the allowlist (tests, configs, secrets, stray files), if an
// `exports` target is missing from it, or if patine-ui outgrows its size budget. Run after `pnpm build`, in CI and before publishing. Checks patine-ui, or the
// package folder given as the first argument (`node packages/ui/scripts/check-pack.js packages/mcp`).
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');

const ALLOWED = [
  /^package\.json$/,
  /^README\.md$/,
  /^LICENSE$/,
  /^llms-full\.txt$/,
  /^babel\/(index\.js|names\.json)$/,
  /^skills\/[a-z-]+\/(SKILL|references\/[a-z-]+)\.md$/,
  /^lib\/.+\.(js|d\.ts)(\.map)?$/,
  /^src\/.+\.(tsx?|js|json)$/,
];
// patine-ui's budgets in kB, about 10% over what they were when set. Raise one in the PR that needs it, and say why there.
// Raised for 1.0: what a hand presses or drags carries the sound and haptics layer (11 kB), and the motion that runs on the UI thread is more code
// than React Native's Animated was. Library code imports each motion hook from its own file, never the `core/animation` barrel.
// Text is 95: ReadMore, the text that opens, sits beside Text and brings the press, its sound and the unrolling. Text and Heading alone read 43.
// The JavaScript is built without its comments, which the types and the source both carry: 292 kB that shipped three times.
// Raised for 1.2: PhotoField, PhotoCrop and SignInCentered are 170 kB of source, shipped as source, code and types.
// Raised for the typed date: it is 130 kB as source, code and types, and left 2 kB of room.
const MAX_UNPACKED_KB = 6700;
// The JavaScript one subpath's import reads: a stray import of a big folder shows up here.
// Raised for 1.2: every component reads the default labels, which hold the new ones' words, and a sheet gives the focus back on Android.
// Raised for the typed date: reading and writing a date as text in any locale, its line, and the calendar's fold are 40 kB of the date's 434.
// Raised for select on focus: every input carries what iOS and Android leave out of `selectTextOnFocus`, 1 kB, and select had less than that left.
const MAX_REACH_KB = { './text': 110, './button': 172, './select': 340, './date': 475 };
const FORBIDDEN = /(\.test\.|__tests__|__mocks__|\.env|\.npmrc|\.pem$|\.key$)/;

const [pack] = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: root,
    encoding: 'utf8',
  })
);
const files = new Set(pack.files.map((f) => f.path));
const pkgExports = require(path.join(root, 'package.json')).exports ?? {};
const targets = Object.values(pkgExports).flatMap((t) => (typeof t === 'string' ? [t] : Object.values(t)));

/** The size of a compiled file and everything it imports from the package, in kB. */
const reachOf = (entry) => {
  const seen = new Set([path.join(root, entry)]);
  let bytes = 0;
  for (const file of seen) {
    const code = fs.readFileSync(file, 'utf8');
    bytes += code.length;
    for (const [, target] of code.matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g)) {
      const base = path.resolve(path.dirname(file), target);
      const found = [base, `${base}.js`, path.join(base, 'index.js')].find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile());
      if (!found) throw new Error(`${path.relative(root, file)} imports ${target}, which isn't there`);
      seen.add(found);
    }
  }
  return bytes / 1024;
};

const overBudget = (what, size, max) => (size > max ? [`${what} is ${Math.round(size)} kB, over its ${max} kB budget`] : []);

const checkBudgets = () => {
  // The docs, the skill and the README are copied in at release, so a pull request never sees them: left out, both weigh the same.
  const unpacked =
    pack.files.filter((f) => !/^(llms-full\.txt$|README\.md$|skills\/)/.test(f.path)).reduce((sum, f) => sum + f.size, 0) / 1024;
  return [
    ...overBudget('the unpacked package', unpacked, MAX_UNPACKED_KB),
    ...Object.entries(MAX_REACH_KB).flatMap(([subpath, max]) => overBudget(subpath, reachOf(pkgExports[subpath].default), max)),
  ];
};

const errors = [
  ...[...files].filter((f) => FORBIDDEN.test(f) || !ALLOWED.some((re) => re.test(f))).map((f) => `not allowed: ${f}`),
  ...targets
    .map((t) => t.replace(/^\.\//, ''))
    .filter((t) => !files.has(t))
    .map((t) => `exports target missing: ${t}`),
  ...(pack.name === 'patine-ui' ? checkBudgets() : []),
];

if (errors.length > 0) {
  console.error(`npm tarball check failed for ${path.basename(root)} (${files.size} files):\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`npm tarball OK for ${path.basename(root)}: ${files.size} files, ${Math.round(pack.size / 1024)} kB packed.`);
