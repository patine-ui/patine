import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { SheetMotionOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { dimAt } from '@/core/animation/sheet.motion';

/** A sheet, its backdrop and its footer, all drawn from where the sheet is, so they follow the finger and turn round with it. */
export const useSheetMotion = ({ progress, distance, y, dim, hold = 0 }: SheetMotionOptions) => {
  const { top, low, bottom, strength } = dim;
  const frame = useAnimatedStyle(
    () => ({ transform: [{ translateY: y.get() + (1 - progress.get()) * distance }] }),
    webDeps([progress, y, distance])
  );
  const backdrop = useAnimatedStyle(
    () => ({ opacity: dimAt(y.get() + (1 - progress.get()) * distance, { top, low, bottom, strength }) }),
    webDeps([progress, y, distance, top, low, bottom, strength])
  );
  const footer = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.min(Math.max(0, y.get()), hold) }] }), webDeps([y, hold]));
  return {
    frame: frame as unknown as ViewStyle,
    backdrop: backdrop as unknown as ViewStyle,
    footer: footer as unknown as ViewStyle,
  };
};
