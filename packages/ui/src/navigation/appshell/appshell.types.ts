import type React from 'react';

/** What an item's icon can match: its state, the color its label is drawn in and the size it has room for. */
export interface AppShellIconInfo {
  selected: boolean;
  color: string;
  size: number;
}

export type AppShellIcon = React.ReactNode | ((info: AppShellIconInfo) => React.ReactNode);

export interface AppShellItem<T extends string = string> {
  value: T;
  label: string;
  /** An icon, or a function of the item's state to color and size it like the label */
  icon?: AppShellIcon;
  /** Something needs you: a count in the primary color, or `true` for a dot. 0 and false show none */
  badge?: number | boolean;
  /** How much is in it, quietly at the row's end: 12, '€4,280.16' */
  count?: number | string;
  /** Where it goes: a real link (`<a href>`) on the web, opened with `Linking` on iOS and Android */
  href?: string;
  /** With `href`, opens in a new tab on the web. Default: false */
  external?: boolean;
  disabled?: boolean;
  /** One level of rows under it. On the rail they open in a menu beside it */
  items?: ReadonlyArray<AppShellItem<T>>;
  /** With `items`, whether they show at first. Default: only when one of them is current */
  defaultOpen?: boolean;
}

export interface AppShellGroup<T extends string = string> {
  /** A quiet line over the rows, in sentence case. Without it the group is only a gap */
  label?: string;
  /** Stands for the whole group on the rail, and opens its rows in a menu */
  icon?: AppShellIcon;
  items: ReadonlyArray<AppShellItem<T>>;
  /** The label folds the group. Default: false */
  collapsible?: boolean;
  /** With `collapsible`, whether it shows its rows at first. Default: true */
  defaultOpen?: boolean;
  /** `'end'` keeps it above the footer: settings, help. Default: 'start' */
  placement?: 'start' | 'end';
}

/** An app's places, in order: items, and groups of items. */
export type AppShellNav<T extends string = string> = ReadonlyArray<AppShellItem<T> | AppShellGroup<T>>;

/** How the navigation is drawn: along the bottom, a narrow rail, or the full sidebar. */
export type AppShellForm = 'bar' | 'rail' | 'sidebar';

export interface AppShellBreakpoints {
  /** The width a rail starts at */
  rail: number;
  /** The width a sidebar starts at */
  sidebar: number;
}

/** What the bottom bar shows, and whether the drawer holds more than it. */
export interface AppShellSplit<T extends string = string> {
  bar: ReadonlyArray<AppShellItem<T>>;
  /** Too many to fit, so the bar ends with "More" */
  more: boolean;
  /** The drawer has something the bar doesn't */
  drawerHasMore: boolean;
}

/** The way to a place: its group, the item it's nested under, and the item itself. */
export interface AppShellTrail<T extends string = string> {
  group?: AppShellGroup<T>;
  parent?: AppShellItem<T>;
  item: AppShellItem<T>;
}

/** Reads and writes whether the sidebar is collapsed, over any storage. */
export interface AppShellStorage {
  get: () => boolean | undefined;
  set: (collapsed: boolean) => void;
}
