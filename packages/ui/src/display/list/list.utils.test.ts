import { showsChevron } from './list.utils';

describe('showsChevron', () => {
  it('marks rows that navigate', () => {
    expect(showsChevron(true, undefined)).toBe(true);
    expect(showsChevron(false, undefined)).toBe(false);
  });

  it('leaves it off a destructive row, an action rather than a way to another screen', () => {
    expect(showsChevron(true, undefined, true)).toBe(false);
  });

  it('lets the prop win', () => {
    expect(showsChevron(false, true)).toBe(true);
    expect(showsChevron(true, false)).toBe(false);
  });
});
