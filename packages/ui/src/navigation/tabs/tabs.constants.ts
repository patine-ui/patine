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
/** How far the marker reaches toward the tab under the mouse. */
export const INDICATOR_REACH = 4;
/** How strong a label that isn't active is, before a mouse brings it up. */
export const LABEL_REST = 0.7;

export const TABS_LOOK: TabsLook = {
  variant: TABS_VARIANT.pills,
  pillHeight: 36,
  underlineHeight: 44,
  indicatorSize: 2,
  track: 'surface',
  activeLabel: 'text',
};
