import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import { BLINK_MS } from '@/core/animation/animation.constants';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';
import { useTurning } from './useTurning';

/** A text caret, on and off with no fade: `useBlink` on the UI thread. Solid as it mounts, and when reducing motion. */
export const useBlinkStyle = () => {
  const turn = useTurning(true, BLINK_MS * 2);
  const still = useReducedMotion();
  return useAnimatedStyle(() => ({ opacity: still || turn.get() < 0.5 ? 1 : 0 }), webDeps([turn, still])) as unknown as ViewStyle;
};
