// Prints the server.json the MCP Registry takes, from package.json, so the version and the name are written once. The registry
// reads `mcpName` from the package on npm, so publish there first:
//
//   node packages/mcp/scripts/server-json.js 0.5.0 > server.json && mcp-publisher publish
//
// The version is the release's: package.json in the repo stays at 0.0.0.
const pkg = require('../package.json');

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  process.stderr.write('Give the version on npm: node packages/mcp/scripts/server-json.js 0.5.0\n');
  process.exit(2);
}

const server = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
  name: pkg.mcpName,
  title: 'Patine UI',
  // The registry's limit is 100 characters.
  description: 'React Native UI components: props, examples, icons, and a check for the code an agent writes.',
  websiteUrl: pkg.homepage,
  repository: {
    url: 'https://github.com/patine-ui/patine',
    source: 'github',
    subfolder: pkg.repository.directory,
  },
  version,
  packages: [{ registryType: 'npm', identifier: pkg.name, version, transport: { type: 'stdio' } }],
};
if (server.description.length > 100) throw new Error('The description is over 100 characters');

process.stdout.write(`${JSON.stringify(server, null, 2)}\n`);
