import { useCallback, useRef, useState } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import { DURATION } from '@/core/animation/animation.constants';
import { easeTo } from '@/core/animation/feel.utils';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import type { TouchFeedbackState } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';

/**
 * Hover and press state for a pressable: an eased hover tint, then a dim while held (the tint only while `hoverEnabled`).
 * `pressed` is kept only with `tracksPress`: it draws the control again on the way down and on the way up.
 * `handlers` go on the Pressable, and `feedback` on a <TouchFeedback /> inside the view the effects cover.
 */
export const useTouchFeedback = (
  theme: Theme,
  disabled = false,
  feedbackEnabled = true,
  hoverEnabled = true,
  tracksPress = false
): TouchFeedbackState => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [touched, setTouched] = useState(false);
  const hover = useEaseTo(hovered && hoverEnabled && !disabled ? 1 : 0, DURATION.fast);
  const press = useSharedValue(0);
  const pressedAt = useRef(0);
  const duration = theme.animation.duration;

  const onPressIn = useCallback(() => {
    if (disabled) return;
    if (tracksPress) setPressed(true);
    if (!feedbackEnabled) return;
    setTouched(true);
    pressedAt.current = Date.now();
    easeTo(press, 1, { duration: DURATION.instant });
  }, [disabled, feedbackEnabled, press, tracksPress]);

  const onPressOut = useCallback(() => {
    setPressed(false);
    // A quick tap still shows the press before letting go of it.
    const delay = Math.max(0, DURATION.instant - (Date.now() - pressedAt.current));
    easeTo(press, 0, { duration, delay });
  }, [duration, press]);

  const onHoverIn = useCallback(() => {
    setHovered(true);
    setTouched(true);
  }, []);
  const onHoverOut = useCallback(() => setHovered(false), []);

  return {
    pressed: pressed && !disabled,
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
