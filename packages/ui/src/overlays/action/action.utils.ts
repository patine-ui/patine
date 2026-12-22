import type { KeyDownEvent, Role, ViewProps } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { IS_WEB } from '@/core/core.constants';
import type { AnchorRect } from '@/overlays/sheet/sheet.types';
import { MENU_ALIGN } from './action.constants';
import type { ActionSheetAction, DropdownMenuAlign, DropdownMenuState } from './action.types';

/** The rect the menu drops from: the trigger, widened to the menu and lined up with its left or right edge. */
export const getMenuAnchor = (
  trigger: AnchorRect,
  width: number,
  align: DropdownMenuAlign,
  windowWidth: number,
  rtl: boolean
): AnchorRect => {
  const rightEdge = align === MENU_ALIGN.auto ? trigger.x + trigger.width / 2 > windowWidth / 2 : (align === MENU_ALIGN.end) !== rtl;
  return {
    ...trigger,
    x: rightEdge ? trigger.x + trigger.width - width : trigger.x,
    width,
  };
};

/** A row at least `height` tall: the design's row height. */
export const getRowMinHeight = (height: number) => ({ minHeight: height });

/** The actions with each group gathered at its first appearance, as Select groups its options. Ungrouped ones stay put. */
export const groupActions = <T extends { group?: string }>(actions: readonly T[]): T[] => {
  const groups = new Map<string, T[]>();
  for (const action of actions) groups.set(action.group ?? '', [...(groups.get(action.group ?? '') ?? []), action]);
  // Array.from, not spread: Babel's loose mode (e.g. Docusaurus) compiles `[...map]` to `[map]`.
  return Array.from(groups.values()).flat();
};

/** The rows at `path`, the labels of the submenus pressed so far. */
export const getLevel = (actions: readonly ActionSheetAction[], path: readonly string[]): ActionSheetAction[] => {
  let level = actions;
  for (const label of path) level = level.find((action) => action.label === label)?.actions ?? [];
  return groupActions(level);
};

/**
 * What a row is to a screen reader. A web menu's rows are menu items, as ARIA asks; iOS and Android read their own menus'
 * rows as buttons.
 */
export const getRowRole = ({ checked, selected }: Pick<ActionSheetAction, 'checked' | 'selected'>, menu: boolean): Role => {
  // React Native Web passes every ARIA role on; React Native's type leaves the two checkable ones out.
  if (menu && IS_WEB) return (checked !== undefined ? 'menuitemcheckbox' : selected !== undefined ? 'menuitemradio' : 'menuitem') as Role;
  return checked !== undefined ? 'checkbox' : 'button';
};

/** The state that goes with the role: a web menu's current choice is checked, elsewhere it's selected. */
export const getRowState = ({ checked, selected, actions }: ActionSheetAction, menu: boolean) => {
  const items = menu && IS_WEB;
  return {
    'aria-checked': checked ?? (items ? selected : undefined),
    'aria-selected': items ? undefined : selected,
    'aria-haspopup': actions ? ('menu' as const) : undefined,
    'aria-expanded': actions ? false : undefined,
  };
};

export const getRowLabel = ({ label, description }: ActionSheetAction, shortcut?: string) =>
  [label, description, shortcut].filter(Boolean).join(', ');

/** The list's own role: a `menu` named by its title on the web. Native platforms have no menu container. */
export const getMenuProps = (menu: boolean, label: string | undefined) =>
  menu && IS_WEB
    ? {
        role: 'menu' as const,
        'aria-label': label,
      }
    : {};

/**
 * Spread around a menu's trigger on the web: the down arrow opens it as Enter does; a context menu opens on a right click,
 * or the keyboard's own Shift+F10, instead of the browser's menu.
 */
export const getTriggerKeys = ({ open }: Pick<DropdownMenuState, 'open'>, contextMenu: boolean): ViewProps => {
  if (!IS_WEB) return {};
  if (contextMenu) {
    const onContextMenu = (e: { preventDefault: () => void }) => {
      e.preventDefault();
      open();
    };
    // `onContextMenu` is a React Native Web prop, missing from React Native's types.
    return { onContextMenu } as ViewProps;
  }
  return {
    onKeyDown: (e: KeyDownEvent) => {
      if (e.nativeEvent.key !== KEY.down) return;
      e.preventDefault();
      e.stopPropagation();
      open();
    },
  };
};
