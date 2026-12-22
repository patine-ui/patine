import type { Design } from '@/core/theme/theme.types';
import type { CardDesign } from './card.types';

/**
 * Every design draws a hairline, so a card shows on a `background` and on a `surface` page; iOS fills it with `surface` and casts no shadow. A pressable card rises
 * on hover: up the shadow scale, by a step in Material (its elevated card's hover) and two in the others.
 */
export const CARD_DESIGN: Record<Design, CardDesign> = {
  brand: { radius: 'lg', fill: 'background', shadow: 'xs', hoverSteps: 2, hoverTint: false },
  ios: { radius: 'md', fill: 'surface', shadow: 'none', hoverSteps: 2, hoverTint: true },
  material: { radius: 'lg', fill: 'background', shadow: 'none', hoverSteps: 1, hoverTint: true },
  web: { radius: 'md', fill: 'background', shadow: 'xs', hoverSteps: 2, hoverTint: false },
};

/** How a pressable card answers: it rises, and a wide surface gives less than a button does. */
export const CARD_FEEL = { rise: 3, lift: 0.004, give: 0.015 } as const;

/** The bloom's radii, in the logo's proportions: the disc, then the arc around it. */
export const BLOOM_DISC = 72;
export const BLOOM_ARC = 86;
