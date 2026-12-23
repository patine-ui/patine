// Checks a real llms-full.txt the way the MCP server reads it, before a release ships it: `node check-docs.js [file]`.
const fs = require('node:fs');
const path = require('node:path');

const { withoutPath } = require('../src/agents');
const { findPage, parsePages } = require('../src/docs');

const UI = path.resolve(__dirname, '../../ui');
const MIN_PAGES = 100;
const MAX_PAGE_CHARS = 100_000;

/** Every component the package exports: the folders `src/index.ts` names, so an internal one such as `core/animation` isn't asked for. */
const exportedComponents = () => {
  const src = path.join(UI, 'src');
  const index = fs.readFileSync(path.join(src, 'index.ts'), 'utf8');
  const files = [...index.matchAll(/^export \* from '\.\/(.+)';$/gm)].map(([, folder]) => path.join(folder, 'index.ts'));
  const names = files.flatMap((file) =>
    [...fs.readFileSync(path.join(src, file), 'utf8').matchAll(/^export \{([^}]*)\}/gm)].flatMap(([, list]) =>
      list.split(',').map((name) => name.trim().split(' as ').pop())
    )
  );
  return [...new Set(names)].filter((name) => /^[A-Z][A-Za-z]*[a-z][A-Za-z]*$/.test(name)).sort();
};

const problemsOf = (text, components) => {
  const pages = parsePages(text);
  const missing = components.filter((name) => !findPage(pages, name));
  const huge = pages.filter((page) => page.body.length > MAX_PAGE_CHARS).map((page) => page.name);
  const placeless = withoutPath(pages);
  return [
    ...(placeless.length > 0 ? [`No import path or props for the AGENTS.md index: ${placeless.join(', ')}`] : []),
    ...(pages.length < MIN_PAGES ? [`Only ${pages.length} pages; expected at least ${MIN_PAGES}.`] : []),
    ...(findPage(pages, 'Button')?.name === 'Button' ? [] : ['"Button" does not open the Button page.']),
    ...(missing.length > 0 ? [`No page for: ${missing.join(', ')}`] : []),
    ...(huge.length > 0 ? [`Pages over ${MAX_PAGE_CHARS} characters: ${huge.join(', ')}`] : []),
  ];
};

if (require.main === module) {
  const file = process.argv[2] ?? path.join(UI, 'llms-full.txt');
  const components = exportedComponents();
  const problems = problemsOf(fs.readFileSync(file, 'utf8'), components);
  if (problems.length > 0) {
    console.error(`${file}\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`The MCP server reads ${file}: all ${components.length} components have a page.`);
}

module.exports = {
  exportedComponents,
  problemsOf,
};
