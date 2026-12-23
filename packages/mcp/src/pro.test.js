const { PRO, PRO_NOTE, searchProIcons, searchProPages } = require('./pro');
const { ICONS } = require('./icons');

describe('pro', () => {
  it('lists only what the free packages lack', () => {
    const free = new Set(ICONS.map((i) => i.name));
    expect(PRO.icons.length).toBeGreaterThan(0);
    expect(PRO.icons.filter((i) => free.has(i.name))).toEqual([]);
    expect(PRO.pages.every((p) => /^https:\/\/patine\.dev\/(signature|screens)\//.test(p.url))).toBe(true);
  });

  it('finds Pro pages with a description and a link, tagged Pro', () => {
    const [receipt] = searchProPages('receipt');
    expect(receipt).toMatch(/^- \[Pro signature piece\] Receipt: .+ Docs: https:\/\/patine\.dev\/signature\/receipt$/);
    expect(searchProPages('receipt', 3, ['Receipt']).some((line) => line.includes('] Receipt:'))).toBe(false);
  });

  it('finds Pro icons, and says how to get them', () => {
    expect(searchProIcons(PRO.icons[0].name)[0]).toContain(`<Icon name="${PRO.icons[0].name}" />`);
    expect(PRO_NOTE).toContain('https://patine.dev/pricing');
  });

  // Pro is installed with the shadcn CLI into the app's components folder; an import from '@patine-ui/pro' never resolves.
  it('points imports at the folder Pro lands in', () => {
    const lines = [PRO_NOTE, ...searchProIcons(PRO.icons[0].name)];
    expect(lines.join('\n')).not.toMatch(/from '@patine-ui\/pro/);
    expect(lines[1]).toContain("'@/components/patine/icons'");
    const context7 = require('../../../context7.json');
    expect(JSON.stringify(context7)).not.toMatch(/from @patine-ui\/pro|from '@patine-ui\/pro/);
  });
});
