// `npx @patine-ui/mcp agents`: writes a short block into the project's AGENTS.md, which every coding agent reads before it starts:
// the rules, and an index of what the installed patine-ui has. Run it again after an update; only the block changes.
const fs = require('node:fs');
const path = require('node:path');

const { kindOf, sectionsOf } = require('./docs');
const { PRO } = require('./pro');

const FILE = 'AGENTS.md';
const START = '<!-- patine:start -->';
const END = '<!-- patine:end -->';

const RULES = `## UI: patine-ui

Build screens with \`patine-ui\`, for iOS, Android and the web. Prefer looking it up to what you remember: it is not Tailwind and not the DOM.

- Before you use a component, read its page: the \`patine\` MCP server's \`get_component_docs\`, or \`grep -n "^## Date Picker$" node_modules/patine-ui/llms-full.txt\` and read on from that line (the file is over 1 MB: never read it whole).
- \`onPress\`, not \`onClick\`. \`style\`, not \`className\`. Text only inside \`<Text>\`. Colors and spacing from the theme.
- An icon beside a label is a prop: \`<Button startIcon={<Icon name="plus" />}>Add</Button>\`. Find names with \`search_icons\`.
- After writing a screen, run \`npx -y @patine-ui/mcp check <file>\` and fix what it reports.`;

/** `date: DatePicker, DatePickerField…`: a component page's import path and what it exports. */
const indexLine = (page) => {
  const props = sectionsOf(page).find(({ title }) => title === 'Props')?.text ?? '';
  const parts = [...props.matchAll(/^#### (\w+)/gm)].map(([, name]) => name);
  const folder = /['`]patine-ui\/([\w-]+)['`]/.exec(page.body)?.[1];
  return folder && parts.length > 0 ? [`- ${folder}: ${parts.join(', ')}`] : [];
};

/** The component pages the index can't place: a change on the site that would empty it stops the release (check-docs.js). */
const withoutPath = (pages) => pages.filter((page) => kindOf(page) === 'component' && indexLine(page).length === 0).map(({ name }) => name);

const blockOf = (pages) =>
  [
    START,
    RULES,
    `### What it has\n\n\`import { Button } from 'patine-ui'\` works for everything. In a native app, \`plugins: ['patine-ui/babel']\` in babel.config.js bundles only what is used. By path:\n\n${pages
      .filter((page) => kindOf(page) === 'component')
      .flatMap(indexLine)
      .join('\n')}`,
    `### Only in Patine Pro\n\nNot in \`patine-ui\`. With a license, \`npx @patine-ui/cli add <item>\` writes components/patine/<item>.tsx. Never ask for the key in the chat: the user runs \`npx @patine-ui/cli login\`. Items: ${PRO.pages.map(({ item }) => item).join(', ')}.`,
    END,
  ].join('\n\n');

/** The file with the block put in, or in place of the one it has. */
const withBlock = (text, block) => {
  const start = text.indexOf(START);
  const end = text.indexOf(END, start);
  if (start !== -1 && end !== -1) return text.slice(0, start) + block + text.slice(end + END.length);
  return `${text.trimEnd()}${text.trim() ? '\n\n' : ''}${block}\n`;
};

const USAGE = `Usage: npx @patine-ui/mcp agents [--check]

Writes Patine's rules and an index of its components into ${FILE}, between two comments. The rest of the file stays as it is.
--check writes nothing, and exits with 1 when the block is missing or out of date.`;

/** The command: returns what to print and the exit code. */
const runAgents = (args, cwd, pages) => {
  if (args.includes('--help') || args.includes('-h'))
    return {
      code: 0,
      output: USAGE,
    };
  const unknown = args.find((arg) => arg !== '--check');
  if (unknown)
    return {
      code: 2,
      output: `Unknown option ${unknown}\n\n${USAGE}`,
    };
  const file = path.join(cwd, FILE);
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const after = withBlock(before, blockOf(pages));
  if (after === before)
    return {
      code: 0,
      output: `${FILE} is up to date.`,
    };
  if (args.includes('--check'))
    return {
      code: 1,
      output: `${FILE} has no Patine block, or an old one. Run \`npx @patine-ui/mcp agents\`.`,
    };
  fs.writeFileSync(file, after);
  const claude = path.join(cwd, 'CLAUDE.md');
  const hint = fs.existsSync(claude) && !fs.readFileSync(claude, 'utf8').includes(`@${FILE}`);
  return {
    code: 0,
    output: `Wrote Patine's block to ${FILE}.${hint ? ` Claude Code reads CLAUDE.md here: add a line \`@${FILE}\` to it.` : ''}`,
  };
};

module.exports = {
  blockOf,
  runAgents,
  withBlock,
  withoutPath,
};
