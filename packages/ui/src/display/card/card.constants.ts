import type { CardLook } from './card.types';

/** A hairline shows the card on a `background` and on a `surface` page. A pressable card rises on hover, two steps up the shadow scale. */
export const CARD_LOOK: CardLook = { radius: 'lg', fill: 'background', shadow: 'xs', hoverSteps: 2 };

/** How a pressable card answers: it rises, and a wide surface gives less than a button does. */
export const CARD_FEEL = { rise: 3, lift: 0.004, give: 0.015 } as const;

/** The bloom's radii, in the logo's proportions: the disc, then the arc around it. */
export const BLOOM_DISC = 72;
export const BLOOM_ARC = 86;
