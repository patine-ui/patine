import type { TabsLook } from './tabs.types';

export const TABS_VARIANT = {
  pills: 'pills',
  underline: 'underline',
} as const;

export const TABS_ORIENTATION = {
  horizontal: 'horizontal',
  vertical: 'vertical',
} as const;

/** Space between the pill track's edge and its tabs. */
export const TRACK_PADDING = 3;
/** How strong a label that isn't active is, before a mouse brings it up. */
export const LABEL_REST = 0.7;

/** How far (px) a panel rises into place when its tab is chosen. */
export const PANEL_RISE = 4;

export const TABS_LOOK: TabsLook = {
  variant: TABS_VARIANT.pills,
  pillHeight: 36,
  underlineHeight: 44,
  indicatorSize: 2,
  track: 'surface',
  activeLabel: 'text',
};
