import type { KeyDownEvent } from 'react-native';

import { getMenuProps, getRowRole, getRowState, getTriggerKeys } from './action.utils';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const event = (key = '') =>
  ({
    nativeEvent: { key },
    preventDefault: jest.fn(),
    stopPropagation: jest.fn(),
  }) as unknown as KeyDownEvent;

describe('a menu on the web', () => {
  it('is a menu of menu items', () => {
    expect(getMenuProps(true, 'File')).toEqual({ role: 'menu', 'aria-label': 'File' });
    expect(getMenuProps(false, 'File')).toEqual({});
    expect(getRowRole({}, true)).toBe('menuitem');
    expect(getRowRole({ selected: false }, true)).toBe('menuitemradio');
    expect(getRowRole({ checked: false }, true)).toBe('menuitemcheckbox');
    expect(getRowState({ label: 'a', selected: true }, true)).toMatchObject({ 'aria-checked': true, 'aria-selected': undefined });
  });

  it('opens on the down arrow alone', () => {
    const open = jest.fn();
    const { onKeyDown } = getTriggerKeys({ open }, false);
    onKeyDown?.(event('ArrowUp'));
    expect(open).not.toHaveBeenCalled();
    const down = event('ArrowDown');
    onKeyDown?.(down);
    expect(open).toHaveBeenCalledTimes(1);
    expect(down.preventDefault).toHaveBeenCalled();
  });

  it("opens a context menu in place of the browser's", () => {
    const open = jest.fn();
    const { onContextMenu } = getTriggerKeys({ open }, true) as { onContextMenu: (e: { preventDefault: () => void }) => void };
    const e = event();
    onContextMenu(e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(open).toHaveBeenCalledTimes(1);
  });
});
