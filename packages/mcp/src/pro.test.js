const { PRO, PRO_ICON_USAGE, PRO_NOTE, proHeader, proPageOf, searchProIcons, searchProPages, toLine } = require('./pro');
const { ICONS } = require('./icons');

describe('pro', () => {
  it('tags a free piece Free, so nobody is sent to buy it', () => {
    const lineOf = (item) => toLine(PRO.pages.find((page) => page.item === item));
    expect(lineOf('ticket')).toMatch(/^- \[Free signature piece\] Ticket: /);
    expect(lineOf('receipt')).toMatch(/^- \[Pro signature piece\] Receipt: /);
  });

  it('lists only what the free packages lack', () => {
    const free = new Set(ICONS.map((i) => i.name));
    expect(PRO.icons.length).toBeGreaterThan(0);
    expect(PRO.icons.filter((i) => free.has(i.name))).toEqual([]);
    expect(PRO.pages.every((p) => /^https:\/\/patine\.dev\/(signature|blocks|apps)\//.test(p.url))).toBe(true);
  });

  it('finds Pro pages with a description and a link, tagged Pro', () => {
    const [receipt] = searchProPages('receipt');
    expect(receipt).toMatch(/^- \[Pro signature piece\] Receipt: .+ `npx @patine-ui\/cli add receipt`$/);
    expect(searchProPages('receipt', 3, ['Receipt']).some((line) => line.includes('] Receipt:'))).toBe(false);
  });

  it('finds the blocks, by what they are for', () => {
    expect(searchProPages('approve agent')[0]).toContain('[Pro block] Agent Ask');
    expect(proPageOf('AgentApproval').item).toBe('agent-ask');
  });

  it('says nothing for a question that only shares small words with it', () => {
    expect(searchProPages('date range with a minimum stay')).toEqual([]);
  });

  it('gives every item a command, an import and its packages', () => {
    for (const page of PRO.pages) {
      expect(page.exports.length).toBeGreaterThan(0);
      expect(proHeader(page)).toContain(`npx @patine-ui/cli add ${page.item}`);
    }
    const receipt = proHeader(proPageOf('Receipt'));
    expect(receipt).toContain("import { Receipt } from '@/components/patine/receipt'");
    expect(receipt).toContain('needs a license');
    for (const page of PRO.pages.filter(({ free }) => free)) expect(proHeader(page)).toContain('no license needed');
    expect(proPageOf('Banking').item).toBe('bank');
    expect(proPageOf('BankScreen').item).toBe('bank');
    expect(proPageOf('Button')).toBeUndefined();
  });

  // Pro is written into the app's components folder; an import from '@patine-ui/pro' never resolves.
  it('points imports at the folder Pro lands in', () => {
    expect(searchProIcons(PRO.icons[0].name)[0]).toContain(`- [Pro] ${PRO.icons[0].name}`);
    const said = [PRO_NOTE, PRO_ICON_USAGE, JSON.stringify(require('../../../context7.json'))].join('\n');
    expect(said).not.toMatch(/from \\?'?@patine-ui\/pro/);
    expect(said).not.toContain('shadcn add');
    expect(PRO_ICON_USAGE).toContain("'@/components/patine/icons'");
  });

  // Context7 drops every rule of a file that has one over its limit: https://context7.com/schema/context7.json
  it('gives Context7 rules it takes', () => {
    const { rules, description } = require('../../../context7.json');
    expect(rules.length).toBeLessThanOrEqual(50);
    expect(rules.filter((rule) => rule.length > 255)).toEqual([]);
    expect(description.length).toBeLessThanOrEqual(500);
  });
});
