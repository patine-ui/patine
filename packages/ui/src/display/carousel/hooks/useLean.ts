import { useState } from 'react';

import { useNudgeStyle } from '@/core/animation/hooks/useNudgeStyle';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { CAROUSEL_LOOK } from '@/display/carousel/carousel.constants';
import type { usePager } from './usePager';

type Pager = Pick<ReturnType<typeof usePager>, 'canGoForward' | 'canGoBack' | 'horizontal'>;

/** The arrow under the mouse leans the slides the way it would send them. */
export const useLean = (pager: Pager, arrows: boolean, theme: Theme) => {
  const [toward, setToward] = useState(0);
  const goes = arrows && (toward > 0 ? pager.canGoForward : pager.canGoBack);
  const rtl = useDirection() === 'rtl' && pager.horizontal;
  const leaning = useNudgeStyle(
    goes ? toward * (rtl ? 1 : -1) * CAROUSEL_LOOK.lean : 0,
    theme.motion.springs.snap,
    pager.horizontal ? 'x' : 'y'
  );
  return {
    leaning,
    setToward,
  };
};
