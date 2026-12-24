// What only Patine Pro has, for search to point at after the free results. pro.json is written by scripts/pro.js from the
// private repo, so nothing here imports Pro. Pure, so it's testable.
const { termsOf } = require('./docs');
const { searchIcons } = require('./icons');
const PRO = require('./pro.json');

const PRICING = 'https://patine.dev/pricing';
const FOLDER = '@/components/patine';

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** How to get a Pro item, under every Pro result. */
const PRO_NOTE = `Pro items are source files behind a license (${PRICING}). The user runs \`npx patine login\` once with their key; then \`npx patine add <item>\` writes components/patine/<item>.tsx and installs its packages. Import from '${FOLDER}/<item>'. There is no @patine-ui/pro package.`;

/** The command that adds an item, and the import once it's there. */
const addCommand = ({ item }) => `npx patine add ${item}`;
const importOf = ({ item, exports: [main] }) => `import { ${main} } from '${FOLDER}/${item}'`;

/** A page of the docs that is a Pro item's, by its title, its item name or a component it exports. */
const proPageOf = (name) => {
  const wanted = squash(name);
  return (
    PRO.pages.find((page) => [page.name, page.item].some((each) => squash(each) === wanted)) ??
    PRO.pages.find((page) => page.exports.some((each) => squash(each) === wanted)) ??
    // `ReceiptPaper` is the Receipt page's, whoever made it up.
    PRO.pages.find((page) => page.name.length > 4 && wanted.startsWith(squash(page.name)))
  );
};

/** A free piece needs no license, unless it draws with Skia: the package that waits for Skia only comes to a key. */
const needsLicense = (page) => !page.free || page.needs.includes('@shopify/react-native-skia');

/** What stands at the top of an item's page: all it takes to have it in the app. */
const proHeader = (page) => {
  const needs = page.needs.join(' ');
  const note = needsLicense(page)
    ? " It's a free piece, but the package it's built on only comes through the Pro registry today, which asks for a license key."
    : " It's free and MIT.";
  return [
    `Patine ${page.free ? '' : 'Pro '}${page.category}, not part of patine-ui.${page.free ? note : ''}`,
    `Add: \`${addCommand(page)}\` (${needsLicense(page) ? `needs a license: ${PRICING}; the user runs \`npx patine login\` first` : 'no license needed'})`,
    `Import: \`${importOf(page)}\``,
    `Exports: ${page.exports.join(', ')}`,
    ...(needs
      ? [`Native packages: ${needs}. The add command installs what is missing; wrap the app's root in GestureHandlerRootView.`]
      : []),
    ...(page.needs.includes('@shopify/react-native-skia') ? ['Web: run `npx setup-skia-web public` once, for Skia.'] : []),
  ].join('\n');
};

const toLine = (page) => `- [Pro ${page.category}] ${page.name}: ${page.description} \`${addCommand(page)}\``;

/** Whether an item answers a question: one that shares one word of a long question is chance, and it's the item that costs money. */
const isAbout = (page, query) => {
  const terms = termsOf(query);
  const text = `${page.name} ${page.tags} ${page.description}`.toLowerCase();
  return terms.filter((term) => text.includes(term)).length * 2 >= terms.length;
};

/** A docs search's Pro matches: pieces, blocks and screens, with what they are and how to add them. */
const searchProPages = (query, limit = 3, exclude = []) =>
  searchIcons(termsOf(query).join(' '), PRO.pages.length, PRO.pages)
    .filter((page) => !exclude.includes(page.name) && isAbout(page, query))
    .slice(0, limit)
    .map(toLine);

/** An icon search's Pro matches: icons beyond the free set. */
const searchProIcons = (query, limit = 10) =>
  searchIcons(query, limit, PRO.icons).map((icon) => `- [Pro] ${icon.name} (${icon.category}): ${icon.tags}`);

const PRO_ICON_USAGE = `Pro icons: \`npx patine add icons\` (needs a license: ${PRICING}), then \`import { Icon } from '${FOLDER}/icons'\`. It has the free names too.`;

module.exports = {
  PRO,
  PRO_ICON_USAGE,
  PRO_NOTE,
  addCommand,
  importOf,
  isAbout,
  proHeader,
  proPageOf,
  searchProIcons,
  searchProPages,
  toLine,
};
