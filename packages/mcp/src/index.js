#!/usr/bin/env node
// Patine UI's MCP server over stdio, and two commands that run once and exit: `npx @patine-ui/mcp check src` and
// `npx @patine-ui/mcp agents`. The docs come from the patine-ui installed in the current project (so they match its version), from
// PATINE_DOCS if set, or from the docs site as a last resort.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const { runAgents } = require('./agents');
const { runCheck } = require('./check');
const { parsePages } = require('./docs');
const { handle, needsDocs } = require('./server');

const DOCS_URL = 'https://patine.dev/llms-full.txt';
const { version } = require('../package.json');

/** The folder and the apps of a monorepo under it: an agent often starts at the root, where patine-ui isn't installed. */
const appFolders = (cwd) => [
  cwd,
  ...['apps', 'packages'].flatMap((group) => {
    const folder = path.join(cwd, group);
    return fs.existsSync(folder) ? fs.readdirSync(folder).map((name) => path.join(folder, name)) : [];
  }),
];

const localDocs = () => {
  if (process.env.PATINE_DOCS) return fs.readFileSync(process.env.PATINE_DOCS, 'utf8');
  for (const folder of appFolders(process.cwd())) {
    try {
      const pkg = require.resolve('patine-ui/package.json', { paths: [folder] });
      return fs.readFileSync(path.join(path.dirname(pkg), 'llms-full.txt'), 'utf8');
    } catch {}
  }
  return null;
};

const loadDocs = async () => {
  const local = localDocs();
  if (local) return local;
  const response = await fetch(DOCS_URL);
  if (!response.ok) throw new Error(`${response.status} from ${DOCS_URL}`);
  return response.text();
};

const NO_DOCS = `Couldn't load the Patine docs. Install patine-ui in this project, or set PATINE_DOCS to a copy of ${DOCS_URL}.`;

let loaded;
/** The docs, read once and only when a tool asks for them: the server answers its first request at once. */
const readPages = () => {
  loaded ??= loadDocs()
    .then(parsePages)
    .catch((error) => {
      loaded = undefined;
      throw new Error(`${NO_DOCS} (${error.message})`);
    });
  return loaded;
};

const failure = (id, code, message) => ({
  jsonrpc: '2.0',
  id,
  error: {
    code,
    message,
  },
});
const toolError = (id, text) => ({
  jsonrpc: '2.0',
  id,
  result: {
    resultType: 'complete',
    content: [{ type: 'text', text }],
    isError: true,
  },
});

const answer = async (line) => {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return failure(null, -32700, 'Parse error');
  }
  try {
    return handle(needsDocs(message) ? await readPages() : [], version, message);
  } catch (error) {
    // The agent reads a tool's own error, and can do something about it.
    if (needsDocs(message)) return toolError(message.id, error.message);
    return failure(message?.id ?? null, -32603, 'Internal error');
  }
};

const print = ({ code, output }) => {
  process.exitCode = code;
  (code === 2 ? process.stderr : process.stdout).write(`${output}\n`);
};

const main = async () => {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'check') return print(runCheck(args, process.cwd()));
  if (command === 'agents') return print(runAgents(args, process.cwd(), await readPages()));
  if (command) return print({ code: 2, output: `Unknown command ${command}. Use \`check\` or \`agents\`, or none to start the server.` });
  const input = readline.createInterface({ input: process.stdin });
  input.on('line', async (line) => {
    if (!line.trim()) return;
    const response = await answer(line);
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  });
};

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(2);
});
