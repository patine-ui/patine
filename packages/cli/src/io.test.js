const { PassThrough } = require('node:stream');

const { ask, isInteractive } = require('./io');

describe('isInteractive', () => {
  const terminal = { stdin: { isTTY: true }, stderr: { isTTY: true }, env: {} };

  it('asks a person at a terminal, and nobody else', () => {
    expect(isInteractive(terminal)).toBe(true);
    expect(isInteractive({ ...terminal, stdin: {} })).toBe(false);
    expect(isInteractive({ ...terminal, env: { CI: 'true' } })).toBe(false);
    // An agent's shell can be a real terminal: a question there would never be answered.
    expect(isInteractive({ ...terminal, env: { CLAUDECODE: '1' } })).toBe(false);
  });
});

describe('ask, hidden', () => {
  const type = async (...keys) => {
    const from = new PassThrough();
    const to = new PassThrough();
    const answer = ask('Key: ', { hidden: true, from, to });
    for (const key of keys) {
      from.write(key);
      await new Promise(setImmediate);
    }
    return [await answer, String(to.read())];
  };

  it('shows that a paste arrived, the same for any length, and never what it was', async () => {
    expect(await type('PATINE-1234\r')).toEqual(['PATINE-1234', 'Key: ••••••••\n']);
    expect(await type('PATINE', '-0', '\r')).toEqual(['PATINE-0', 'Key: ••••••••\n']);
  });

  it('shows nothing for nothing, and takes the dots back with the last letter', async () => {
    expect(await type('\r')).toEqual(['', 'Key: \n']);
    expect(await type('a', '\x7f', '\r')).toEqual(['', `Key: ••••••••${'\b \b'.repeat(8)}\n`]);
  });
});
