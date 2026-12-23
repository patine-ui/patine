import type { TabBarItem } from '@/navigation/tabbar/tabbar.types';
import { APPSHELL_BREAKPOINTS, APPSHELL_FORM, MAX_BAR_ITEMS, MORE_VALUE } from './appshell.constants';
import type {
  AppShellBreakpoints,
  AppShellForm,
  AppShellGroup,
  AppShellIcon,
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

/** The bar's items as a tab bar takes them, with "More" at the end when they don't all fit. */
export const toBarItems = <T extends string>(
  { bar, more }: AppShellSplit<T>,
  moreItem: { label: string; icon?: AppShellIcon },
  size: number
): TabBarItem<string>[] => {
  const all: AppShellItem<string>[] = more ? [...bar, { value: MORE_VALUE, ...moreItem }] : [...bar];
  return all.map(({ value, label, icon, badge, disabled, href, external }) => ({
    value,
    label,
    icon: typeof icon === 'function' ? (info) => icon({ ...info, size }) : icon,
    badge,
    disabled,
    href,
    external,
  }));
};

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
