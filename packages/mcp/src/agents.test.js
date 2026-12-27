const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { runAgents, withBlock } = require('./agents');
const { parsePages } = require('./docs');

const pages = parsePages(
  '## Date Picker\n\nPicks a day.\n\nLive demo: https://patine.dev/components/date-picker\n\n### Install\n\nFrom `patine-ui/date`.\n\n### Props\n\n#### DatePicker\n\n#### DatePickerField\n'
);

describe('agents', () => {
  let app;
  const read = () => fs.readFileSync(path.join(app, 'AGENTS.md'), 'utf8');
  beforeEach(() => {
    app = fs.mkdtempSync(path.join(os.tmpdir(), 'patine-agents-'));
  });
  afterEach(() => fs.rmSync(app, { recursive: true, force: true }));

  it('writes the rules and the index, keeps the rest of the file, and changes nothing the second time', () => {
    fs.writeFileSync(path.join(app, 'AGENTS.md'), '# My app\n\nUse tabs.\n');
    expect(runAgents(['--check'], app, pages).code).toBe(1);
    expect(runAgents([], app, pages).code).toBe(0);
    const first = read();
    expect(first).toMatch(/^# My app\n\nUse tabs\.\n\n<!-- patine:start -->/);
    expect(first).toContain('- date: DatePicker, DatePickerField');
    expect(runAgents([], app, pages).output).toContain('up to date');
    expect(runAgents(['--check'], app, pages).code).toBe(0);
    expect(read()).toBe(first);
    // Vercel's index that agents did best with was 8 kB: a file read in full before every task has to stay small.
    expect(first.length).toBeLessThan(8000);
  });

  it('replaces only its own block', () => {
    const text = 'before\n\n<!-- patine:start -->old<!-- patine:end -->\n\nafter\n';
    expect(withBlock(text, 'new')).toBe('before\n\nnew\n\nafter\n');
  });

  it('says when CLAUDE.md does not include it', () => {
    fs.writeFileSync(path.join(app, 'CLAUDE.md'), '# Rules\n');
    expect(runAgents([], app, pages).output).toContain('@AGENTS.md');
  });

  it('refuses an option it does not know', () => {
    expect(runAgents(['--force'], app, pages).code).toBe(2);
  });
});
