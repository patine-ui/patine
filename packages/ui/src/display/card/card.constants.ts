import type { Design } from '@/core/theme/theme.types';
import type { CardDesign } from './card.types';

/**
 * Every design draws a hairline, so a card shows on a `background` and on a `surface` page; iOS fills it with `surface` and casts no shadow. A pressable card rises
 * on hover: two steps up the shadow scale and 2pt up in brand and the web, one step in place in Material (its elevated
 * card's hover), and two steps in place on iOS, whose touch screens dim it on press instead.
 */
export const CARD_DESIGN: Record<Design, CardDesign> = {
  brand: { radius: 'lg', fill: 'background', shadow: 'xs', hoverSteps: 2, hoverLift: 2, hoverTint: false },
  ios: { radius: 'md', fill: 'surface', shadow: 'none', hoverSteps: 2, hoverLift: 0, hoverTint: true },
  material: { radius: 'lg', fill: 'background', shadow: 'none', hoverSteps: 1, hoverLift: 0, hoverTint: true },
  web: { radius: 'md', fill: 'background', shadow: 'xs', hoverSteps: 2, hoverLift: 2, hoverTint: false },
};

/** The bloom's radii, in the logo's proportions: the disc, then the arc around it. */
export const BLOOM_DISC = 72;
export const BLOOM_ARC = 86;
