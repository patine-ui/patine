# @patine-ui/mcp

An [MCP](https://modelcontextprotocol.io) server that gives coding agents the [Patine UI](https://github.com/patine-ui/patine)
docs, and more than docs: whole screens to start from, a theme from your brand color, design guides, icons by meaning, and a
check of the code it wrote. It reads `llms-full.txt` from the `patine-ui` installed in
your project, so answers match your version and work offline. Zero dependencies.

## Add it

Claude Code:

```sh
claude mcp add patine -- npx -y @patine-ui/mcp
```

Cursor (`.cursor/mcp.json`), Claude Desktop and others, in their MCP file:

```json
{
  "mcpServers": {
    "patine": { "command": "npx", "args": ["-y", "@patine-ui/mcp"] }
  }
}
```

VS Code reads `.mcp.json` at the project's root, with two more fields:

```json
{
  "mcpServers": {
    "patine": { "type": "stdio", "command": "npx", "args": ["-y", "@patine-ui/mcp"], "tools": ["*"] }
  }
}
```

An older setup in `.vscode/mcp.json`, which names the list `servers`, still works until VS Code removes it.

[Where that file is in each client](https://patine.dev/docs/resources/mcp).

## Tools

All of them only read.

| Tool | Does |
|---|---|
| `get_recipe` | A whole working screen to start from, in one file, with its loading, empty and failed states and its wide layout: `{ "screen": "log in" }` |
| `make_theme` | A theme file for light and dark from a brand color and a mood, with each contrast measured: `{ "brand": "#0B6E4F", "mood": "warm" }` |
| `get_design_guide` | Design rules with numbers, examples and a checklist, by topic: `look`, `motion`, `layout`, `color`, `type`, `accessibility`, `forms`, `states` |
| `list_components` | Everything there is, one line each; `kind` takes `components`, `pro` or `guides` |
| `get_component_docs` | How to write a component, or several at once, e.g. `{ "name": "List, Switch" }`: an example, the rules, the props. `view` takes `props`, `examples` or `full` |
| `search_docs` | What to build with, from a task in plain words: free results, then Patine Pro's |
| `search_icons` | Icons in the free set ([`@patine-ui/icons`](../icons)) by name or meaning, a screen's worth in one call: `{ "query": "notification, delete" }`; then matching Pro icons |
| `check` | What's wrong with the code in `{ "paths": ["src/screens/Home.tsx"] }`, each with its line, reason and fix |

Set `PATINE_DOCS=/path/to/llms-full.txt` to read another copy. Without `patine-ui` installed it fetches the docs site's copy.

Free results always come first. Anything only in [Patine Pro](https://patine.dev/pricing) is tagged, with the command that adds it
and its import.

## Write your AGENTS.md

```sh
npx -y @patine-ui/mcp agents
```

Puts Patine's rules and an index of every component, about 5 kB, into the project's `AGENTS.md`, between two comments. Run it
again after an update; `--check` exits with 1 when it's out of date.

## Check your code

The same `check`, from a terminal or CI:

```sh
npx @patine-ui/mcp check src
```

It finds components, props, values and import paths that don't exist, required props left out, web habits that break on iOS and
Android (`className`, `onClick`, `<div>`, text outside `Text`), icon-only buttons without a name, hard-coded colors, buttons that
do nothing, toasts with no `Toaster` to show them, the big icon in a circle most generated screens open with, and Pro items that
aren't installed. It exits with 1 on an error, 0 with only warnings or nothing, and 2 when it can't run. `--json` prints data.

It reads your code with your project's own TypeScript (5 or 6), against the types of the `patine-ui` you have installed, so what it
knows always matches your version. [What it catches and what it doesn't](https://patine.dev/docs/resources/mcp#check-your-code).

## Maintainers

`check` keeps no list of components or props: it reads them from the installed types. Its tests run it on this repo's source, with
one planted mistake per file and the example app as code that must stay clean, so a release that changes a prop is tested with it.

`node packages/mcp/bench/run.js` runs the benchmark: the same six briefs with the docs alone and with the tools, scored by `check`,
TypeScript and a render. Without `--agent` it's a dry run on stub answers. The header of `bench/run.js` says what a real run needs.

`src/recipes/` holds the screens `get_recipe` gives. Tests type check them, run `check` on them and draw them on a phone and a
desktop, in light and dark. `get_design_guide` reads the repo's design skills (`skills/`), which a release copies into the package.

`src/pro.json`, the list of what only Pro has, is generated: run `pnpm --filter @patine-ui/mcp pro` on a machine with the
private repo after Pro's pieces, apps or icons change. Don't edit it by hand.

The skill's references (`skills/patine-react-native-ui/references/`) are generated too, from the library's types: run
`pnpm --filter @patine-ui/mcp skill` after a component or a prop changes. A test fails until you do. `pro` runs it as well.

Each release lists its version in the [MCP Registry](https://registry.modelcontextprotocol.io) (`.github/workflows/mcp-registry.yml`), with the
`server.json` that `node packages/mcp/scripts/server-json.js <version>` prints.
