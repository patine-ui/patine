# @patine-ui/mcp

An [MCP](https://modelcontextprotocol.io) server that gives coding agents the [Patine UI](https://github.com/patine-ui/patine)
docs: list the components, read a component's page, search them, find icons by meaning, and check the code it wrote. It reads `llms-full.txt` from the `patine-ui` installed in
your project, so answers match your version and work offline. Zero dependencies.

## Add it

Claude Code:

```sh
claude mcp add patine -- npx -y @patine-ui/mcp
```

Cursor, Windsurf, VS Code and others (`mcp.json`):

```json
{
  "mcpServers": {
    "patine": { "command": "npx", "args": ["-y", "@patine-ui/mcp"] }
  }
}
```

## Tools

| Tool | Does |
|---|---|
| `list_components` | Every docs page with a one-line summary |
| `get_component_docs` | One page as Markdown, e.g. `{ "name": "DatePicker" }` |
| `search_docs` | The best pages for a query, with a snippet; then matching Patine Pro charts, blocks and app templates |
| `search_icons` | Icons in the free set ([`@patine-ui/icons`](../icons)) by name or meaning, e.g. `{ "query": "notification" }`; then matching Pro icons and brand logos |
| `check` | What's wrong with the code in `{ "paths": ["src/screens/Home.tsx"] }`, each with its line, reason and fix |

Set `PATINE_DOCS=/path/to/llms-full.txt` to read another copy. Without `patine-ui` installed it fetches the docs site's copy.

Free results always come first. Anything only in [Patine Pro](https://patine.dev/pricing) comes after them under
"Patine Pro", each tagged `[Pro]` with a one-line description, its docs link and how to get it.

## Check your code

The same `check`, from a terminal or CI:

```sh
npx @patine-ui/mcp check src
```

It finds components, props, values and import paths that don't exist, required props left out, web habits that break on iOS and
Android (`className`, `onClick`, `<div>`, text outside `Text`), icon-only buttons without a name, hard-coded colours, and Pro items
that aren't installed. It exits with 1 on an error, 0 with only warnings or nothing, and 2 when it can't run. `--json` prints data.

It reads your code with your project's own TypeScript (5 or 6), against the types of the `patine-ui` you have installed, so what it
knows always matches your version. [What it catches and what it doesn't](https://patine.dev/docs/resources/check).

## Maintainers

`check` keeps no list of components or props: it reads them from the installed types. Its tests run it on this repo's source, with
one planted mistake per file and the example app as code that must stay clean, so a release that changes a prop is tested with it.

`node packages/mcp/bench/run.js` runs the benchmark: the same six briefs with the docs alone and with the tools, scored by `check`,
TypeScript and a render. Without `--agent` it's a dry run on stub answers. The header of `bench/run.js` says what a real run needs.

`src/pro.json`, the list of what only Pro has, is generated: run `pnpm --filter @patine-ui/mcp pro` on a machine with the
private repo after Pro's pages, icons or brand logos change. Don't edit it by hand.
