import { createContext, useContext, useMemo } from 'react';
import type { GestureResponderEvent } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** One finger's touch in a modal. */
interface ModalTouch {
  /** The modal's views were asked about it, or one of them has answered it: nothing is left to do */
  settled: boolean;
  from: { x: number; y: number } | null;
}

export const ModalTouchContext = createContext<ModalTouch | null>(null);

/** Further than this and it was no tap, in points. */
const TAP_SLOP = 10;

/**
 * For the view a modal's content is in. React Native asks a touch's owners from the top of the React tree, and a modal's go on through the
 * screen it is written in. A plain ScrollView there takes the first tap while the keyboard is up, only to put the keyboard away, so
 * a sheet's button would need a second one. The modal knows of such a tap because nobody asked it, and what was tapped answers it.
 */
export const useModalTouch = () =>
  useMemo(() => {
    const touch: ModalTouch = { settled: false, from: null };
    const end = () => {
      touch.settled = false;
      touch.from = null;
    };
    return {
      touch,
      handlers: {
        onStartShouldSetResponderCapture: () => {
          touch.settled = true;
          return false;
        },
        onTouchStart: ({ nativeEvent: { touches, pageX, pageY } }: GestureResponderEvent) => {
          touch.from = touches.length > 1 ? null : { x: pageX, y: pageY };
        },
        onTouchEnd: end,
        onTouchCancel: end,
      },
    };
  }, []);

/** An `onTouchEnd` for what is pressed in a modal: runs `press` for a tap that a ScrollView behind the modal has taken. */
export const useKeptTap = (press: ((e: GestureResponderEvent) => void) | undefined) => {
  const touch = useContext(ModalTouchContext);
  if (IS_WEB || !touch) return undefined;
  return (e: GestureResponderEvent) => {
    const { from, settled } = touch;
    // The innermost control answers, and a disabled one answers with nothing.
    touch.settled = true;
    if (settled || !from) return;
    const { pageX, pageY } = e.nativeEvent;
    if (Math.hypot(pageX - from.x, pageY - from.y) <= TAP_SLOP) press?.(e);
  };
};
