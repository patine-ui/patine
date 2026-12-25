const fs = require('node:fs');
const path = require('node:path');

const patine = require('patine-ui');

const { REFERENCES, readComponents } = require('../scripts/skill');
const { SKILLS, TOPICS, designGuide } = require('./design');
const { PRO } = require('./pro');
const { TOOLS } = require('./server');

/** Our own types the skills write in backticks. */
const TYPES = new Set(['WalletStack']);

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
});

/** Names the skills write that are React Native's, a system's or another library's. */
const NOT_OURS = new Set(
  'Alert.alert Animated.timing Appbar BottomNavigation CardHeader Easing.bounce FAB Gesture.Pan KeyboardAvoidingView Menu Modal Pressable Snackbar TextInput AccessibilityInfo.announceForAccessibility DialogContent GestureHandlerRootView Fix Haptics Intl'.split(
    ' '
  )
);

describe.each(fs.readdirSync(SKILLS))('the skill %s', (name) => {
  const folder = path.join(SKILLS, name);
  const text = fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8');
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  const fields = Object.fromEntries([...front.matchAll(/^([\w-]+): ?(.*)$/gm)].map(([, key, value]) => [key, value]));

  // https://agentskills.io/specification: claude.ai refuses a skill with any other field.
  it('is one every client takes', () => {
    const known = ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'];
    expect(Object.keys(fields).filter((field) => !known.includes(field))).toEqual([]);
    expect(fields.name).toBe(name);
    expect(fields.description).toContain('Use ');
    expect(fields.description.length).toBeLessThanOrEqual(1024);
    // A colon and a space start a new field for a strict YAML reader.
    expect(fields.description).not.toMatch(/: /);
    expect(body.split('\n').length).toBeLessThan(500);
    const links = [...body.matchAll(/\]\((references\/[^)]+)\)/g)].map(([, link]) => link);
    expect(links.filter((link) => !fs.existsSync(path.join(folder, link)))).toEqual([]);
  });

  it('names only components, tools, commands and skills that exist', () => {
    const code = [...body.matchAll(/`([^`\n]+)`/g)].map(([, each]) => each);
    const components = code.map((each) => /^<?([A-Z][a-z][A-Za-z.]*)/.exec(each)?.[1]).filter(Boolean);
    expect([...new Set(components)].filter((each) => !(each in patine) && !NOT_OURS.has(each) && !TYPES.has(each))).toEqual([]);
    const tools = TOOLS.map((tool) => tool.name);
    const asked = [...body.matchAll(/\b(?:get|make|list|search)_[a-z_]+/g)].map(([each]) => each);
    expect(asked.filter((each) => !tools.includes(each))).toEqual([]);
    const commands = [...body.matchAll(/npx (?:-y )?@patine-ui\/(\w+)(?: (\w+))?/g)].map(([, bin, command]) => `${bin} ${command}`);
    expect(commands.filter((each) => !['mcp check', 'cli add', 'cli login'].includes(each))).toEqual([]);
    const skills = [...body.matchAll(/`([\w-]+)` skill/g)].map(([, each]) => each);
    expect(skills.filter((each) => !fs.existsSync(path.join(SKILLS, each)))).toEqual([]);
  });
});

it('has a guide for every topic, short enough to read', () => {
  for (const topic of Object.keys(TOPICS)) {
    const guide = designGuide(topic);
    expect(guide).toMatch(/^# /);
    expect(guide).toContain('## Check your own work');
    expect(guide.length).toBeLessThan(12_000);
  }
});
