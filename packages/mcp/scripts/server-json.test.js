const { spawnSync } = require('node:child_process');
const path = require('node:path');

const print = (version) => spawnSync(process.execPath, [path.join(__dirname, 'server-json.js'), version], { encoding: 'utf8' });

describe('server-json', () => {
  it('names the package and the version that are on npm', () => {
    const server = JSON.parse(print('1.2.3').stdout);
    expect(server.name).toBe('io.github.patine-ui/patine');
    expect(server.version).toBe('1.2.3');
    expect(server.packages).toEqual([
      { registryType: 'npm', identifier: '@patine-ui/mcp', version: '1.2.3', transport: { type: 'stdio' } },
    ]);
  });

  it.each(['v1.2.3', '1.2', ''])('refuses %p, which is not a version', (version) => {
    expect(print(version)).toMatchObject({
      status: 2,
      stdout: '',
    });
  });
});
