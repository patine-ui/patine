import { useCallback, useRef, useState } from 'react';

import { DURATION, RELEASE_SPRING } from '@/core/animation/animation.constants';
import { spring, timing } from '@/core/animation/animation.utils';
import { useAnimatedTo } from '@/core/animation/hooks/useAnimatedTo';
import { useAnimatedValue } from '@/core/animation/hooks/useAnimatedValue';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { PRESS_SCALE } from '@/core/core.constants';
import type { TouchFeedbackState } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';

/**
 * Hover and press state for a pressable: an eased hover tint, then a dim while held (the tint only while `hoverEnabled`), and
 * with `scaleOnPress` a slight shrink that springs back. `handlers` go on the Pressable, `pressScale` in its transform, and
 * `feedback` on a <TouchFeedback /> inside the view the effects cover.
 */
export const useTouchFeedback = (
  theme: Theme,
  disabled = false,
  feedbackEnabled = true,
  scaleOnPress = false,
  hoverEnabled = true
): TouchFeedbackState => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [touched, setTouched] = useState(false);
  const hover = useAnimatedTo(hovered && hoverEnabled && !disabled ? 1 : 0, { duration: DURATION.fast });
  const press = useAnimatedValue(0);
  const pressScale = useAnimatedValue(1);
  const pressedAt = useRef(0);
  const duration = theme.animation.duration;

  const onPressIn = useCallback(() => {
    if (disabled) return;
    setPressed(true);
    setTouched(true);
    pressedAt.current = Date.now();
    // A shrink is motion: with reduce motion on, the dim alone answers the press.
    if (scaleOnPress && !isReducedMotion()) timing(pressScale, PRESS_SCALE, { duration: DURATION.instant }).start();
    if (feedbackEnabled) timing(press, 1, { duration: DURATION.instant }).start();
  }, [disabled, feedbackEnabled, press, pressScale, scaleOnPress]);

  const onPressOut = useCallback(() => {
    setPressed(false);
    // A quick tap still shows the press before letting go of it.
    const delay = Math.max(0, DURATION.instant - (Date.now() - pressedAt.current));
    spring(pressScale, 1, { ...RELEASE_SPRING, delay }).start();
    timing(press, 0, { duration, delay }).start();
  }, [duration, press, pressScale]);

  const onHoverIn = useCallback(() => {
    setHovered(true);
    setTouched(true);
  }, []);
  const onHoverOut = useCallback(() => setHovered(false), []);

  return {
    pressed: pressed && !disabled,
    pressScale,
    handlers: {
      onPressIn,
      onPressOut,
      onHoverIn,
      onHoverOut,
    },
    feedback: {
      touched,
      hover,
      press,
      theme,
    },
  };
};
