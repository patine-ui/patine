import type { Design } from '@/core/theme/theme.types';
import type { RadioDesign } from './radio.types';

/** 'card': each option in a bordered box, the chosen one tinted, for choices with a price or a description. */
export const RADIO_VARIANT = {
  default: 'default',
  card: 'card',
} as const;

export const RADIO_INDICATOR = {
  circle: 'circle',
  check: 'check',
} as const;

/** How the circle answers, as Checkbox's box does: the whole row is the target, so it alone moves. */
export const CIRCLE_FEEL = { lift: 0.06, give: 0.12 } as const;

/** iOS has no radio button; its lists mark the chosen row with a check at the end, so the iOS design does too. */
export const RADIO_DESIGN: Record<Design, RadioDesign> = {
  brand: { indicator: RADIO_INDICATOR.circle, size: 22, dot: 8, ringWidth: 1.5, offColor: 'outline' },
  ios: { indicator: RADIO_INDICATOR.check, size: 22, dot: 0, ringWidth: 0, offColor: 'textDisabled' },
  material: { indicator: RADIO_INDICATOR.circle, size: 20, dot: 10, ringWidth: 2, offColor: 'textSecondary' },
  web: { indicator: RADIO_INDICATOR.circle, size: 16, dot: 8, ringWidth: 1.5, offColor: 'textSecondary' },
};
