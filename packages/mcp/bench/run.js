// The benchmark: the same six briefs, given to a coding agent with Patine's docs alone and then with Patine's tools, each answer
// scored by `check`, by TypeScript and by drawing it.
//
//   node packages/mcp/bench/run.js                                   a dry run with the stub answers: proves the scoring, no agent
//   node packages/mcp/bench/run.js --docs llms-full.txt --repeat 5 --agent '<command>'
//
// The command runs once per answer in a new folder outside the repo, gets the task on stdin, and must write Screen.tsx there.
// PATINE_BENCH_ARM is `docs` or `tools`; for `tools` the folder also has mcp.json (Patine's server) and skills/patine/SKILL.md,
// which the command has to give the agent. For `docs` the command must give it neither.
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');

const { check } = require('../src/check');
const { REPO, tsconfig } = require('./workspace');
const BRIEFS = require('./briefs.json');

const ARMS = ['docs', 'tools'];
const AGENT_MINUTES = 15;
const SKILL = path.join(REPO, 'skills/patine/SKILL.md');

const HELP = {
  docs: 'The library docs are in docs/llms-full.txt (2 MB: search it, never read it whole).',
  tools:
    'The library docs are in docs/llms-full.txt (2 MB: search it, never read it whole). You also have the patine MCP server, with a `check` tool, and the skill in skills/patine/SKILL.md: read it first.',
};

const promptFor = (arm, { brief }) => `Build one React Native screen with patine-ui and @patine-ui/icons, for iOS, Android and the web.

${brief}

Write it to Screen.tsx in this folder, in TypeScript, as the default export, with sample data in the file. It is drawn inside a PatineProvider. Use no other packages. ${HELP[arm]}
`;

const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2));

/** A new app folder for one answer, holding what its arm may use. */
const makeWorkspace = (arm, docs) => {
  const folder = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-bench-')));
  writeJson(path.join(folder, 'package.json'), {
    name: 'app',
    private: true,
    dependencies: { expo: '*', 'patine-ui': '*', '@patine-ui/icons': '*' },
  });
  writeJson(path.join(folder, 'tsconfig.json'), tsconfig());
  if (docs) {
    fs.mkdirSync(path.join(folder, 'docs'));
    fs.copyFileSync(docs, path.join(folder, 'docs/llms-full.txt'));
  }
  if (arm === 'tools') {
    fs.mkdirSync(path.join(folder, 'skills/patine'), { recursive: true });
    fs.copyFileSync(SKILL, path.join(folder, 'skills/patine/SKILL.md'));
    writeJson(path.join(folder, 'mcp.json'), {
      mcpServers: {
        patine: {
          command: 'node',
          args: [path.join(REPO, 'packages/mcp/src/index.js')],
          env: { PATINE_DOCS: path.join(folder, 'docs/llms-full.txt') },
        },
      },
    });
  }
  return folder;
};

const answer = (folder, arm, brief, agent) => {
  if (!agent) {
    fs.copyFileSync(path.join(__dirname, 'stub', `${brief.id}.tsx`), path.join(folder, 'Screen.tsx'));
    return;
  }
  const result = spawnSync(agent, {
    cwd: folder,
    shell: true,
    input: promptFor(arm, brief),
    timeout: AGENT_MINUTES * 60_000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, PATINE_BENCH_ARM: arm },
  });
  fs.writeFileSync(path.join(folder, 'agent.log'), `${result.stdout ?? ''}\n${result.stderr ?? ''}\n${result.error ?? ''}`);
};

const typeErrors = (folder) => {
  const ts = require('typescript');
  const config = path.join(folder, 'tsconfig.json');
  const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(config, ts.sys.readFile).config, ts.sys, folder);
  const program = ts.createProgram([path.join(folder, 'Screen.tsx')], options);
  const source = program.getSourceFile(path.join(folder, 'Screen.tsx'));
  return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)].map((d) =>
    ts.flattenDiagnosticMessageText(d.messageText, ' ')
  );
};

const renderAll = (run, rows) => {
  // Under the repo, so Babel and Jest treat the answers as they do the library.
  const jobs = rows
    .filter((row) => row.answered)
    .map((row) => {
      const file = path.join(run, `${row.key}.tsx`);
      fs.copyFileSync(path.join(row.folder, 'Screen.tsx'), file);
      return {
        key: row.key,
        file,
        mustShow: BRIEFS.find((brief) => brief.id === row.brief).mustShow,
      };
    });
  if (jobs.length === 0) return {};
  writeJson(path.join(run, 'jobs.json'), jobs);
  execFileSync(path.join(REPO, 'node_modules/.bin/jest'), ['--config', path.join(__dirname, 'jest.config.js')], {
    cwd: REPO,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, PATINE_BENCH_RUN: run },
  });
  return JSON.parse(fs.readFileSync(path.join(run, 'render.json'), 'utf8'));
};

const summarize = (rows, arm) => {
  const own = rows.filter((row) => row.arm === arm);
  const count = (test) => `${own.filter(test).length}/${own.length}`;
  return {
    arm,
    'passes all': count((r) => r.passed),
    'clean check': count((r) => r.answered && r.check.length === 0),
    'type-checks': count((r) => r.answered && r.types.length === 0),
    draws: count((r) => r.render?.ok),
    'shows everything': count((r) => r.render?.ok && r.render.missing.length === 0),
    'mean seconds': Math.round(own.reduce((sum, r) => sum + r.seconds, 0) / own.length),
  };
};

const main = () => {
  const { values } = parseArgs({
    options: {
      agent: { type: 'string' },
      docs: { type: 'string' },
      repeat: { type: 'string', default: '1' },
    },
  });
  if (values.agent && !values.docs) throw new Error('A real run needs --docs, the llms-full.txt both arms get.');
  const repeat = Math.max(1, Number.parseInt(values.repeat, 10) || 1);
  const run = path.join(__dirname, '.runs', new Date().toISOString().replace(/[:.]/g, '-'));
  fs.mkdirSync(run, { recursive: true });

  const rows = [];
  // Arms take turns, so a slow hour or a changed service falls on both.
  for (let round = 1; round <= repeat; round++) {
    for (const brief of BRIEFS) {
      for (const arm of ARMS) {
        const folder = makeWorkspace(arm, values.docs && path.resolve(values.docs));
        const started = Date.now();
        answer(folder, arm, brief, values.agent);
        const seconds = (Date.now() - started) / 1000;
        const answered = fs.existsSync(path.join(folder, 'Screen.tsx'));
        rows.push({
          key: `${brief.id}-${arm}-${round}`,
          brief: brief.id,
          arm,
          round,
          folder,
          answered,
          seconds,
          check: answered ? check(['Screen.tsx'], folder).problems : [],
          types: answered ? typeErrors(folder) : [],
        });
      }
    }
  }
  const rendered = renderAll(run, rows);
  for (const row of rows) {
    row.render = rendered[row.key] ?? null;
    row.passed =
      row.answered &&
      !row.check.some((p) => p.severity === 'error') &&
      row.types.length === 0 &&
      !!row.render?.ok &&
      row.render.missing.length === 0;
  }
  writeJson(path.join(run, 'results.json'), { agent: values.agent ?? 'stub', repeat, rows });
  console.table(
    rows.map((row) => ({
      answer: row.key,
      passed: row.passed,
      check: row.check.length,
      types: row.types.length,
      draws: row.render?.ok ?? false,
      'not shown': row.render?.missing.join(', ') ?? '',
    }))
  );
  console.table(ARMS.map((arm) => summarize(rows, arm)));
  if (!values.agent) console.log('DRY RUN: both arms got the same stub answers, so this says nothing about either arm.');
  console.log(`Answers and full results: ${run}`);
};

main();
