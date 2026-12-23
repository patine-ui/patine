// Everything that touches the outside but the disk: the network, other programs, the terminal. Tests pass their own.
const { spawnSync } = require('node:child_process');
const os = require('node:os');
const readline = require('node:readline');
const { Writable } = require('node:stream');

const { Failure } = require('./errors');

/** Asks one question on stderr, so stdout stays clean. `hidden` shows nothing of what's typed. */
const ask = (question, { hidden = false } = {}) =>
  new Promise((resolve, reject) => {
    const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
    const input = readline.createInterface({
      input: process.stdin,
      output: hidden ? silent : process.stderr,
      terminal: true,
    });
    // After the terminal stops echoing, so nothing typed early shows.
    process.stderr.write(question);
    input.once('line', (answer) => {
      resolve(answer.trim());
      input.close();
    });
    // Ctrl+C and Ctrl+D close it without a line.
    input.once('close', () => {
      if (hidden) process.stderr.write('\n');
      reject(new Failure('Cancelled.'));
    });
  });

/** What coding agents set for the commands they run. Some give a real terminal, and a question there would wait for ever. */
const AGENT_ENV = ['CLAUDECODE', 'CURSOR_AGENT', 'CODEX_SANDBOX', 'CODEX_THREAD_ID', 'GEMINI_CLI', 'COPILOT_CLI', 'AI_AGENT'];

const isInteractive = ({ stdin, stderr, env }) => Boolean(stdin.isTTY && stderr.isTTY && !env.CI && !AGENT_ENV.some((name) => env[name]));

const createIo = () => ({
  cwd: process.cwd(),
  env: process.env,
  home: os.homedir(),
  platform: process.platform,
  interactive: isInteractive(process),
  fetch: globalThis.fetch,
  spawn: spawnSync,
  ask,
  out: (line) => process.stdout.write(`${line}\n`),
  error: (line) => process.stderr.write(`${line}\n`),
});

module.exports = { createIo, isInteractive };
