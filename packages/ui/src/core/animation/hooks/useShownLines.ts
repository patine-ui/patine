import { useCallback, useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { afterPaint } from '@/core/animation/animation.utils';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { IS_WEB } from '@/core/core.constants';

/** As in `useUnfold`: on iOS and Android `scroll` clips and still lets what's inside have its own height. */
const CLIP = IS_WEB ? 'hidden' : 'scroll';

/**
 * Text that opens from its first lines to all of it, on a spring a second press turns around. Draw it twice in the clipping view
 * that takes `style`, cut and whole, and keep the one `whole` doesn't name out of the flow: both are always measured, so there's
 * a height to move to before the first press, and `fits` says the cut one lost nothing. Neither is laid out again on the way.
 */
export const useShownLines = (open: boolean, spring: SpringShape) => {
  const at = useSharedValue(open ? 1 : 0);
  const cut = useSharedValue(0);
  const all = useSharedValue(0);
  const heights = useRef({ cut: 0, all: 0 });
  const [fits, setFits] = useState(false);
  const [closing, setClosing] = useState(false);
  const was = useRef(open);

  // On the way shut the whole text stays, and the cut one comes back when it's there.
  if (was.current !== open) {
    was.current = open;
    setClosing(!open);
  }

  useEffect(
    () =>
      afterPaint(() =>
        springTo(at, open ? 1 : 0, spring, {
          clamp: !open,
          onEnd: () => {
            if (!was.current) setClosing(false);
          },
        })
      ),
    [at, open, spring]
  );

  const style = useAnimatedStyle(
    () => {
      const now = at.get();
      const [from, to] = [cut.get(), all.get()];
      return {
        height: now === 1 || !from || !to ? 'auto' : from + (to - from) * now,
        overflow: CLIP,
      };
    },
    webDeps([at, cut, all])
  ) as unknown as ViewStyle;

  const measure = useCallback(
    (which: 'cut' | 'all', e: LayoutChangeEvent) => {
      const { height } = e.nativeEvent.layout;
      if (height <= 0) return;
      heights.current[which] = height;
      (which === 'cut' ? cut : all).set(height);
      const { cut: short, all: full } = heights.current;
      // A point of slack: the two are rounded apart on some screens.
      if (short && full) setFits(full <= short + 1);
    },
    [all, cut]
  );

  return {
    whole: open || closing,
    fits,
    style,
    onCutLayout: useCallback((e: LayoutChangeEvent) => measure('cut', e), [measure]),
    onAllLayout: useCallback((e: LayoutChangeEvent) => measure('all', e), [measure]),
  };
};
