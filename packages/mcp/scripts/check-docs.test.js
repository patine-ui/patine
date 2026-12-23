const { exportedComponents, problemsOf } = require('./check-docs');

const page = (name) => `## ${name}\n\nAbout ${name}.`;
const site = (names) => `# Patine\n\n${names.map(page).join('\n\n---\n\n')}\n`;
const many = ['Button', 'Card', ...Array.from({ length: 100 }, (_, i) => `Page ${i}`)];

describe('check-docs', () => {
  it('passes a file with a page for every component', () => {
    expect(problemsOf(site(many), ['Button', 'Card'])).toEqual([]);
  });

  it('fails when the pages run together or a component has none', () => {
    expect(problemsOf(site(many).replaceAll('\n---\n', '\n'), ['Button'])[0]).toMatch(/^Only 1 pages/);
    expect(problemsOf(site(many), ['Button', 'Kazoo'])).toEqual(['No page for: Kazoo']);
  });

  it("fails when a component's page doesn't say its import path", () => {
    const text = `${site(many)}\n---\n\n## Kite\n\nLive demo: https://patine.dev/components/kite\n`;
    expect(problemsOf(text, ['Button'])).toEqual(['No import path or props for the AGENTS.md index: Kite']);
  });

  it('reads the components the library exports', () => {
    expect(exportedComponents()).toEqual(expect.arrayContaining(['Button', 'CardHeader', 'DatePicker', 'BaseModal']));
  });

  it('leaves out what stays inside the library', () => {
    expect(exportedComponents()).not.toContain('DragArea');
  });
});
