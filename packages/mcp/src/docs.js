// Pure helpers over llms-full.txt: split it into pages, find one by name, and search them. No I/O here, so it's testable.

/** Lines of context kept around a search hit. */
const SNIPPET_CHARS = 280;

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

/** Whole-word matches, so "min" finds "min" and not "minutes". */
const countOf = (haystack, word) => haystack.match(new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'))?.length ?? 0;

/** Pages ranked by how often the query's words appear, headings counting more, each with a snippet around the first hit. */
const searchPages = (pages, query, limit = 5) => {
  const terms = normalize(query).split(' ').filter(Boolean);
  if (terms.length === 0) return [];
  const texts = pages.map((page) => ({
    heading: normalize(`${page.title} ${page.name}`),
    body: page.body.toLowerCase(),
  }));
  // Rare words count more than common ones (inverse document frequency), so "nights" outweighs "min".
  const weight = Object.fromEntries(
    terms.map((t) => [t, Math.log((pages.length + 1) / (1 + texts.filter((x) => countOf(x.body, t) > 0).length)) + 1])
  );
  return pages
    .map((page, i) => {
      const { heading, body } = texts[i];
      const score = terms.reduce((sum, t) => sum + (countOf(heading, t) * HEADING_WEIGHT + countOf(body, t)) * weight[t], 0);
      const hit = Math.max(0, body.search(new RegExp(`\\b${terms[0]}\\b`)));
      return {
        page,
        score,
        snippet: page.body.slice(Math.max(0, hit - SNIPPET_CHARS / 2), hit + SNIPPET_CHARS / 2).trim(),
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

/** The first sentence of a page, for a one-line summary. */
const summarize = (page) => {
  const prose = page.body.split('\n').find((line) => line.trim() && !line.startsWith('```') && !line.startsWith('#')) ?? '';
  const end = prose.search(/[.!?](\s|$)/);
  return end === -1 ? prose.trim() : prose.slice(0, end + 1).trim();
};

module.exports = {
  findPage,
  parsePages,
  searchPages,
  summarize,
};
