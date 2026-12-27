import type { CheckboxLook } from './checkbox.types';

export const CHECKBOX_LOOK: CheckboxLook = { size: 22, radius: 7, offColor: 'outline' };

/** The width of the box's edge, which the fill covers. */
export const BOX_BORDER = 1.5;

/** How the box answers: it grows a touch under a mouse and gives under a press. The whole row is the target, so the box alone moves. */
export const BOX_FEEL = { lift: 0.06, give: 0.12 } as const;

export const MIXED = 'mixed';
