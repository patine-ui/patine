const { parsePages } = require('./docs');
const { INSTRUCTIONS, TOOLS, handle, needsDocs } = require('./server');

const pages = parsePages(`## Button

> React Native Button

A pressable button. It has variants.

Live demo: https://patine.dev/components/button

### When to use

- To save.

### Install

Import it from \`patine-ui/button\`.

### Examples

A long example.

### Props

#### Button

| Prop |
| --- |
| \`variant\` |

---

## Theming

Colors and dark mode.
`);
const call = (method, params) =>
  handle(pages, '1.0.0', {
    jsonrpc: '2.0',
    id: 1,
    method,
    params,
  });

describe('handle', () => {
  it('initializes with the tools capability', () => {
    expect(call('initialize', { protocolVersion: '2025-03-26' }).result).toMatchObject({
      protocolVersion: '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'patine', version: '1.0.0' },
    });
  });

  it('answers a version it knows, and never repeats one it does not', () => {
    const versionFor = (protocolVersion) => call('initialize', { protocolVersion }).result.protocolVersion;
    expect(versionFor('2025-11-25')).toBe('2025-11-25');
    expect(versionFor('2099-01-01')).toBe('2025-11-25');
  });

  it('answers clients that name the version in every request', () => {
    const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' };
    expect(call('server/discover', { _meta }).result).toMatchObject({
      resultType: 'complete',
      supportedVersions: ['2026-07-28'],
      instructions: INSTRUCTIONS,
      cacheScope: 'public',
    });
    expect(call('tools/list', { _meta }).result).toMatchObject({ resultType: 'complete', cacheScope: 'public' });
    expect(call('tools/call', { _meta, name: 'search_icons', arguments: { query: 'bell' } }).result.resultType).toBe('complete');
    const refused = call('tools/list', { _meta: { 'io.modelcontextprotocol/protocolVersion': '2030-01-01' } }).error;
    expect(refused).toMatchObject({ code: -32022, data: { supported: ['2026-07-28'], requested: '2030-01-01' } });
    // An older client gets none of the new fields.
    expect(call('tools/list').result.resultType).toBeUndefined();
  });

  it('says what each tool is for, that none of them writes, and fits what clients keep', () => {
    for (const tool of TOOLS) {
      expect(tool.title).toBeTruthy();
      expect(tool.annotations).toEqual({ readOnlyHint: true, openWorldHint: false });
      expect(tool.inputSchema.additionalProperties).toBe(false);
      expect(tool.description.length).toBeLessThan(1024);
    }
    // Claude Code keeps 4,096 characters and Codex reads the first 512 on their own.
    expect(INSTRUCTIONS.length).toBeLessThan(2048);
    expect(INSTRUCTIONS.slice(0, 512)).toContain('run check');
  });

  it('knows which tools wait for the docs', () => {
    const waits = (name) => needsDocs({ method: 'tools/call', params: { name } });
    expect(TOOLS.map(({ name }) => name).filter(waits)).toEqual(['list_components', 'get_component_docs', 'search_docs']);
    expect(needsDocs({ method: 'tools/list' })).toBe(false);
  });

  it('ignores notifications', () => {
    expect(handle(pages, '1.0.0', { jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull();
  });

  it('lists the tools', () => {
    expect(call('tools/list').result.tools.map((t) => t.name)).toEqual([
      'get_recipe',
      'make_theme',
      'get_design_guide',
      'list_components',
      'get_component_docs',
      'search_docs',
      'search_icons',
      'check',
    ]);
  });

  it('finds icons and says how to use them', () => {
    const found = call('tools/call', { name: 'search_icons', arguments: { query: 'notification' } }).result.content[0].text;
    expect(found).toContain('- bell (communication)');
    expect(found).toContain("from '@patine-ui/icons'");
    expect(call('tools/call', { name: 'search_icons', arguments: { query: 'zzzz' } }).result.content[0].text).toContain('No icon matched');
  });

  it('serves a page, a list and search results', () => {
    expect(call('tools/call', { name: 'get_component_docs', arguments: { name: 'button' } }).result.content[0].text).toContain(
      'A pressable button.'
    );
    const listed = call('tools/call', { name: 'list_components' }).result.content[0].text;
    expect(listed).toContain('## Free components (patine-ui)\n- Button: A pressable button.');
    expect(listed).toContain('## Guides\n- Theming: Colors and dark mode.');
    expect(listed).toContain('`npx @patine-ui/cli add receipt`');
    const guides = call('tools/call', { name: 'list_components', arguments: { kind: 'guides' } }).result.content[0].text;
    expect(guides).toBe('## Guides\n- Theming: Colors and dark mode.');
    expect(call('tools/call', { name: 'search_docs', arguments: { query: 'dark mode' } }).result.content[0].text).toContain('## Theming');
  });

  it('lists free results first, then Pro ones tagged Pro with how to get them', () => {
    const docs = call('tools/call', { name: 'search_docs', arguments: { query: 'theming receipt' } }).result.content[0].text;
    expect(docs.indexOf('## Theming')).toBeLessThan(docs.indexOf('## Patine Pro'));
    expect(docs).toContain('[Pro signature piece] Receipt');
    expect(docs).toContain('https://patine.dev/pricing');
    const icons = call('tools/call', { name: 'search_icons', arguments: { query: 'notification' } }).result.content[0].text;
    expect(icons).toContain('- [Pro] ');
  });

  it('cuts a page to what writing needs, and gives the rest when asked', () => {
    const page = (args) =>
      call('tools/call', { name: 'get_component_docs', arguments: { name: 'Button', ...args } }).result.content[0].text;
    expect(page()).toContain('`variant`');
    expect(page()).toContain('Not shown: Examples.');
    expect(page()).toContain('- To save.');
    expect(page()).not.toContain('A long example.');
    expect(page({ view: 'examples' })).toContain('A long example.');
    expect(page({ view: 'full' })).toContain('- To save.');
  });

  it("opens a Pro item with its command and import, even when the docs don't have its page", () => {
    const { content, isError } = call('tools/call', { name: 'get_component_docs', arguments: { name: 'Banking' } }).result;
    expect(isError).toBe(false);
    expect(content[0].text).toContain('`npx @patine-ui/cli add bank`');
    expect(content[0].text).toContain("import { BankScreen } from '@/components/patine/bank'");
  });

  it('opens several components in one call, and says which it does not know', () => {
    const { content, isError } = call('tools/call', { name: 'get_component_docs', arguments: { name: 'Button, Buton, Theming' } }).result;
    expect(isError).toBe(false);
    expect(content[0].text).toContain('# Button');
    expect(content[0].text).toContain('No page named "Buton". Did you mean Button?');
    expect(content[0].text).toContain('# Theming');
  });

  it('finds the icons of a whole screen in one call', () => {
    const found = call('tools/call', { name: 'search_icons', arguments: { query: 'notification, delete, zzzz' } }).result.content[0].text;
    expect(found).toContain('## notification\n- bell');
    expect(found).toContain('## delete\n- ');
    expect(found).toContain('No icon matched "zzzz"');
  });

  it('gives a recipe, a theme and a design guide, or says what there is', () => {
    const answer = (name, args) => call('tools/call', { name, arguments: args }).result;
    expect(answer('get_recipe', { screen: 'log in' }).content[0].text).toContain('title="sign-in.tsx"');
    expect(answer('get_recipe', { screen: 'spaceship' })).toMatchObject({ isError: true });
    expect(answer('get_recipe', { screen: 'spaceship' }).content[0].text).toContain('- paywall:');
    expect(answer('make_theme', { brand: '#2F5BEA' }).content[0].text).toContain('title="theme.ts"');
    expect(answer('make_theme', { brand: 'blue' })).toMatchObject({ isError: true });
    expect(answer('get_design_guide', { topic: 'cooking' }).content[0].text).toContain('- motion:');
    // The names every object has are not topics.
    expect(answer('get_design_guide', { topic: 'constructor' })).toMatchObject({ isError: true });
  });

  it('checks nothing without a path, and says when a path is wrong', () => {
    expect(call('tools/call', { name: 'check', arguments: {} }).result.isError).toBe(true);
    const missing = call('tools/call', { name: 'check', arguments: { paths: ['no/such/file.tsx'] } }).result;
    expect(missing.isError).toBe(true);
    expect(missing.content[0].text).toContain('No such file or folder');
  });

  it('reports a missing page and unknown methods', () => {
    expect(call('tools/call', { name: 'get_component_docs', arguments: { name: 'Zeppelin' } }).result.isError).toBe(true);
    expect(call('tools/call', { name: 'get_component_docs', arguments: { name: 'Buton' } }).result.content[0].text).toContain(
      'Did you mean Button?'
    );
    expect(call('tools/call', { name: 'nope' }).error.code).toBe(-32602);
    expect(call('resources/list').error.code).toBe(-32601);
  });

  it('survives malformed messages', () => {
    expect(handle(pages, '1.0.0', null)).toBeNull();
    expect(handle(pages, '1.0.0', 42)).toBeNull();
    expect(call('tools/call', { name: 'search_docs', arguments: null }).result.isError).toBe(true);
  });
});
