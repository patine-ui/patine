import { useRef } from 'react';
import type { GestureResponderHandlers } from 'react-native';

import type { useSpringSlide } from '@/core/animation/hooks/useSpringSlide';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useDirection } from '@/core/theme/ThemeProvider';
import { getSwipeDelta } from '@/core/utils/swipe.utils';
import { useDrag } from './useDrag';

interface SwipeOptions {
  /** Whether there is a page on that side: 1 for the next, -1 for the one before */
  canGo: (delta: number) => boolean;
  go: (delta: number) => void;
  /** The page's slide, which leans with the finger. Keep it stable */
  slide: ReturnType<typeof useSpringSlide>;
}

/** Turns a page with the finger: the page leans along, and a swipe left goes to the next and right to the one before, mirrored in RTL. */
export const useSwipe = ({ canGo, go, slide }: SwipeOptions): GestureResponderHandlers => {
  const { giveFeedback } = useFeedback();
  const rtl = useDirection() === 'rtl';
  // From where the page was picked up, so it doesn't jump by the distance that told a drag from a tap.
  const pickedUp = useRef<number | undefined>(undefined);
  return useDrag({
    // A mouse has the arrows.
    touchOnly: true,
    onStart: () => {
      pickedUp.current = undefined;
      slide.hold();
    },
    onMove: ({ dx }) => {
      pickedUp.current ??= dx;
      slide.follow(dx - pickedUp.current, canGo(dx < 0 === rtl ? -1 : 1));
    },
    onEnd: ({ dx, vx }) => {
      const delta = getSwipeDelta(dx, vx, rtl);
      if (!delta || !canGo(delta)) {
        slide.settle();
        return;
      }
      giveFeedback('detent');
      go(delta);
    },
    onCancel: slide.settle,
  });
};
