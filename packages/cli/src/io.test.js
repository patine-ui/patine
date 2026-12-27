const { isInteractive } = require('./io');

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
