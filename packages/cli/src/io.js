// Everything that touches the outside but the disk: the network, other programs, the terminal. Tests pass their own.
const { spawnSync } = require('node:child_process');
const os = require('node:os');
const readline = require('node:readline');
const { Writable } = require('node:stream');

const { Failure } = require('./errors');

/** Stands for a hidden answer: always this long, so it says that a paste arrived and nothing about it. */
const DOTS = '••••••••';

/** Asks one question on stderr, so stdout stays clean. `hidden` shows dots in place of what's typed. */
const ask = (question, { hidden = false, from = process.stdin, to = process.stderr } = {}) =>
  new Promise((resolve, reject) => {
    const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
    const input = readline.createInterface({
      input: from,
      output: hidden ? silent : to,
      terminal: true,
    });
    // After the terminal stops echoing, so nothing typed early shows.
    to.write(question);
    let shown = false;
    const showDots = () => {
      const typed = input.line.length > 0;
      if (typed !== shown) to.write(typed ? DOTS : '\b \b'.repeat(DOTS.length));
      shown = typed;
    };
    // After readline's own listener, so its line has the key already. Enter empties the line, and the dots stay.
    const onKey = (_text, key) => key?.name === 'return' || key?.name === 'enter' || showDots();
    if (hidden) from.on('keypress', onKey);
    input.once('line', (answer) => {
      resolve(answer.trim());
      input.close();
    });
    // Ctrl+C and Ctrl+D close it without a line.
    input.once('close', () => {
      from.off('keypress', onKey);
      if (hidden) to.write('\n');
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

module.exports = { ask, createIo, isInteractive };
