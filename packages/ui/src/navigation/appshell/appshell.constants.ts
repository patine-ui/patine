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
