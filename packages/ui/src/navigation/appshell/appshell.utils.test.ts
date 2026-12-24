import { MORE_VALUE } from './appshell.constants';
import type { AppShellNav } from './appshell.types';
import {
  findTrail,
  firstValue,
  getBarValue,
  getContentWidth,
  getForm,
  getMarkedRow,
  getRowName,
  getSheetWidth,
  groupKey,
  isGroup,
  matchesShortcut,
  shortcutKeys,
  splitNav,
  toBarItems,
  toStorage,
  withMore,
} from './appshell.utils';

const item = (value: string) => ({
  value,
  label: value.toUpperCase(),
});
const cards = { label: 'Cards', items: [item('ouro'), item('kite')] };
const NAV: AppShellNav = [item('wallet'), { ...item('lists'), items: [item('list-a')] }, cards];
const six: AppShellNav = ['a', 'b', 'c', 'd', 'e', 'f'].map(item);

describe('getForm', () => {
  it.each([
    [0, 'bar'],
    [599, 'bar'],
    [600, 'rail'],
    [959, 'rail'],
    [960, 'sidebar'],
    [1440, 'sidebar'],
  ])('draws %i wide as a %s', (width, form) => {
    expect(getForm(width)).toBe(form);
  });

  it('takes the app’s own breakpoints', () => {
    expect(getForm(700, { rail: 720, sidebar: 1200 })).toBe('bar');
    expect(getForm(1000, { rail: 720, sidebar: 1200 })).toBe('rail');
  });
});

describe('splitNav', () => {
  it('gives the bar the items outside any group', () => {
    const split = splitNav(NAV);
    expect(split.bar.map(({ value }) => value)).toEqual(['wallet', 'lists']);
    expect(split.more).toBe(false);
    expect(split.drawerHasMore).toBe(true);
  });

  it('keeps five and folds the sixth into four and more', () => {
    expect(splitNav(six.slice(0, 5))).toMatchObject({ more: false, drawerHasMore: false });
    expect(splitNav(six.slice(0, 5)).bar).toHaveLength(5);
    expect(splitNav(six)).toMatchObject({ more: true, drawerHasMore: true });
    expect(splitNav(six).bar).toHaveLength(4);
  });

  it('needs a drawer for a footer, a group or nested items only', () => {
    expect(splitNav([item('a')]).drawerHasMore).toBe(false);
    expect(splitNav([item('a')], true).drawerHasMore).toBe(true);
    expect(splitNav([item('a'), cards]).drawerHasMore).toBe(true);
    expect(splitNav([{ ...item('a'), items: [item('b')] }]).drawerHasMore).toBe(true);
  });
});

describe('findTrail', () => {
  it('names the group and the parent of a place', () => {
    expect(findTrail(NAV, 'wallet')).toEqual({ item: NAV[0] });
    expect(findTrail(NAV, 'kite')).toMatchObject({ group: cards, item: item('kite') });
    expect(findTrail(NAV, 'list-a')).toMatchObject({ parent: { value: 'lists' }, item: item('list-a') });
  });

  it('is undefined for a place that isn’t there', () => {
    expect(findTrail(NAV, 'nowhere')).toBeUndefined();
    expect(findTrail(NAV, undefined)).toBeUndefined();
  });
});

describe('the bar', () => {
  it('ends with more when they do not fit, and hands icons their size', () => {
    const icon = jest.fn();
    const items = toBarItems(withMore(splitNav([{ ...item('a'), icon }, ...six.slice(1)]), { label: 'More' }), 22);
    expect(items.map(({ value }) => value)).toEqual(['a', 'b', 'c', 'd', MORE_VALUE]);
    const draw = items[0]?.icon;
    if (typeof draw === 'function') draw({ selected: true, color: 'ink' });
    expect(icon).toHaveBeenCalledWith({ selected: true, color: 'ink', size: 22 });
  });

  it('selects the place, its parent, more, or nothing', () => {
    expect(getBarValue(NAV, splitNav(NAV), 'wallet')).toBe('wallet');
    expect(getBarValue(NAV, splitNav(NAV), 'list-a')).toBe('lists');
    expect(getBarValue(NAV, splitNav(NAV), 'kite')).toBe('');
    expect(getBarValue(six, splitNav(six), 'f')).toBe(MORE_VALUE);
    expect(getBarValue(six, splitNav(six), 'nowhere')).toBe('');
  });
});

it('starts on the first item that opens', () => {
  expect(firstValue([{ items: [{ ...item('off'), disabled: true }, item('on')] }])).toBe('on');
  expect(firstValue([])).toBeUndefined();
});

it('tells a group from an item', () => {
  expect(NAV.map(isGroup)).toEqual([false, false, true]);
});

describe('toStorage', () => {
  const saved = new Map<string, string>();
  const storage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => {
      saved.set(key, value);
    },
  };
  afterEach(() => {
    saved.clear();
    Reflect.deleteProperty(globalThis, 'localStorage');
  });

  it('keeps a string’s answer in localStorage', () => {
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
    const store = toStorage('plover:sidebar');
    expect(store?.get()).toBeUndefined();
    store?.set(true);
    expect(saved.get('plover:sidebar')).toBe('true');
    expect(store?.get()).toBe(true);
  });

  it('does nothing where there is no storage, or it is blocked', () => {
    expect(toStorage('key')?.get()).toBeUndefined();
    expect(() => toStorage('key')?.set(true)).not.toThrow();
    Object.defineProperty(globalThis, 'localStorage', {
      get: () => {
        throw new Error('blocked');
      },
      configurable: true,
    });
    expect(toStorage('key')?.get()).toBeUndefined();
  });
});

describe('getMarkedRow', () => {
  const folded: AppShellNav = [NAV[1] as AppShellNav[number], { ...cards, collapsible: true }];
  const shown = () => true;
  const shut = () => false;

  it('is the row itself while it shows', () => {
    expect(getMarkedRow(folded, 'kite', false, shown)).toBe('kite');
    expect(getMarkedRow(folded, 'list-a', false, shown)).toBe('list-a');
    expect(getMarkedRow(folded, 'nowhere', false, shown)).toBeUndefined();
  });

  it('is the parent of a folded one, and nothing in a folded group', () => {
    expect(getMarkedRow(folded, 'list-a', false, shut)).toBe('lists');
    expect(getMarkedRow(folded, 'kite', false, shut)).toBeUndefined();
  });

  it('is the group’s icon on a rail, when it has one', () => {
    expect(getMarkedRow(folded, 'kite', true, shown)).toBe('kite');
    expect(getMarkedRow([{ ...cards, icon: 'card' }], 'kite', true, shown)).toBe(groupKey('Cards'));
    expect(getMarkedRow(folded, 'list-a', true, shown)).toBe('lists');
  });
});

describe('the shortcut', () => {
  const press = { key: 'b', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false };

  it('takes Command or Control, and nothing more than it names', () => {
    expect(matchesShortcut({ ...press, metaKey: true }, 'mod+b')).toBe(true);
    expect(matchesShortcut({ ...press, ctrlKey: true, key: 'B' }, 'mod+b')).toBe(true);
    expect(matchesShortcut(press, 'mod+b')).toBe(false);
    expect(matchesShortcut({ ...press, metaKey: true, shiftKey: true }, 'mod+b')).toBe(false);
  });

  it('is not the keydown without a key a browser sends as it fills a form in', () => {
    expect(matchesShortcut({ ...press, key: undefined, metaKey: true }, 'mod+b')).toBe(false);
  });

  it('is written the way the machine’s keys are', () => {
    expect(shortcutKeys('mod+b', true)).toEqual(['⌘', 'B']);
    expect(shortcutKeys('mod+shift+s', false)).toEqual(['Ctrl', 'Shift', 'S']);
  });
});

it('names a row with what it shows at its end', () => {
  expect(getRowName('Activity', undefined, '2', 'new')).toBe('Activity, 2');
  expect(getRowName('Inbox', undefined, '', 'new')).toBe('Inbox, new');
  expect(getRowName('Ouro', '€4,280.16', null, 'new')).toBe('Ouro, €4,280.16');
});

it('measures the content and the sheet', () => {
  expect(getContentWidth(1440, 264)).toBe(1176);
  expect(getContentWidth(1003, 64)).toBe(936);
  expect(getSheetWidth(390, true)).toBe(320);
  expect(getSheetWidth(320, true)).toBe(272);
  expect(getSheetWidth(834, false)).toBe(280);
});
