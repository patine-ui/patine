// Pure helpers over llms-full.txt: split it into pages, find one by name, search them, and cut one down to what a screen needs. No
// I/O here, so it's testable.

/** The longest line of a page a search shows. */
const SNIPPET_CHARS = 240;

/** The words of a question that say nothing about what it's after. */
const STOP_WORDS = new Set(
  'a an and any app are as at be build by can component components do does for from how i in is it library make me my need of on one or patine please props react native screen should show that the there this to ui use used user using want what when where which with you'.split(
    ' '
  )
);

/** Pages that repeat the others, or are about the repo: never the answer to a search. They open by name. */
const NOT_SEARCHED = new Set(['For AI assistants', 'MCP and agents', 'MCP server and agent setup', 'Contributing']);

/** A heading match counts this many times more than a match in the text. */
const HEADING_WEIGHT = 5;

/** How llms-full.txt joins its pages: a rule, then the next page's `## ` title. A page's own rules never come before one. */
const PAGE_BREAK = /\n---\n+(?=## )/;

/**
 * One entry per docs page. The first section is the file's intro followed by the first page. A page may open with two titles,
 * its SEO title and then its own: the site drops the first when it's empty, so both forms are read.
 */
const parsePages = (text) =>
  text
    .replace(/\r\n/g, '\n')
    .split(PAGE_BREAK)
    .map((section) => /(?:^|\n)## (.+)\n+(?:## (.+)\n)?([\s\S]*)$/.exec(section.replace(/^[\s\S]*?(?=^## )/m, '')))
    .filter(Boolean)
    .map(([, title, name, body]) => ({
      title: title.trim(),
      name: (name ?? title).trim(),
      body: body.trim(),
    }));

/** `SearchField` reads as "search field". */
const splitNames = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2');

const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const squash = (s) => normalize(s).replaceAll(' ', '');

const headingsOf = (page) => page.body.match(/^#{2,6} .+$/gm) ?? [];

/** How strongly a page is about an exported name that isn't its title: in a heading, in backticks, then just imported. */
const mentions = (page, name) => {
  const count = (text, pattern) => text.match(new RegExp(pattern, 'g'))?.length ?? 0;
  return (
    count(headingsOf(page).join('\n'), `\\b${name}\\b`) * HEADING_WEIGHT +
    count(page.body, `\`<?${name}\\b`) +
    Math.min(1, count(page.body, `\\b${name}\\b`)) / 2
  );
};

/** The page that covers an exported name, such as `CardHeader` or `useToast`, which has no page of its own. */
const pageMentioning = (pages, query) => {
  const name = query.trim();
  if (!/^\w+$/.test(name)) return null;
  const scores = pages.map((page) => mentions(page, name));
  const best = Math.max(0, ...scores);
  return best > 0 ? pages[scores.indexOf(best)] : null;
};

/**
 * The page for a component or topic: its exact name, half of "Text & Heading", an export it covers, then part of a name. A plain
 * word (`date`) is more likely part of a name than an export, so there the last two swap.
 */
const findPage = (pages, query) => {
  const q = normalize(query);
  if (!q) return null;
  const names = (page) => [page.name, page.title];
  return (
    pages.find((p) => names(p).some((n) => squash(n) === squash(q))) ??
    pages.find((p) => normalize(p.title) === `react native ${q}`) ??
    pages.find((p) => names(p).some((n) => n.split(/ & | and /).some((half) => squash(half) === squash(q)))) ??
    (/[A-Z]/.test(query) ? pageMentioning(pages, String(query)) : null) ??
    pages.find((p) => names(p).some((n) => normalize(n).includes(q))) ??
    pages.find((p) => headingsOf(p).some((h) => normalize(h) === q)) ??
    pageMentioning(pages, String(query)) ??
    null
  );
};

/** Whole-word matches with or without a plural, so "min" finds "min" and not "minutes", and "photo" finds "photos". */
const wordPattern = (word, flags) =>
  new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(?<=\w{3})(?<!s)s$/, '')}s?\\b`, flags);
const countOf = (haystack, word) => haystack.match(wordPattern(word, 'g'))?.length ?? 0;

/** The words of a query that say what it's after: all of them when it's only small talk. */
const termsOf = (query) => {
  const words = [...new Set(normalize(splitNames(query)).split(' ').filter(Boolean))];
  const telling = words.filter((word) => !STOP_WORDS.has(word));
  return telling.length > 0 ? telling : words;
};

/** A page without its links to the others, which say what those are. */
const ownBody = (page) => page.body.replace(/\n### Related\n[\s\S]*$/, '');

/** The line of a page that says most of what was asked, whole up to a length. */
const bestLine = (page, terms) => {
  const body = splitNames(ownBody(page));
  // A word the page has once says more than one it has everywhere: "minimum" on a page full of "date" and "range".
  const weights = terms.map((term) => 1 + 1 / (1 + (body.match(wordPattern(term, 'gi'))?.length ?? 0)));
  const scoreOf = (line) => terms.reduce((sum, term, i) => sum + (wordPattern(term, 'i').test(splitNames(line)) ? weights[i] : 0), 0);
  const lead = summarize(page);
  let best = '';
  let bestScore = 0;
  for (const line of ownBody(page).split('\n')) {
    if (/^(```|#|>|\| ---|import |Live demo)/.test(line) || line.startsWith(lead)) continue;
    const score = scoreOf(line);
    if (score > bestScore) {
      best = line.trim();
      bestScore = score;
    }
  }
  return best.length > SNIPPET_CHARS ? `${best.slice(0, best.lastIndexOf(' ', SNIPPET_CHARS))} …` : best;
};

/** Pages ranked by how often the query's words appear, headings counting more, each with the line that fits best. */
const searchPages = (pages, query, limit = 5) => {
  const terms = termsOf(query);
  if (terms.length === 0) return [];
  const searched = pages.filter((page) => !NOT_SEARCHED.has(page.name));
  const texts = searched.map((page) => ({
    title: normalize(splitNames(`${page.title} ${page.name}`)),
    headings: normalize(splitNames(headingsOf(page).join(' '))),
    lead: normalize(summarize(page)),
    body: splitNames(ownBody(page)).toLowerCase(),
  }));
  // Rare words count more than common ones (inverse document frequency), so "nights" outweighs "min".
  const weight = Object.fromEntries(
    terms.map((t) => [t, Math.log((searched.length + 1) / (1 + texts.filter((x) => countOf(x.body, t) > 0).length)) + 1])
  );
  // A word said thirty times on a page is not ten times the match of one said three times.
  const scoreOf = ({ title, headings, lead, body }, term) =>
    (Math.min(1, countOf(title, term)) * HEADING_WEIGHT * 2 +
      Math.min(2, countOf(headings, term)) * HEADING_WEIGHT * 0.6 +
      Math.min(1, countOf(lead, term)) * HEADING_WEIGHT +
      Math.log2(1 + countOf(body, term))) *
    weight[term];
  return searched
    .map((page, i) => {
      const scores = terms.map((term) => scoreOf(texts[i], term));
      const found = scores.filter((score) => score > 0).length;
      const { title, headings, lead } = texts[i];
      // One word of several, somewhere in the text, is chance: "kanban board" isn't the page with "dinner on board" in it.
      const isAbout = found === terms.length || terms.some((term) => countOf(`${title} ${headings} ${lead}`, term) > 0);
      return {
        page,
        // A page that has all the words beats one that has one of them many times.
        score: isAbout ? scores.reduce((sum, score) => sum + score, 0) * (found / terms.length) : 0,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => ({
      ...r,
      snippet: bestLine(r.page, terms),
    }));
};

/** The first sentence of a page, for a one-line summary. */
const summarize = (page) => {
  const prose = page.body.split('\n').find((line) => line.trim() && !/^(```|#|>|Live demo:)/.test(line)) ?? '';
  const end = prose.search(/[.!?](\s|$)/);
  return end === -1 ? prose.trim() : prose.slice(0, end + 1).trim();
};

/** What a page is about, from the address it gives for itself. A page without one is a guide. */
const KINDS = {
  components: 'component',
  signature: 'signature piece',
  blocks: 'block',
  apps: 'app',
  // Their address before it was /apps, in docs published until then.
  screens: 'app',
};
const kindOf = (page) => KINDS[/^(?:Live demo|Docs): https:\/\/patine\.dev\/(\w+)\//m.exec(page.body)?.[1]] ?? 'guide';

/** A page's sections, by the level every page has them at in llms-full.txt. A `### ` inside a code block isn't one. */
const sectionsOf = (page) => {
  const sections = [{ title: '', lines: [] }];
  let fenced = false;
  for (const line of page.body.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && line.startsWith('### ')) sections.push({ title: line.slice(4).trim(), lines: [line] });
    else sections.at(-1).lines.push(line);
  }
  return sections.map(({ title, lines }) => ({
    title,
    text: lines.join('\n').trim(),
  }));
};

/** The sections of each view, in the order an agent needs them. By default: how to have it, how to write it, what it takes. */
const VIEWS = {
  summary: ['When to use', 'When not to use', 'Install', 'AI instructions', 'The views', 'Parts', 'Props', 'Types'],
  props: ['Props', 'Types'],
  examples: ['Examples', 'Parts', 'Customize', 'Customise', 'Use it in your app', 'Make it yours'],
};
/** What the site says to a person above the block. */
const COPY_LINE = /^Copy this into .+\n+/m;

/** Past this, a page's props are the asked component's alone, and the others go by name. */
const MAX_PROPS_CHARS = 4000;

/** The Props section with one component's table, when it's long: the one asked for, else the page's own. */
const onePart = (text, name) => {
  const [head, ...parts] = text.split(/\n(?=#### )/);
  if (parts.length < 2 || text.length < MAX_PROPS_CHARS) return text;
  const titleOf = (part) => part.slice(5, part.indexOf('\n')).trim();
  const own = parts.find((part) => squash(titleOf(part)) === squash(name)) ?? parts[0];
  const others = parts.filter((part) => part !== own).map(titleOf);
  return `${[head, own].join('\n').trim()}\n\nAlso on this page: ${others.join(', ')}. Ask by name for one's props, or with view "props" for all.`;
};

/** A page cut to one view. A guide, and a page without the sections asked for, come whole. `skip` names a section to leave out. */
const viewOf = (page, { view = 'summary', name = page.name, skip } = {}) => {
  const wanted = VIEWS[view];
  if (!wanted || kindOf(page) === 'guide') return page.body;
  const [lead, ...sections] = sectionsOf(page);
  const kept = wanted.filter((title) => title !== skip).flatMap((title) => sections.filter((section) => section.title === title));
  if (kept.length === 0) return page.body;
  const short = view === 'summary';
  const texts = kept.map(({ title, text }) => (short && title === 'Props' ? onePart(text, name) : text.replace(COPY_LINE, '')));
  const left = sections.filter((section) => !kept.includes(section) && section.title !== skip).map(({ title }) => title);
  const rest = left.length > 0 ? [`Not shown: ${left.join(', ')}. Ask with view "examples" or "full".`] : [];
  return [...(short ? [lead.text] : []), ...texts, ...rest].join('\n\n');
};

/** Letters two names share in order, for a name that is nearly right. */
const pairsOf = (s) => new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2)));

/** Up to three page names close to one that isn't there: "Swich" is Switch. */
const suggest = (pages, query) => {
  const wanted = pairsOf(squash(query));
  return pages
    .map(({ name }) => {
      const pairs = pairsOf(squash(name));
      const shared = [...pairs].filter((pair) => wanted.has(pair)).length;
      return {
        name,
        score: (2 * shared) / (pairs.size + wanted.size || 1),
      };
    })
    .filter(({ score }) => score >= 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ name }) => name);
};

module.exports = {
  findPage,
  kindOf,
  parsePages,
  searchPages,
  sectionsOf,
  suggest,
  summarize,
  termsOf,
  viewOf,
};
