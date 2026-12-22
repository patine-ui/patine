import { firstEnabledValue, tabIds } from './tabs.utils';

describe('tabIds', () => {
  it('ties a tab to its panel', () => {
    expect(tabIds('r1', 'home')).toEqual({ tab: 'r1-tab-home', panel: 'r1-panel-home' });
  });
});

describe('firstEnabledValue', () => {
  it('skips disabled items', () => {
    expect(firstEnabledValue([{ value: 'a', disabled: true }, { value: 'b' }])).toBe('b');
  });

  it('is undefined without items or with none enabled', () => {
    expect(firstEnabledValue(undefined)).toBeUndefined();
    expect(firstEnabledValue([{ value: 'a', disabled: true }])).toBeUndefined();
  });
});
