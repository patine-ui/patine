const { findPage, parsePages, searchPages, summarize } = require('./docs');

// The shape the site publishes: pages joined by a rule, each under one `## ` title, its own headings demoted. The last page
// still has the empty SEO title that older builds kept.
const DOC = `# Patine

> intro

This file contains all documentation content.

## Introduction

Patine UI is a library. It has parts.

---

## ButtonGroup

Joined buttons.

---

## Button

A pressable button with a label. Variants too.

### Variants

\`default\` is filled.

---

A rule inside the page.

## Notes

A heading inside the Button page. Add an \`HStack\` around two.

### ButtonIcon and ButtonLabel

---

## React Native Date Picker & Calendar

## DatePicker & Calendar

Pick a date from a calendar. Button below.
`;

describe('parsePages', () => {
  it('starts a page at each rule followed by a title, and nowhere else', () => {
    const pages = parsePages(DOC);
    expect(pages.map((p) => [p.title, p.name])).toEqual([
      ['Introduction', 'Introduction'],
      ['ButtonGroup', 'ButtonGroup'],
      ['Button', 'Button'],
      ['React Native Date Picker & Calendar', 'DatePicker & Calendar'],
    ]);
    expect(pages[0].body).toBe('Patine UI is a library. It has parts.');
    expect(pages[2].body).toContain('A rule inside the page.');
    expect(pages[2].body).toContain('## Notes');
  });

  it('reads Windows line endings', () => {
    expect(parsePages(DOC.replace(/\n/g, '\r\n'))).toEqual(parsePages(DOC));
  });
});

describe('findPage', () => {
  const pages = parsePages(DOC);

  it.each([
    ['button', 'Button'],
    ['React Native Date Picker & Calendar', 'DatePicker & Calendar'],
    ['DatePicker', 'DatePicker & Calendar'],
    ['date picker', 'DatePicker & Calendar'],
    ['notes', 'Button'],
  ])('finds "%s" by name, title or half of either', (query, name) => {
    expect(findPage(pages, query).name).toBe(name);
  });

  it('finds the page that covers an export without a page of its own', () => {
    expect(findPage(pages, 'ButtonLabel').name).toBe('Button');
    expect(findPage(pages, 'HStack').name).toBe('Button');
  });

  it("takes a plain word for part of a page's name before a page that only mentions it", () => {
    const named = parsePages(DOC).map((page) => ({
      ...page,
      body: `${page.body}\n\`picker\``,
    }));
    expect(findPage([named.find((p) => p.name === 'Button'), ...named], 'picker').name).toBe('DatePicker & Calendar');
  });

  it('returns null when nothing covers it', () => {
    expect(findPage(pages, 'nothing like it')).toBeNull();
    expect(findPage(pages, '  ')).toBeNull();
  });
});

describe('searchPages', () => {
  it('ranks heading matches first', () => {
    const results = searchPages(parsePages(DOC), 'button');
    expect(results.map((r) => r.page.name)).toEqual(['Button', 'DatePicker & Calendar']);
    expect(results[0].snippet).toContain('pressable button');
  });

  it('returns nothing for an empty query', () => {
    expect(searchPages(parsePages(DOC), '')).toEqual([]);
  });

  // Agents pass arbitrary text: it must never reach a RegExp unescaped.
  it('treats regex characters in a query as plain text', () => {
    const pages = parsePages(DOC);
    for (const query of ['(', '[a-', '.*', '\\', '(a+)+$', '$&']) {
      expect(() => searchPages(pages, query)).not.toThrow();
      expect(() => findPage(pages, query)).not.toThrow();
    }
    expect(searchPages(pages, 'button(').map((r) => r.page.name)[0]).toBe('Button');
  });
});

describe('summarize', () => {
  it('takes the first sentence', () => {
    expect(summarize(parsePages(DOC)[2])).toBe('A pressable button with a label.');
  });
});
