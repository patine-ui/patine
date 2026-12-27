import type { ReactNode } from 'react';

import type { Theme } from '@/core/theme/theme.types';
import { isTextContent } from '@/core/utils/text.utils';
import type { BadgeColors } from '@/display/badge/badge.types';
import { getBadgeColors } from '@/display/badge/badge.utils';
import { PILL_VARIANT } from './pill.constants';
import type { PillVariant } from './pill.types';

/** Badge's colors for the variant; a filter that is on takes the soft primary, whatever its variant, under the
 * theme's text color: a light primary on its own tint can't be read. */
export const getPillColors = (colors: Theme['colors'], variant: PillVariant, selected = false): BadgeColors =>
  selected
    ? {
        background: colors.primaryMuted,
        text: colors.text,
        border: 'transparent',
      }
    : getBadgeColors(colors, variant);

/** Filled with a strong color, where a tint would muddy it: its movement answers alone. */
export const isStrongPill = (variant: PillVariant, selected = false) =>
  !selected && (variant === PILL_VARIANT.default || variant === PILL_VARIANT.destructive);

/** The ✕ steps back on a quiet pill, where the label leads; elsewhere it keeps the label's color. */
export const getRemoveColor = (colors: Theme['colors'], variant: PillVariant, selected = false) =>
  !selected && (variant === PILL_VARIANT.secondary || variant === PILL_VARIANT.outline)
    ? colors.textSecondary
    : getPillColors(colors, variant, selected).text;

/** What the ✕ is called: the app's own words, or "Remove" and the pill's name. */
export const getRemoveLabel = (template: string, name: string | undefined, children: ReactNode) => {
  const text = name ?? (isTextContent(children) ? [children].flat(2).join('') : '');
  return template.replace('{tag}', () => text).trim();
};
