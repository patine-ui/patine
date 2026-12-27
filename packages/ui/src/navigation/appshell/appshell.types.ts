import type React from 'react';
import type { HostInstance, ImageSourcePropType, StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { BreadcrumbItem } from '@/navigation/breadcrumbs/breadcrumbs.types';
import type { HeaderSize, HeaderSlot } from '@/navigation/header/header.types';
import type { ActionSheetAction } from '@/overlays/action/action.types';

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

/** The safe area, in points and in the reading direction. */
export interface AppShellInsets {
  top?: number;
  bottom?: number;
  start?: number;
  end?: number;
}

/** The one thing the app is for: a wide button in the sidebar, a round one on the rail, raised on a phone. */
export interface AppShellAction {
  icon?: AppShellIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** What a bar of your own is drawn from. */
export interface AppShellBarProps<T extends string = string> {
  /** At most five; the last is "More" when there are more places than that */
  items: ReadonlyArray<AppShellItem<T>>;
  /** The selected item, or '' when the current place is only in the drawer */
  value: T;
  /** Hand it the pressed item. "More" opens the drawer */
  onValueChange: (value: T) => void;
  action?: AppShellAction;
  /** Room for the home indicator */
  bottomInset: number;
  'aria-label': string;
}

export type AppShellSlot =
  | 'sidebar'
  | 'header'
  | 'footer'
  | 'group'
  | 'groupLabel'
  | 'row'
  | 'rowLabel'
  | 'marker'
  | 'count'
  | 'badge'
  | 'action'
  | 'content'
  | 'bar'
  | 'scrim';

/** A sidebar's fixed end: a node, or a function of whether only icons show. */
export type AppShellEnd = React.ReactNode | ((info: { collapsed: boolean }) => React.ReactNode);

export type AppShellCollapsible = 'icon' | 'offcanvas' | 'none';

export interface AppShellProps<T extends string = string> extends Omit<ViewProps, 'children'>, ThemableProps {
  /** The app's places. Every form draws from this one list */
  nav: AppShellNav<T>;
  /** The current place, controlled: your router's */
  value?: T;
  /** The current place when uncontrolled. Default: the first */
  defaultValue?: T;
  /** Called with the place the user picks. Picking the current one again calls it too, to scroll to top or pop to root */
  onValueChange?: (value: T) => void;
  /** The sidebar as a rail of icons, controlled */
  collapsed?: boolean;
  /** Default: false */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The phone's drawer, or a tablet's sidebar over the content, controlled */
  open?: boolean;
  /** Default: false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it. A resize to another form closes it without a call */
  onOpenChange?: (open: boolean) => void;
  /** What a collapsed sidebar is: 'icon' a rail, 'offcanvas' gone, 'none' it doesn't collapse. Default: 'icon' */
  collapsible?: AppShellCollapsible;
  /** The side it stands on, in the reading direction. Default: 'start' */
  side?: 'start' | 'end';
  /** Over the places, such as an `AppShellBrand` */
  sidebarHeader?: AppShellEnd;
  /** Under the places, such as an `AppShellAccount` */
  sidebarFooter?: AppShellEnd;
  /** Drawn instead of the sidebar the other props make: a `Sidebar` of your own from its parts */
  sidebar?: React.ReactNode;
  action?: AppShellAction;
  /** The phone's bar: the library's, none, or a function that draws your own. Default: 'bar' */
  tabBar?: 'bar' | 'none' | ((props: AppShellBarProps<T>) => React.ReactNode);
  /** 'bar' hides a phone's bar, for a pushed view or a flow; `true` hides all navigation, for a lock or an onboarding. Default: false */
  hideNavigation?: boolean | 'bar';
  /** Forces a form. Default: from the shell's own width */
  form?: AppShellForm;
  /** The form a server draws, where no width is known. Default: 'sidebar' */
  defaultForm?: AppShellForm;
  /** The widths a rail and a sidebar start at. Default: 600 and 960 */
  breakpoints?: AppShellBreakpoints;
  /** Remembers `collapsed`: a `localStorage` key on the web (nothing on iOS and Android), or your own storage */
  persist?: string | AppShellStorage;
  /** The keys that toggle the sidebar on the web; `mod` is Command on a Mac and Control elsewhere. Default: 'mod+b' */
  shortcut?: string | false;
  /** The safe area. Default: none */
  insets?: AppShellInsets;
  /** Names the navigation for screen readers. Default: 'Main navigation' */
  'aria-label'?: string;
  /** The current view */
  children?: React.ReactNode;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<AppShellSlot>;
}

/** What rarely changes: read it alone and a drawer opening doesn't draw your view again. */
export interface AppShellLayout {
  form: AppShellForm;
  /** The room the views have, rounded to 8. Lay out by it, never by the window */
  contentWidth: number;
  insets: Required<AppShellInsets>;
  /** How much to leave under a view's last row, for the bar or the home indicator */
  barSpace: number;
}

export interface AppShellState {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** What the toggle does here: collapses the sidebar, or opens it over the content */
  toggle: () => void;
}

export interface AppShellHeaderProps extends ViewProps, ThemableProps {
  /** The view's title, read as a heading */
  title?: string;
  subtitle?: string;
  /** The way here, beside a sidebar or a rail; the last is this view. A phone shows the last with a back button */
  breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
  /** Buttons at the end */
  actions?: React.ReactNode;
  /** Goes back from a pushed view: a back button on a phone, the section's name before the title elsewhere */
  onBack?: () => void;
  /** On a phone, 'large' puts a big title under the bar. Default: 'default' */
  size?: HeaderSize;
  /** On a phone, the header's own parts */
  styles?: SlotStyles<HeaderSlot>;
}

export interface AppShellTriggerProps {
  style?: StyleProp<ViewStyle>;
}

export interface AppShellBrandProps extends ViewProps {
  /** The app's mark, on a tile of the primary color */
  mark: React.ReactNode;
  title: string;
  subtitle?: string;
}

export interface AppShellAccountProps {
  /** The picture: a URL or an image source. Falls back to the initials */
  avatar?: string | ImageSourcePropType;
  name: string;
  /** A second line, such as an email */
  description?: string;
  /** A menu that opens from it */
  items?: ActionSheetAction[];
  /** Without `items`, what a press does */
  onPress?: () => void;
  /** At the row's end, such as an icon that says what a press opens. With `items` the menu's own mark is there */
  trailing?: React.ReactNode;
  /** What a screen reader says for it. Default: the name */
  'aria-label'?: string;
  style?: StyleProp<ViewStyle>;
}

export interface SidebarPartProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export interface SidebarGroupProps extends SidebarPartProps, Pick<AppShellGroup, 'label' | 'icon' | 'collapsible' | 'defaultOpen'> {}

export interface SidebarGroupLabelProps {
  children: string;
  id?: string;
  /** Whether its rows show; without it the label is only a line */
  open?: boolean;
  onPress?: () => void;
  /** The `id` of what it folds */
  controls?: string;
}

export interface SidebarMenuItemProps extends Omit<AppShellItem, 'items' | 'defaultOpen'> {
  /** Instead of going to `value` */
  onPress?: () => void;
  /** A `SidebarMenuSub`: rows under this one */
  children?: React.ReactNode;
  /** With `children`, whether they show at first. Default: false */
  defaultOpen?: boolean;
}

/** How a sidebar's rows are drawn: with their labels, as icons, or as icons over names. */
export type PanelMode = 'full' | 'rail' | 'named';
export type PanelDensity = 'mouse' | 'touch' | 'drawer';

export interface PanelInfo {
  mode: PanelMode;
  density: PanelDensity;
  /** A row's width with its label, held while the column closes over it */
  inner: number;
  /** The labels' fade, or nothing where they never leave */
  fade?: ViewStyle;
}

/** The mark behind the current row: which row rests on it, and the one that travels between two. */
export interface SidebarMarker {
  restsAt: string | undefined;
  register: (key: string, node: HostInstance | null) => void;
}

/** What the shell's own parts share. */
export interface ShellInfo {
  nav: AppShellNav;
  value: string;
  select: (value: string) => void;
  /** Whether a group or a parent shows its rows */
  isOpen: (key: string, fallback: boolean) => boolean;
  setFold: (key: string, open: boolean) => void;
  action?: AppShellAction;
  header?: AppShellEnd;
  footer?: AppShellEnd;
  sidebar?: React.ReactNode;
  side: 'start' | 'end';
  label: string;
  slots?: SlotStyles<AppShellSlot>;
  shortcut: string | false;
  /** There is something to open over the content here */
  hasSheet: boolean;
  /** The toggle does something here */
  canToggle: boolean;
  /** A column stands beside the view */
  beside: boolean;
  main: React.RefObject<HostInstance | null>;
  mainId: string;
  /** The `id` of what the toggle opens */
  controls: string;
}

export interface NavRowProps {
  rowKey: string;
  label: string;
  icon?: AppShellIcon;
  badge?: number | boolean;
  count?: number | string;
  /** It is the current place, or stands for it */
  marked: boolean;
  current: boolean;
  disabled?: boolean;
  href?: string;
  external?: boolean;
  onPress?: () => void;
  /** A press of the arrow that points forward, or back */
  onForward?: () => void;
  onBackward?: () => void;
  /** Room at its end for a chevron */
  folds?: boolean;
  /** Set by a popover it opens */
  'aria-expanded'?: boolean;
  'aria-haspopup'?: 'dialog';
}
