import type { Design } from '@/core/theme/theme.types';
import type { CheckboxDesign } from './checkbox.types';

/** iOS has no checkbox; its apps (Reminders, Mail) use a circle, so the iOS design does too. */
export const CHECKBOX_DESIGN: Record<Design, CheckboxDesign> = {
  brand: { size: 22, radius: 7, offColor: 'outline' },
  ios: { size: 22, radius: 'full', offColor: 'outline' },
  material: { size: 18, radius: 2, offColor: 'textSecondary' },
  web: { size: 16, radius: 4, offColor: 'textSecondary' },
};

/** The width of the box's edge, which the fill covers. */
export const BOX_BORDER = 1.5;

/** How the box answers: it grows a touch under a mouse and gives under a press. The whole row is the target, so the box alone moves. */
export const BOX_FEEL = { lift: 0.06, give: 0.12 } as const;

export const MIXED = 'mixed';
