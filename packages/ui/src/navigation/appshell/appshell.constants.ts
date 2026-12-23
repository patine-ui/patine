import type { AppShellBreakpoints, AppShellForm } from './appshell.types';

export const APPSHELL_FORM = {
  bar: 'bar',
  rail: 'rail',
  sidebar: 'sidebar',
} as const satisfies Record<AppShellForm, AppShellForm>;

/** The shell's own widths each form starts at. */
export const APPSHELL_BREAKPOINTS: AppShellBreakpoints = { rail: 600, sidebar: 960 };

/** What fits along the bottom of a phone. */
export const MAX_BAR_ITEMS = 5;

/** The bar's last item when there are too many: never a place, so it can't clash with one. */
export const MORE_VALUE = '__more';

export const APPSHELL_LOOK = {
  /** The column's fill, over the page */
  background: 'surface',
  /** With labels, as icons, and as icons over names */
  width: { full: 264, rail: 64, named: 76 },
  /** Over a tablet's content, and a phone's drawer: at most this wide, and this share of the screen */
  overlay: { width: 280, dim: 0.5 },
  drawer: { width: 320, share: 0.85, radius: 'lg' },
  padding: 10,
  rowGap: 2,
  row: {
    radius: 'sm',
    padding: 12,
    gap: 12,
    /** By what points at them; `sub` is a row inside a group or under another */
    mouse: { height: 40, sub: 36, icon: 20, text: 'sm' },
    touch: { height: 44, sub: 44, icon: 20, text: 'sm' },
    drawer: { height: 48, sub: 44, icon: 22, text: 'md' },
    named: { size: 56, gap: 4, text: 10.5, textWidth: 60 },
  },
  group: { gap: 14, label: 28, chevron: 12 },
  badge: { size: 20, padding: 6, dot: 8, ring: 2 },
  action: { height: 40, drawer: 48, rail: 44, icon: 18, above: 10, under: 8 },
  brand: { height: 44, mark: 32, radius: 10 },
  account: { height: 52, avatar: 32, gap: 10 },
  menu: { width: 260, offset: 12, padding: 6 },
  header: { height: 56, start: 12, end: 20, gap: 8, button: 36, rule: 16 },
  /** A tab's icon, on a phone */
  barIcon: 22,
  /** The account's picture in a phone's header */
  triggerAvatar: 36,
  /** The core bar's floating action, over the bar's end */
  fabOffset: 16,
} as const;

/** The labels leave at once and come back once there's room for them, in ms. */
export const LABEL_DELAY_MS = 80;

/** The rail's tooltips: this long before the first, none between neighbours, in ms. */
export const TIP_DELAY_MS = 400;

export const DEFAULT_SHORTCUT = 'mod+b';
