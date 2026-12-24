#!/usr/bin/env node
// Runs on any Node far enough to say which one it needs, so nothing else loads before the check.
const { engines } = require('../package.json');

if (Number(process.versions.node.split('.')[0]) < Number(engines.node.slice(2))) {
  process.stderr.write(
    `This needs Node ${engines.node.slice(2)} or newer, and this is ${process.version}. Update Node and run it again.\n`
  );
  process.exitCode = 1;
} else {
  const { run } = require('./cli');
  const { createIo } = require('./io');
  // `list | head` closes the pipe early. That isn't a fault, and an `add` still has files to write.
  process.stdout.on('error', (error) => {
    if (error.code !== 'EPIPE') throw error;
  });
  run(process.argv.slice(2), createIo()).then((code) => {
    process.exitCode = code;
  });
}
