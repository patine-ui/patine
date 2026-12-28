# @patine-ui/cli

Adds [Patine Pro](https://patine.dev/pricing) pieces and apps to a React Native or Expo project, as files you can change.
How a Pro item moves comes as a compiled package beside it, `@patine-pro/core`, which installs with your key; the free
pieces need no key and are whole source. The CLI writes the files and installs the packages they need with your project's own package manager. Zero dependencies; needs
Node 20 or newer.

Looking for the component library? That is [`patine-ui`](https://www.npmjs.com/package/patine-ui).

## Use it

```sh
npx @patine-ui/cli login
npx @patine-ui/cli add receipt swipe-deck
```

The registry gives the free pieces without a key; everything else needs `npx @patine-ui/cli login` first.

| Command | Does |
|---|---|
| `npx @patine-ui/cli login` | Checks your license key and saves it for this computer |
| `npx @patine-ui/cli logout` | Takes the saved key off this computer. The license stays yours |
| `npx @patine-ui/cli add <item...>` | Writes the items and what they need, installs their packages, and ends with code to paste |
| `npx @patine-ui/cli list` | Lists the items |

| Flag | Does |
|---|---|
| `--yes`, `-y` | Asks nothing: takes the usual folder and keeps files you changed |
| `--overwrite` | Puts our version in place of files you changed. Your changes in them are lost, so commit first: `git diff` then shows what changed |
| `--dry-run` | Shows what `add` would write and install, and does nothing |
| `--cwd <folder>` | Runs in another folder |
| `--key <key>` | The license key. `PATINE_KEY` does the same and stays out of your shell's history |
| `--registry <address>` | Another registry, or `PATINE_REGISTRY` |

Exit codes: 0 done, 1 failed, 2 used wrongly.

## With a coding agent

Run `npx @patine-ui/cli login` yourself, once, in your own terminal: an agent never needs your key, so don't paste it into a chat. After
that the agent runs `npx @patine-ui/cli add receipt --dry-run` to see what it would write, then `npx @patine-ui/cli add receipt --yes`. Without a
terminal, in CI, or started by an agent, the command asks nothing: it stops with exit code 2 and says which flag to pass.

## Where files go

In the folder `aliases.components` of your `components.json` names, if you have one. Otherwise it asks once and remembers the
answer in `patine.json`: commit it. A file you changed is never replaced unless you say so, and nothing is ever deleted.

In an Expo project, the packages your SDK has a version for go through `npx expo install`; the rest through npm, pnpm, Yarn
or Bun. A package you already have stays at its version unless an item needs a later one.

## Where your key is kept

`login` writes two lines:

- the key, in your own `~/.npmrc`, outside every project, so it can't be committed;
- the registry's address, in the project's `.npmrc`. It holds no secret: commit it, and teammates need only the key. A Team has one, which its developers share.

If your home folder is itself in git and doesn't ignore `.npmrc`, the file gets `${PATINE_KEY}` in place of the key, and you set
that variable in your shell. Yarn 2 and later don't read `.npmrc`: `login` prints the lines for `.yarnrc.yml`.

In CI, set `PATINE_KEY` as a secret and run `login` before you install. It never asks anything there.

Behind a proxy, set `NODE_USE_ENV_PROXY=1` (Node 22.21 or 24 and newer) so Node uses your `HTTPS_PROXY`.

## With shadcn

The registry is a shadcn registry, so `npx shadcn@latest add @patine-pro/receipt` keeps working, and both write to the same
place when you have a `components.json`. [How to set it up](https://patine.dev/docs/pro/installation).
