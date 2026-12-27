import { useId } from 'react';

import { useContentColor, useDirection, useTheme } from 'patine-ui/core';

import { DEFAULT_STROKE_WIDTH } from '../icons.constants';
import type { GlyphProps } from '../icons.types';
import { resolveColor, resolveIconSize, splitCut, toSvgId } from '../icons.utils';

/** Everything `Glyph` draws: size, color, strokes, the mask id, mirroring and what screen readers hear. */
export const useGlyph = ({
  icon,
  size = 'md',
  color,
  strokeWidth = DEFAULT_STROKE_WIDTH,
  'aria-label': accessibilityLabel,
  mirror: mirrorProp,
}: GlyphProps) => {
  const theme = useTheme();
  const contentColor = useContentColor();
  const rtl = useDirection() === 'rtl';
  const mirror = mirrorProp ?? (Boolean(icon.rtl) && rtl);
  const id = toSvgId(useId());
  const px = resolveIconSize(size);
  return {
    px,
    id,
    strokeWidth,
    ...splitCut(icon.paths),
    stroke: resolveColor(theme.colors as unknown as Record<string, string>, color, contentColor ?? theme.colors.textSecondary),
    box: {
      width: px,
      height: px,
      // Empty, not left out: React Native fails on a transform that goes away when the layout turns back.
      transform: mirror ? [{ scaleX: -1 }] : [],
    },
    a11y: accessibilityLabel ? { accessible: true, role: 'img' as const, 'aria-label': accessibilityLabel } : { 'aria-hidden': true },
  };
};
