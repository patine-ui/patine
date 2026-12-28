import type { RefObject } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { HostInstance, KeyboardEvent } from 'react-native';
import { Animated, Keyboard, Platform } from 'react-native';

import { KEYBOARD_SPRING, USE_NATIVE_DRIVER } from '@/core/animation/animation.constants';
import type { AnimatedInterpolation } from '@/core/animation/animation.types';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { IS_WEB, PLATFORM } from '@/core/core.constants';
import { aboveWindow } from '@/core/utils/window.utils';
import { useAnimatedValue } from './useAnimatedValue';

// The later pair is iOS's own correction: a view that opens while the keyboard is on its way has missed `Will`.
const SHOWS = Platform.OS === PLATFORM.ios ? (['keyboardWillShow', 'keyboardDidShow'] as const) : (['keyboardDidShow'] as const);
const HIDES = Platform.OS === PLATFORM.ios ? (['keyboardWillHide', 'keyboardDidHide'] as const) : (['keyboardDidHide'] as const);

interface KeyboardHeightOptions {
  /** The view the keyboard slides over, which must not move itself: a tab bar under it is left out of the height */
  view: RefObject<HostInstance | null>;
  /** Called with where the keyboard is going, as it sets off */
  onChange: (height: number) => void;
  /**
   * A value the app already has, which follows the keyboard under a finger too: `useKeyboardAnimation().height` of
   * react-native-keyboard-controller, 0 closed and minus its height open
   */
  height?: Animated.Value;
}

/**
 * How much of `view` the keyboard covers, as an animated value on the native thread. Without `height` it moves on iOS's own
 * keyboard spring as the keyboard sets off. Android says so only once the keyboard is up, so there it follows just after.
 * Always 0 on the web, where browsers move the page themselves.
 */
export const useKeyboardHeight = ({ view, onChange, height }: KeyboardHeightOptions): AnimatedInterpolation => {
  const own = useAnimatedValue(0);
  // What's under the view (a tab bar), which the keyboard covers first.
  const [under, setUnder] = useState(0);
  const latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => {
    if (IS_WEB) return;
    let heading = 0;
    const move = (to: number) => {
      if (to === heading) return;
      heading = to;
      latest.current(to);
      if (isReducedMotion()) own.setValue(to);
      else Animated.spring(own, { toValue: to, ...KEYBOARD_SPRING, useNativeDriver: USE_NATIVE_DRIVER }).start();
    };
    const show = ({ endCoordinates: keyboard }: Pick<KeyboardEvent, 'endCoordinates'>) =>
      view.current?.measureInWindow((_x, top, _width, tall) => {
        // iOS reports the top as 0 when the keyboard cross-fades instead of sliding, so there its height says where it is.
        const covered = keyboard.screenY === 0 ? keyboard.height : Math.max(0, top + aboveWindow() + tall - keyboard.screenY);
        setUnder(Math.max(0, keyboard.height - covered));
        move(covered);
      });
    // An iPad hides its keyboard when a real one is used, and says so with the bar of shortcuts that stays on screen.
    const hide = (event?: Pick<KeyboardEvent, 'endCoordinates'>) => {
      const bar = event?.endCoordinates;
      if (!view.current || !bar?.screenY || !bar.height) return move(0);
      view.current.measureInWindow((_x, top, width, tall) => {
        const covered = bar.width >= width ? top + aboveWindow() + tall - bar.screenY : 0;
        if (covered > 0) show({ endCoordinates: bar });
        else move(0);
      });
    };
    const subscriptions = [
      ...SHOWS.map((name) => Keyboard.addListener(name, show)),
      ...HIDES.map((name) => Keyboard.addListener(name, hide)),
    ];
    const open = Keyboard.metrics();
    if (open) show({ endCoordinates: open });
    return () => {
      for (const subscription of subscriptions) subscription.remove();
    };
  }, [view, own]);
  return useMemo(
    () =>
      height
        ? height.interpolate({ inputRange: [-under - 1, -under], outputRange: [1, 0], extrapolateRight: 'clamp' })
        : own.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
    [height, under, own]
  );
};
