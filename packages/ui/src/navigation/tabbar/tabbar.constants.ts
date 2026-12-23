import type { TabBarLook } from './tabbar.types';

export const TABBAR_LOOK: TabBarLook = {
  height: 64,
  background: 'background',
  selectedColor: 'primaryText',
  marker: 'primaryMuted',
  markerInset: 6,
  labelSize: 'xs',
  railWidth: 80,
};

/** How strong an item that isn't selected is, before a mouse brings it up. */
export const ITEM_REST = 0.7;

/** An item gives under a press; its marker leaning over is what answers the mouse. */
export const ITEM_FEEL = { rise: 0, lift: 0, give: 0.06 } as const;

/** Counts past this read as "99+". */
export const MAX_BADGE = 99;
