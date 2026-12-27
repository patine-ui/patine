const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { check, formatCheck, runCheck } = require('./check');
const { nearest } = require('./check.rules');
const { REPO, tsconfig } = require('../bench/workspace');

const jsx = (body, imports) => `import { ${imports} } from 'patine-ui';\nexport const Screen = () => (\n  ${body}\n);\n`;

/** One planted mistake a file: its code, the rule that must catch it, its line, and what the fix must say. */
const PLANTED = {
  'component that does not exist': [
    "import { DataGrid } from 'patine-ui';\nexport const Screen = () => <DataGrid />;\n",
    'unknown-export',
    1,
    'search_docs',
  ],
  'misspelt component': [
    "import { DatePickr } from 'patine-ui';\nexport const Screen = () => <DatePickr />;\n",
    'unknown-export',
    1,
    '`DatePicker`',
  ],
  'a part that is a prop': [
    "import { StatLabel } from 'patine-ui';\nexport const Screen = () => <StatLabel />;\n",
    'unknown-export',
    1,
    '`<Stat label={…}>`',
  ],
  'default import': [
    "import Button from 'patine-ui/button';\nexport const Screen = () => <Button>Save</Button>;\n",
    'unknown-export',
    1,
    'import { Button }',
  ],
  'dotted part': [jsx('<Card.Title>Plan</Card.Title>', 'Card'), 'unknown-export', 3, '`CardTitle`'],
  'icon that does not exist': [
    'import { Icon } from \'@patine-ui/icons\';\nexport const Screen = () => <Icon name="serch" />;\n',
    'bad-value',
    2,
    '`search`',
  ],
  'prop that does not exist': [jsx('<Button elevation={3}>Save</Button>', 'Button'), 'unknown-prop', 3, 'variant'],
  'misspelt prop': [jsx('<Button varient="outline">Save</Button>', 'Button'), 'unknown-prop', 3, '`variant`'],
  'is-prefixed prop': [jsx('<Button isLoading>Save</Button>', 'Button'), 'unknown-prop', 3, '`loading`'],
  'variant that does not exist': [jsx('<Button variant="primary">Save</Button>', 'Button'), 'bad-value', 3, 'secondary'],
  'value of the wrong type': [jsx('<Switch checked="yes" />', 'Switch'), 'bad-value', 3, 'Switch'],
  'wrong key in options': [
    jsx("<Select options={[{ name: 'One', value: 1 }]} value={1} onValueChange={() => {}} />", 'Select'),
    'bad-value',
    3,
    'Select',
  ],
  'wrong argument': [
    "import { toast } from 'patine-ui';\nexport const save = () => toast({ title: 'Saved' });\n",
    'bad-value',
    2,
    'get_component_docs("toast")',
  ],
  'required prop missing': [jsx('<Stat value={3} />', 'Stat'), 'missing-prop', 3, '`label`'],
  'import path that does not exist': [
    "import { Button } from 'patine-ui/buttons';\nexport const Screen = () => <Button>Save</Button>;\n",
    'wrong-path',
    1,
    "from 'patine-ui'",
  ],
  'shadcn import path': [
    "import { Button } from '@/components/ui/button';\nexport const Screen = () => <Button>Save</Button>;\n",
    'wrong-path',
    1,
    "from 'patine-ui'",
  ],
  'Patine component from React Native': [
    "import { HStack, View } from 'react-native';\nexport const Screen = () => <HStack><View /></HStack>;\n",
    'wrong-path',
    1,
    "from 'patine-ui'",
  ],
  'used without an import': [jsx('<Card><Badge>New</Badge></Card>', 'Card'), 'not-imported', 3, 'import { Badge }'],
  className: [jsx('<Button className="mt-4">Save</Button>', 'Button'), 'web-habit', 3, '`style`'],
  onClick: [jsx('<Button onClick={() => {}}>Save</Button>', 'Button'), 'web-habit', 3, '`onPress`'],
  'web tag': ['export const Screen = () => <div />;\n', 'web-habit', 1, '`Box`'],
  'text in a Patine box': [jsx('<VStack>Hello</VStack>', 'VStack'), 'raw-text', 3, '<Text>'],
  'text in a View': ["import { View } from 'react-native';\nexport const Screen = () => <View>Hello</View>;\n", 'raw-text', 2, '<Text>'],
  'a bare zero': [
    "import { View } from 'react-native';\nexport const Screen = ({ count }: { count: number }) => <View>{count && <View />}</View>;\n",
    'raw-text',
    2,
    'count > 0',
  ],
  'icon beside a label': [
    "import { Icon } from '@patine-ui/icons';\nimport { Button } from 'patine-ui';\nexport const Screen = () => <Button><Icon name=\"plus\" /> Add</Button>;\n",
    'raw-text',
    3,
    '`startIcon`',
  ],
  'icon-only button without a name': [
    'import { Icon } from \'@patine-ui/icons\';\nimport { Button } from \'patine-ui\';\nexport const Screen = () => <Button size="icon"><Icon name="bell" /></Button>;\n',
    'missing-name',
    3,
    'aria-label',
  ],
  'an IconButton without a name, said once': [
    "import { Icon } from '@patine-ui/icons';\nimport { IconButton } from 'patine-ui';\nexport const Screen = ({ go }: { go: () => void }) => <IconButton onPress={go}><Icon name=\"bell\" /></IconButton>;\n",
    'missing-name',
    3,
    'aria-label',
  ],
  'hard-coded color': [jsx("<Card style={{ backgroundColor: '#ffffff' }} />", 'Card'), 'hard-coded-color', 3, 'theme.colors.background'],
  'a press that does nothing': [jsx('<Button onPress={() => {}}>Save</Button>', 'Button'), 'dead-control', 3, 'leave the control out'],
  'a press that only logs': [jsx("<Button onPress={() => console.log('save')}>Save</Button>", 'Button'), 'dead-control', 3, 'does nothing'],
  'a row that says its own name': [
    jsx('<ListItem title="Language" onPress={() => toast(\'Language\')} />', 'ListItem, toast'),
    'dead-control',
    3,
    'does nothing',
  ],
  'a press that is coming soon': [
    jsx("<Button onPress={() => toast('Coming soon')}>Export</Button>", 'Button, toast'),
    'dead-control',
    3,
    'does nothing',
  ],
  'a dark mode nobody reads': [
    `import { useState } from 'react';
import { ListItem, Switch } from 'patine-ui';
export const Screen = () => {
  const [dark, setDark] = useState(false);
  return <ListItem title="Dark mode" trailing={<Switch aria-label="Dark mode" checked={dark} onCheckedChange={setDark} />} />;
};
`,
    'dead-control',
    5,
    'colorScheme',
  ],
  'an icon in a circle': [
    `import { Icon } from '@patine-ui/icons';
import { Box } from 'patine-ui';
export const Screen = () => <Box padding="lg" radius="full" background="surface"><Icon name="moon" size={40} /></Box>;
`,
    'generic-look',
    3,
    'get_design_guide',
  ],
  'Pro package': [
    "import { Receipt } from '@patine-ui/pro';\nexport const Screen = () => <Receipt />;\n",
    'pro-not-installed',
    1,
    'npx @patine-ui/cli add receipt',
  ],
  'Pro item not installed': [
    "import { Receipt } from '@/components/patine/receipt';\nexport const Screen = () => <Receipt />;\n",
    'pro-not-installed',
    1,
    'patine.dev/pricing',
  ],
  'Pro component from the free package': [
    "import { Receipt } from 'patine-ui';\nexport const Screen = () => <Receipt />;\n",
    'unknown-export',
    1,
    "Patine Pro's Receipt",
  ],
};

/** Right code that looks close to a mistake. */
const CLEAN = {
  labels: `import { Icon } from '@patine-ui/icons';
import { Badge, Button, Card, CardTitle, Text, useTheme, VStack } from 'patine-ui';
import { View } from 'react-native';

export const Screen = ({ count, note }: { count: number; note: React.ReactNode }) => {
  const { colors } = useTheme();
  return (
    <VStack gap="md">
      <Button size="icon" aria-label="Alerts"><Icon name="bell" /></Button>
      <Button startIcon={<Icon name="plus" />}>Add {count}</Button>
      <Card title="Plan" style={{ backgroundColor: colors.surface }}><CardTitle>Pro</CardTitle></Card>
      <View>{count > 0 && <Badge>{count}</Badge>}</View>
      <View>{note}</View>
      <View>{/* a comment */}</View>
      <Text key="a" style={{ color: '#fff' }}>On a photo</Text>
    </VStack>
  );
};
`,
  'spread props': `import { Button, type ButtonProps, Fab, type FabProps } from 'patine-ui';
export const Save = (props: ButtonProps) => <Button {...props} />;
export const Add = (props: FabProps) => <Fab {...props} />;
`,
  'controls that work': `import { useState } from 'react';
import { Button, PatineProvider, Switch, toast, Toaster } from 'patine-ui';
export const Screen = ({ save, mute }: { save: () => void; mute: () => void }) => {
  const [dark, setDark] = useState(false);
  return (
    <PatineProvider colorScheme={dark ? 'dark' : 'light'}>
      <Button onPress={save}>Save</Button>
      <Button onPress={() => { mute(); toast('Mute'); }}>Mute</Button>
      <Button onPress={() => toast('Copied')}>Copy</Button>
      <Switch aria-label="Dark mode" checked={dark} onCheckedChange={setDark} />
      <Toaster />
    </PatineProvider>
  );
};
`,
  'own components': `const Chip = ({ className }: { className: string }) => null;
export const Screen = () => <Chip className="x" />;
`,
};

const writeApp = (files) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'patine-check-')));
  fs.writeFileSync(path.join(root, 'tsconfig.json'), JSON.stringify(tsconfig()));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ dependencies: { expo: '*', 'patine-ui': '*' } }));
  for (const [name, code] of Object.entries(files)) fs.writeFileSync(path.join(root, name), code);
  return root;
};

const fileOf = (name) => `${name.replace(/\W+/g, '-')}.tsx`;

describe('check', () => {
  let root;
  let result;
  beforeAll(() => {
    root = writeApp({
      ...Object.fromEntries(Object.entries(PLANTED).map(([name, [code]]) => [fileOf(name), code])),
      ...Object.fromEntries(Object.entries(CLEAN).map(([name, code]) => [fileOf(`ok ${name}`), code])),
    });
    result = check([], root);
  }, 120_000);
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  it.each(Object.entries(PLANTED))('catches: %s', (name, [, rule, line, fix]) => {
    const found = result.problems.filter((p) => p.file === fileOf(name));
    expect(found.map((p) => [p.rule, p.line])).toEqual([[rule, line]]);
    expect(`${found[0].message} ${found[0].fix}`).toContain(fix);
  });

  it.each(Object.keys(CLEAN))('leaves right code alone: %s', (name) => {
    expect(result.problems.filter((p) => p.file === fileOf(`ok ${name}`))).toEqual([]);
  });

  it('says once a file that no Toaster shows its toasts', () => {
    const code =
      "import { toast } from 'patine-ui';\nexport const save = () => toast('Saved');\nexport const send = () => toast('Sent');\n";
    const app = writeApp({ 'save.ts': code });
    expect(check([], app).problems.map(({ rule, line }) => [rule, line])).toEqual([['no-toaster', 2]]);
    // Found where it is, also when only the other file is checked.
    fs.writeFileSync(path.join(app, 'App.tsx'), jsx('<Toaster />', 'Toaster'));
    expect(check(['save.ts'], app).problems).toEqual([]);
    fs.rmSync(app, { recursive: true, force: true });
  }, 120_000);

  it('finds nothing wrong in the example app', () => {
    // A playground shows a component by itself: its rows have nowhere to go.
    const isDemo = ({ file, rule }) => rule === 'dead-control' && file.endsWith('playgrounds.tsx');
    expect(check([path.join(REPO, 'apps/example/src')], REPO).problems.filter((problem) => !isDemo(problem))).toEqual([]);
  }, 120_000);

  it('exits with 1 on an error, 0 on a warning, and 2 when it cannot run', () => {
    expect(runCheck([fileOf('misspelt prop')], root).code).toBe(1);
    expect(runCheck([fileOf('hard-coded color')], root).code).toBe(0);
    expect(runCheck(['nowhere'], root)).toEqual({ code: 2, output: `No such file or folder: ${path.join(root, 'nowhere')}` });
    expect(runCheck(['--fix'], root).code).toBe(2);
  }, 120_000);
});

describe('formatCheck', () => {
  const problem = {
    file: 'a.tsx',
    line: 3,
    column: 5,
    rule: 'unknown-prop',
    severity: 'error',
    message: 'No such prop.',
    fix: 'Use another.',
  };

  it('gives the place, the reason and the fix, and stops at the limit', () => {
    expect(formatCheck({ files: 1, version: '1.0.0', problems: [problem] })).toBe(
      'a.tsx:3:5 error unknown-prop\n  No such prop.\n  Fix: Use another.\n\n1 error and 0 warnings in 1 file against patine-ui 1.0.0.'
    );
    expect(formatCheck({ files: 1, version: '1.0.0', problems: [problem, problem] }, 1)).toContain('and 1 more');
    expect(formatCheck({ files: 2, version: '1.0.0', problems: [] })).toBe('No problems in 2 files against patine-ui 1.0.0.');
  });
});

describe('nearest', () => {
  it('offers a near miss and nothing far off', () => {
    expect(nearest('varient', ['size', 'variant'])).toBe('variant');
    expect(nearest('isDisabled', ['design', 'disabled'])).toBe('disabled');
    expect(nearest('elevation', ['size', 'variant'])).toBeNull();
  });
});
