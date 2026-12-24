// The MCP protocol over JSON-RPC 2.0: what this server is, the tool list, and the tools. A request in, a response out; only `check`
// reads files, the ones it's asked to. It answers both kinds of client: those that open with `initialize` (up to 2025-11-25), and
// those that name the version in every request (2026-07-28).
const { CheckError, check, formatCheck } = require('./check');
const { findPage, kindOf, searchPages, suggest, summarize, viewOf } = require('./docs');
const { searchIcons } = require('./icons');
const { PRO, PRO_ICON_USAGE, PRO_NOTE, isAbout, proHeader, proPageOf, searchProIcons, searchProPages, tagOf, toLine } = require('./pro');

/** The versions that open with `initialize`, the latest first: it answers one of these. */
const HANDSHAKE_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
/** The versions a request names in its `_meta`. */
const STATELESS_VERSIONS = ['2026-07-28'];
const META = 'io.modelcontextprotocol';
const UNSUPPORTED_VERSION = -32022;
/** The tool list and what the server says of itself change with a release only. */
const CACHE = {
  ttlMs: 60 * 60 * 1000,
  cacheScope: 'public',
};

/** Read first by every client, and by some only this: the first 512 characters stand alone. */
const INSTRUCTIONS = `Patine UI (patine-ui): React Native components for iOS, Android and the web (Expo, React Native Web). Use these tools when a project has patine-ui, or to build or change a screen with it. Look every component up before you write it: search_docs for a task, get_component_docs for props. Never guess a prop, an import or an icon name. After writing, run check on the files and fix what it reports.

- It is not Tailwind and not the DOM: onPress, style and theme tokens; text goes inside <Text>.
- Wrap the app once in <PatineProvider>, and mount one <Toaster /> last in the root if you call toast().
- Everything is a named export of 'patine-ui'. Icons are in '@patine-ui/icons': search_icons gives the names.
- Results tagged Pro (signature pieces, blocks, apps, more icons) are not in patine-ui. The user needs a license and runs \`npx @patine-ui/cli login\` in their own terminal: never ask for the key in the chat. Then \`npx @patine-ui/cli add <item>\` writes the source into the project. Without a license, offer the closest free component. The pieces tagged Free take the same command and need no license.`;

const READ_ONLY = {
  readOnlyHint: true,
  openWorldHint: false,
};

const TOOLS = [
  {
    name: 'list_components',
    title: 'List components',
    description:
      'Everything Patine has, by kind, one line each: free components, Pro signature pieces, blocks and apps, and the guides. Call it once to plan a screen or when a search finds nothing. About 4,000 tokens; with `kind`, 1,000 to 2,000.',
    inputSchema: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['components', 'pro', 'guides'],
          description: 'Only the free components, only the Pro items, or only the guides (install, theming, forms, i18n…)',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'get_component_docs',
    title: 'Read a component',
    description:
      'How to write one component, Pro item or guide, as Markdown. By default: what it is, a working example, its rules and its props, 1,000 to 3,000 tokens. Call it for every component you are about to use, several in parallel. Takes any exported name ("Button", "CardHeader", "DatePickerField", "toast"), a Pro item ("Receipt", "Banking") or a guide ("Theming", "Installation", "Forms"). A Pro page opens with its add command and import.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'A component, an export, a Pro item or a guide, e.g. "Select"' },
        view: {
          type: 'string',
          enum: ['summary', 'props', 'examples', 'full'],
          default: 'summary',
          description:
            'props: the props of every part on the page. examples: all its code examples. full: the whole page, with accessibility, platform notes and questions',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'search_docs',
    title: 'Search the docs',
    description:
      'Find what to build with, from a task or a behaviour in plain words: "date range with a minimum stay", "confirm before deleting", "dark mode", "stack of bank cards". Returns the best free components and guides, then Pro items, each with what it is and the line that matched. Follow with get_component_docs on the ones you pick.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'What the screen needs, in a few words' },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 5, description: 'How many free results' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'search_icons',
    title: 'Find an icon',
    description:
      'The names of icons in the free set (@patine-ui/icons), by name or meaning: "notification", "arrow left", "delete". Call it before you write any <Icon name="…" />: a guessed name fails the type check. Then come matching Pro icons, tagged Pro.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'A name or a meaning, one idea a call' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 20, description: 'How many free icons' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'check',
    title: 'Check your code',
    description:
      "Check code you wrote against the patine-ui installed in this project: components, props, values and import paths that don't exist, missing required props, web habits that break on iOS and Android (className, onClick, div, text outside Text), icon-only buttons without a name, hard-coded colours, and Pro items that aren't installed. Each problem has its file, line, reason and fix. Run it after writing or changing a screen, fix what it reports, and run it again until it's clean. It reads files and changes none.",
    inputSchema: {
      type: 'object',
      properties: {
        paths: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'Files or folders, absolute or from the project root, e.g. ["src/screens/Home.tsx"]',
        },
      },
      required: ['paths'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
];

/** The tools that read the docs: the rest answer without them. */
const DOCS_TOOLS = new Set(['list_components', 'get_component_docs', 'search_docs']);

/** The most problems one answer lists, so a first run on a large app stays readable. */
const MAX_PROBLEMS = 50;
const MAX_LIMIT = 50;

const ICON_USAGE =
  "Use: `import { Icon } from '@patine-ui/icons'` then `<Icon name=\"bell\" />`, or `import { Glyph, iconBell } from '@patine-ui/icons'` to ship only that icon.";

const text = (value, isError = false) => ({
  content: [{ type: 'text', text: value }],
  isError,
});

const limitOf = (value, usual) => Math.min(MAX_LIMIT, Math.max(1, Math.floor(Number(value)) || usual));

const listPages = (pages, only) => {
  const lineOf = (page) => `- ${page.name}: ${summarize(page)}`;
  const freePieces = PRO.pages.filter((page) => page.free);
  const sections = {
    components: ['Free components (patine-ui)', pages.filter((page) => kindOf(page) === 'component').map(lineOf)],
    pro: ['Patine Pro', [...PRO.pages.filter((page) => !page.free), ...freePieces].map(toLine)],
    guides: ['Guides', pages.filter((page) => kindOf(page) === 'guide').map(lineOf)],
  };
  return Object.entries(sections)
    .filter(([kind, [, lines]]) => (!only || kind === only) && lines.length > 0)
    .map(([kind, [title, lines]]) => `## ${title}\n${lines.join('\n')}${kind === 'pro' ? `\n\n${PRO_NOTE}` : ''}`)
    .join('\n\n');
};

const searchDocs = (pages, query, limit) => {
  const results = searchPages(pages, query, limit + 3);
  const isPro = ({ page }) => !['guide', 'component'].includes(kindOf(page)) || page.title.endsWith('(Pro)');
  const lineOf = ({ page, snippet }) => {
    const lead = summarize(page);
    return `${lead}${snippet && !snippet.startsWith(lead) ? `\n  ${snippet}` : ''}`;
  };
  const free = results
    .filter((result) => !isPro(result))
    .slice(0, limit)
    .map((result) => `## ${result.page.name}\n${lineOf(result)}`);
  const proDocs = results
    .filter((result) => {
      const item = proPageOf(result.page.name);
      return isPro(result) && (!item || isAbout(item, query));
    })
    .slice(0, 3);
  const pro = [
    ...proDocs.map((result) => {
      const item = proPageOf(result.page.name);
      return `- ${item ? tagOf(item) : '[Pro]'} ${result.page.name}: ${lineOf(result)}${item ? `\n  \`npx @patine-ui/cli add ${item.item}\`` : ''}`;
    }),
    ...searchProPages(
      query,
      3 - proDocs.length,
      proDocs.map(({ page }) => page.name)
    ),
  ];
  return [...free, ...(pro.length > 0 ? [`## Patine Pro\n${pro.join('\n')}\n\n${PRO_NOTE}`] : [])].join('\n\n');
};

const callTool = (pages, name, args) => {
  switch (name) {
    case 'list_components':
      return text(listPages(pages, args.kind));
    case 'get_component_docs': {
      const asked = String(args.name ?? '').trim();
      if (!asked) return text('Say which one, e.g. { "name": "Select" }.', true);
      const page = findPage(pages, asked);
      const pro = (page && kindOf(page) !== 'component' && proPageOf(page.name)) || (!page && proPageOf(asked));
      if (!page && pro) return text(`# ${pro.name}\n\n${proHeader(pro)}\n\n${pro.description}\n\nIts page: ${pro.url}.md`);
      if (page)
        return text(
          `# ${page.name}\n\n${pro ? `${proHeader(pro)}\n\n` : ''}${viewOf(page, {
            view: args.view,
            name: asked,
            skip: pro ? 'Install' : undefined,
          })}`
        );
      const close = suggest(pages, asked);
      return text(
        `No page named "${asked}".${close.length > 0 ? ` Did you mean ${close.join(', ')}?` : ''} Describe what you need to search_docs, or see list_components.`,
        true
      );
    }
    case 'search_docs': {
      const query = String(args.query ?? '').trim();
      if (!query) return text('Say what you need, e.g. { "query": "date range with a minimum stay" }.', true);
      return text(
        searchDocs(pages, query, limitOf(args.limit, 5)) ||
          `Nothing in Patine matches "${query}". Try one plainer word, or list_components for everything there is. If it isn't there, build it from Box, HStack, VStack and Text with the theme's tokens.`
      );
    }
    case 'search_icons': {
      const query = String(args.query ?? '').trim();
      const limit = limitOf(args.limit, 20);
      const icons = searchIcons(query, limit);
      const pro = searchProIcons(query, Math.min(limit, 10));
      const sections = [
        ...(icons.length > 0 ? [`${icons.map((i) => `- ${i.name} (${i.category}): ${i.tags}`).join('\n')}\n\n${ICON_USAGE}`] : []),
        ...(pro.length > 0 ? [`## Patine Pro\n${pro.join('\n')}\n\n${PRO_ICON_USAGE}`] : []),
      ];
      return sections.length > 0
        ? text(sections.join('\n\n'))
        : text(`No icon matched "${query}". Try a simpler word, e.g. "trash" for delete.`);
    }
    case 'check': {
      const paths = Array.isArray(args.paths) ? args.paths.filter((p) => typeof p === 'string') : [];
      if (paths.length === 0) return text('Give the files or folders to check, e.g. { "paths": ["src"] }.', true);
      try {
        return text(formatCheck(check(paths), MAX_PROBLEMS));
      } catch (error) {
        if (error instanceof CheckError) return text(error.message, true);
        throw error;
      }
    }
    default:
      return null;
  }
};

/** Whether a message needs the docs to be answered, so the rest needn't wait for them. */
const needsDocs = (message) => message?.method === 'tools/call' && DOCS_TOOLS.has(message.params?.name);

/** The response to one JSON-RPC message, or `null` for a notification. */
const handle = (pages, version, message) => {
  const { id, method, params } = message !== null && typeof message === 'object' ? message : {};
  if (id === undefined || id === null) return null;
  const serverInfo = {
    name: 'patine',
    title: 'Patine UI',
    version,
    websiteUrl: 'https://patine.dev',
  };
  const asked = params?._meta?.[`${META}/protocolVersion`];
  const isStateless = asked !== undefined || method === 'server/discover';
  const reply = (result, extra) => ({
    jsonrpc: '2.0',
    id,
    result: isStateless
      ? {
          resultType: 'complete',
          ...result,
          ...extra,
          _meta: { [`${META}/serverInfo`]: serverInfo },
        }
      : result,
  });
  const fail = (code, msg, data) => ({
    jsonrpc: '2.0',
    id,
    error: {
      code,
      message: msg,
      ...(data && { data }),
    },
  });
  if (asked !== undefined && !STATELESS_VERSIONS.includes(asked))
    return fail(UNSUPPORTED_VERSION, 'Unsupported protocol version', {
      supported: STATELESS_VERSIONS,
      requested: asked,
    });
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: HANDSHAKE_VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : HANDSHAKE_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo,
        instructions: INSTRUCTIONS,
      });
    case 'server/discover':
      return reply(
        {
          supportedVersions: STATELESS_VERSIONS,
          capabilities: { tools: {} },
          instructions: INSTRUCTIONS,
        },
        CACHE
      );
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS }, CACHE);
    case 'tools/call': {
      const result = callTool(pages, params?.name, params?.arguments ?? {});
      return result ? reply(result) : fail(-32602, `Unknown tool: ${params?.name}`);
    }
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
};

module.exports = {
  INSTRUCTIONS,
  TOOLS,
  handle,
  needsDocs,
};
