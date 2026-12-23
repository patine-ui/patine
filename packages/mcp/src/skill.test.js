const fs = require('node:fs');
const path = require('node:path');

const { REFERENCES, readComponents } = require('../scripts/skill');
const { PRO } = require('./pro');

const RUN = 'Run `pnpm --filter @patine-ui/mcp skill`';
const read = (file) => fs.readFileSync(path.join(REFERENCES, file), 'utf8');

/** `Button.variant`: the component and prop names a reference file writes. */
const writtenIn = (file) =>
  read(file)
    .split(/^\*\*/m)
    .slice(1)
    .flatMap((part) => {
      const [name] = part.split('**');
      const block = /^[^\n]*\n```ts\n([\s\S]*?)\n```/.exec(part)?.[1] ?? '';
      return [name, ...[...block.matchAll(/^('?[\w$-]+'?)\??: /gm)].map(([, prop]) => `${name}.${prop}`)];
    });

describe('the skill', () => {
  it(`has every component and prop of the library, and no other. ${RUN}`, () => {
    const folders = readComponents();
    expect(folders.length).toBeGreaterThan(60);
    const inLibrary = folders.flatMap(({ folder, components }) =>
      components.flatMap(({ name, props }) => [`${folder}: ${name}`, ...props.map((prop) => `${folder}: ${name}.${prop.name}`)])
    );
    const files = fs.readdirSync(REFERENCES).filter((file) => !['index.md', 'pro.md'].includes(file));
    const inSkill = files.flatMap((file) => writtenIn(file).map((name) => `${path.basename(file, '.md')}: ${name}`));
    expect(inLibrary.filter((name) => !inSkill.includes(name))).toEqual([]);
    expect(inSkill.filter((name) => !inLibrary.includes(name))).toEqual([]);
  }, 60_000);

  it(`has every Pro item. ${RUN}`, () => {
    const pro = read('pro.md');
    expect(PRO.pages.filter(({ item, name }) => !pro.includes(`**${name}** \`${item}\``)).map(({ item }) => item)).toEqual([]);
    expect(pro.match(/^- \*\*/gm)).toHaveLength(PRO.pages.length);
  });

  // https://agentskills.io/specification: claude.ai refuses a skill with any other field.
  it('is a skill every client takes', () => {
    const folder = path.dirname(REFERENCES);
    const text = fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8');
    const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
    const fields = Object.fromEntries([...front.matchAll(/^([\w-]+): ?(.*)$/gm)].map(([, key, value]) => [key, value]));
    const known = ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'];
    expect(Object.keys(fields).filter((field) => !known.includes(field))).toEqual([]);
    expect(fields.name).toBe(path.basename(folder));
    expect(fields.description.length).toBeLessThanOrEqual(1024);
    expect(body.split('\n').length).toBeLessThan(500);
    const links = [...body.matchAll(/\]\((references\/[^)]+)\)/g)].map(([, link]) => link);
    expect(links.filter((link) => !fs.existsSync(path.join(folder, link)))).toEqual([]);
  });
});
