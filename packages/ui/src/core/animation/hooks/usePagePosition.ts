import { type SharedValue, useDerivedValue } from 'react-native-reanimated';

import type { PagePositionOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/**
 * The page a scroll offset is at, from 0 to `count - 1` and fractional mid-swipe. `total` slides are laid out `step` apart: in a
 * loop that's several copies, and the step from the last page to the next copy's first runs back to the start. `start` is
 * the first slide's offset, and `sign` which way they go from it.
 */
export const usePagePosition = (
  offset: SharedValue<number>,
  { count, total, step, start, sign }: PagePositionOptions
): SharedValue<number> =>
  useDerivedValue(
    () => {
      if (step <= 0 || count < 1) return 0;
      const slide = Math.min(total - 1, Math.max(0, ((offset.get() - start) * sign) / step));
      const before = Math.floor(slide);
      const page = before % count;
      const next = Math.min(before + 1, total - 1) % count;
      return page + (next - page) * (slide - before);
    },
    webDeps([offset, count, total, step, start, sign])
  );
