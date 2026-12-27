# Contributing

Thanks for helping out! The repo is a pnpm monorepo: the library in `packages/ui/`, the free icons in `packages/icons/`, the MCP server in `packages/mcp/`, the CLI in `packages/cli/`, and an Expo example app in `apps/example/` that renders the library source, so edits hot-reload.

## Quick start

```sh
git clone https://github.com/patine-ui/patine.git
cd patine
pnpm install   # also installs the git hooks
pnpm web       # example app in the browser (or pnpm ios / pnpm android)
```

The docs site is maintained in a separate repo. If your change affects what users see or call, describe it in the PR and the maintainer updates the docs.

Before opening a pull request, run `pnpm lint && pnpm typecheck && pnpm test`. CI runs the same checks.

## Scripts

| Command | What it does |
|---|---|
| `pnpm web` | Example app in the browser |
| `pnpm ios` | Example app in the iOS Simulator |
| `pnpm android` | Example app in the Android emulator |
| `pnpm test` | Jest + React Native Testing Library |
| `pnpm lint` | The `exports` map and Babel plugin names are current, then Biome: lint, format and import order |
| `pnpm format` | Fix whatever lint can fix |
| `pnpm typecheck` | TypeScript, including tests |
| `pnpm build` | Compile to `lib/` (ESM + `.d.ts`) |
| `pnpm --filter patine-ui gen:emoji` | Regenerate the emoji data from emojibase |
| `pnpm --filter patine-ui gen:countries` | Regenerate the country data |
| `pnpm --filter patine-ui gen:timezones` | Regenerate the time zone data |

## Project structure

`packages/ui/src/` is grouped by category (`core`, `foundations`, `display`, `feedback`, `navigation`, `actions`, `overlays`, `inputs`, `pickers`, `ai`), with one folder per component family inside. Each is published as a flat subpath, `patine-ui/<folder>`. They build on `overlays/sheet` (bottom sheets) and `core` (theme, shared hooks and utils). Imports only flow one way: feature → `overlays/sheet` → `core`.

Every folder has the same layout:

```
src/inputs/select/
├─ Select.tsx        components render only
├─ components/             smaller render-only parts
├─ hooks/                  state and event handling
├─ select.utils.ts         pure logic
├─ select.utils.test.ts    unit tests for every util
├─ select.types.ts
├─ select.constants.ts
├─ select.styles.ts
├─ Select.test.tsx   interaction tests
└─ index.ts                the folder's public API
```

Where new code goes:

- **Pure logic** (calculations, filtering, date math) goes in `<feature>.utils.ts`, with a unit test next to it.
- **State and event handling** goes in a hook under `hooks/`.
- **Components** only render: they call hooks and utils, with no inline logic.
- **Types, constants and styles** go in their own `<feature>.*.ts` files, never inside components.

The components and their prop playgrounds are listed once, in `apps/example/src/catalog/`. A new component or prop control goes there.

## Conventions

- Tests sit next to the file they test.
- Use arrow functions: `export const fn = () =>`, not `export function`.
- Returned objects with two or more properties go one property per line. A Biome plugin enforces it, and `pnpm format` fixes it.
- Imports come in three blocks separated by a blank line: React and React Native, other packages, then our own code.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `refactor(select):`, `docs:` and so on.

## Checks

The pre-commit hook formats and lints the staged files and runs typecheck, and the commit-msg hook checks the message. On every pull request, CI runs lint, typecheck, tests and the build, and checks the PR title.

## Pull requests

- Pull requests are squash-merged, so the **PR title** becomes the commit message on `master`. It must be a [Conventional Commit](https://www.conventionalcommits.org): `fix(select): …`, `feat(date): …`, `docs: …`.
- `fix:` and `feat:` titles end up in the changelog and trigger a release. `docs:`, `refactor:`, `test:`, `ci:` and `chore:` don't.
- New logic comes with a unit test next to it.

## Releases

You don't need to bump versions or edit `CHANGELOG.md`. [release-please](https://github.com/googleapis/release-please) does both, driven by the commit messages on `master`:

- `fix:` makes a patch release, `feat:` a minor one, and a `!` or a `BREAKING CHANGE:` footer a major one.
- Only commits that touch `packages/ui/` trigger a release.
- After every merge, release-please updates a `chore(release): vX.Y.Z` pull request with the version bump and the [changelog](packages/ui/CHANGELOG.md) entry. Nothing ships while it stays open.
- Merging that PR tags the version, creates the GitHub release and publishes to npm.
- To pick the version yourself, add a `Release-As: 1.0.0` footer to a commit.

## Bugs and ideas

Open an [issue](https://github.com/patine-ui/patine/issues) with the platform (iOS, Android, web), React Native or Expo version, and a minimal example.
