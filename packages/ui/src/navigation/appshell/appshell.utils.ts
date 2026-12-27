import { StyleSheet, type ViewStyle } from 'react-native';

import type { BreadcrumbItem } from '@/navigation/breadcrumbs/breadcrumbs.types';
import type { TabBarItem } from '@/navigation/tabbar/tabbar.types';
import { APPSHELL_BREAKPOINTS, APPSHELL_FORM, APPSHELL_LOOK, MAX_BAR_ITEMS, MORE_VALUE } from './appshell.constants';
import type {
  AppShellBreakpoints,
  AppShellForm,
  AppShellGroup,
  AppShellIcon,
  AppShellInsets,
  AppShellItem,
  AppShellNav,
  AppShellSplit,
  AppShellStorage,
  AppShellTrail,
} from './appshell.types';

/** An item has a `value`; a group only holds items. */
export const isGroup = <T extends string>(entry: AppShellItem<T> | AppShellGroup<T>): entry is AppShellGroup<T> => !('value' in entry);

/** The form a shell this wide takes. */
export const getForm = (width: number, { rail, sidebar }: AppShellBreakpoints = APPSHELL_BREAKPOINTS): AppShellForm => {
  if (width >= sidebar) return APPSHELL_FORM.sidebar;
  return width >= rail ? APPSHELL_FORM.rail : APPSHELL_FORM.bar;
};

/** The bar takes the items outside any group, in order: all of them up to five, else the first four and "More". */
export const splitNav = <T extends string>(nav: AppShellNav<T>, hasFooter = false): AppShellSplit<T> => {
  const items = nav.filter((entry) => !isGroup(entry)) as AppShellItem<T>[];
  const more = items.length > MAX_BAR_ITEMS;
  return {
    bar: more ? items.slice(0, MAX_BAR_ITEMS - 1) : items,
    more,
    drawerHasMore: more || hasFooter || items.length < nav.length || items.some((item) => !!item.items?.length),
  };
};

/** The way to `value`: which group and which item to open for it to show. Undefined when it isn't in the navigation. */
export const findTrail = <T extends string>(nav: AppShellNav<T>, value: string | undefined): AppShellTrail<T> | undefined => {
  for (const entry of nav) {
    const group = isGroup(entry) ? entry : undefined;
    for (const item of isGroup(entry) ? entry.items : [entry]) {
      if (item.value === value)
        return {
          group,
          item,
        };
      const nested = item.items?.find((child) => child.value === value);
      if (nested)
        return {
          group,
          parent: item,
          item: nested,
        };
    }
  }
  return undefined;
};

/** Where an app starts when it doesn't say: the first item that can be opened. */
export const firstValue = <T extends string>(nav: AppShellNav<T>): T | undefined =>
  nav.flatMap((entry) => (isGroup(entry) ? entry.items : [entry])).find((item) => !item.disabled)?.value;

/** The bar's places, with "More" at the end when they don't all fit. */
export const withMore = <T extends string>(
  { bar, more }: AppShellSplit<T>,
  moreItem: { label: string; icon?: AppShellIcon }
): ReadonlyArray<AppShellItem<string>> => (more ? [...bar, { value: MORE_VALUE, ...moreItem }] : bar);

/** Places as a tab bar takes them, their icons told how large to be. */
export const toBarItems = (items: ReadonlyArray<AppShellItem>, size: number): TabBarItem[] =>
  items.map(({ value, label, icon, badge, disabled, href, external }) => ({
    value,
    label,
    icon: typeof icon === 'function' ? (info) => icon({ ...info, size }) : icon,
    badge,
    disabled,
    href,
    external,
  }));

/** The bar's selected item: the place itself, the item it's nested under, "More" when it's only in the drawer, or none. */
export const getBarValue = <T extends string>(nav: AppShellNav<T>, { bar, more }: AppShellSplit<T>, value: string | undefined): string => {
  const trail = findTrail(nav, value);
  const top = trail?.group ? undefined : (trail?.parent ?? trail?.item)?.value;
  if (top !== undefined && bar.some((item) => item.value === top)) return top;
  return trail && more ? MORE_VALUE : '';
};

interface WebStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/** The browser's storage, when there is one; reading it throws where the user has blocked it. */
const webStorage = (): WebStorage | undefined => {
  try {
    return Reflect.get(globalThis, 'localStorage') ?? undefined;
  } catch {
    return undefined;
  }
};

/** `persist` as something to read and write: a string is a `localStorage` key on the web, and nothing on iOS and Android. */
export const toStorage = (persist: string | AppShellStorage | undefined): AppShellStorage | undefined => {
  if (typeof persist !== 'string') return persist;
  return {
    get: () => {
      const saved = webStorage()?.getItem(persist);
      return saved === 'true' || saved === 'false' ? saved === 'true' : undefined;
    },
    set: (collapsed) => {
      try {
        webStorage()?.setItem(persist, String(collapsed));
      } catch {
        // Full or blocked: the sidebar still works, it just isn't remembered.
      }
    },
  };
};

/** What a group is folded and marked by. */
export const groupKey = (label: string | undefined) => `group:${label ?? ''}`;

/**
 * The row that stands for the current place: its own, the parent or the group's icon it's folded into, or none in a group folded
 * under its label. `isOpen` says whether a group or a parent shows its rows.
 */
export const getMarkedRow = (
  nav: AppShellNav,
  value: string,
  icons: boolean,
  isOpen: (key: string, fallback: boolean) => boolean
): string | undefined => {
  const trail = findTrail(nav, value);
  if (!trail) return undefined;
  const { group, parent, item } = trail;
  if (icons) return group?.icon ? groupKey(group.label) : (parent ?? item).value;
  if (group?.collapsible && !isOpen(groupKey(group.label), group.defaultOpen ?? true)) return undefined;
  return parent && !isOpen(parent.value, parent.defaultOpen ?? false) ? parent.value : item.value;
};

/** The room the views have beside a column this wide, rounded to 8 so a resize doesn't draw them at every pixel. */
export const getContentWidth = (width: number, column: number) => Math.max(0, Math.round((width - column) / 8) * 8);

interface ShortcutEvent {
  /** Missing when a browser fills a form in: Chrome sends a keydown for it */
  key?: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

/** Whether a key press is the shortcut, `mod` being Command or Control. */
export const matchesShortcut = (event: ShortcutEvent, shortcut: string) => {
  const keys = shortcut.toLowerCase().split('+');
  const has = (name: string) => keys.includes(name);
  return (
    event.key?.toLowerCase() === keys[keys.length - 1] &&
    (event.metaKey || event.ctrlKey) === has('mod') &&
    event.shiftKey === has('shift') &&
    event.altKey === has('alt')
  );
};

/** The shortcut's keycaps: ⌘ B on a Mac, Ctrl B elsewhere. */
export const shortcutKeys = (shortcut: string, apple: boolean) => {
  const caps: Record<string, string> = apple ? { mod: '⌘', shift: '⇧', alt: '⌥' } : { mod: 'Ctrl', shift: 'Shift', alt: 'Alt' };
  return shortcut
    .toLowerCase()
    .split('+')
    .map((key) => caps[key] ?? key.toUpperCase());
};

/** A row's name for screen readers, with what it shows at its end: "Activity, 2". */
export const getRowName = (label: string, count: number | string | undefined, badge: string | null, dot: string) =>
  [label, count, badge === '' ? dot : badge].filter((part) => part !== undefined && part !== null).join(', ');

/** The sheet's width: a tablet's sidebar over the content, or a phone's drawer, which leaves some of the screen to close it by. */
export const getSheetWidth = (shell: number, drawer: boolean) =>
  drawer ? Math.min(APPSHELL_LOOK.drawer.width, Math.round(shell * APPSHELL_LOOK.drawer.share)) : APPSHELL_LOOK.overlay.width;

/** A row's width in a column this wide. */
export const getPanelInner = (width: number, hairline: boolean) =>
  width - 2 * APPSHELL_LOOK.padding - (hairline ? StyleSheet.hairlineWidth : 0);

/** The safe area as padding. */
export const getInsetPadding = ({ top, bottom, start, end }: Required<AppShellInsets>): ViewStyle => ({
  paddingTop: top,
  paddingBottom: bottom,
  paddingStart: start,
  paddingEnd: end,
});

/** A place measured from the start edge. */
export const placeOf = (start: number): ViewStyle => ({ start });

/** Whether shortcuts are written with ⌘ here. Reads the browser, so not while a server draws. */
export const isApple = () => /mac|iphone|ipad/i.test(String(Reflect.get(globalThis, 'navigator')?.platform ?? ''));

/** The way to a view: the crumbs it gives, or the section it was pushed from and its title, or its title alone. */
export const getCrumbs = ({
  title,
  breadcrumbs,
  onBack,
  section,
}: {
  title?: string;
  breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
  onBack?: () => void;
  section?: string;
}): ReadonlyArray<BreadcrumbItem> => {
  if (breadcrumbs?.length) return breadcrumbs;
  if (!title) return [];
  return onBack && section && section !== title ? [{ label: section, onPress: onBack }, { label: title }] : [{ label: title }];
};

/** The safe area a column at this side covers: the status bar, the home indicator and the notch on its own side. */
export const getColumnPadding = ({ top, bottom, start, end }: Required<AppShellInsets>, side: 'start' | 'end') =>
  getInsetPadding({ top, bottom, start: side === 'start' ? start : 0, end: side === 'end' ? end : 0 });
