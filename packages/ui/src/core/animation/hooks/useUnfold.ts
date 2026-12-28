import { useCallback, useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { afterPaint } from '@/core/animation/animation.utils';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { IS_WEB } from '@/core/core.constants';

/** As in `useCollapse`: on iOS and Android `scroll` clips and still lets what's inside have its own height. */
const CLIP = IS_WEB ? 'hidden' : 'scroll';

/**
 * `useCollapse` on a spring: a section's height opens and shuts, and pressed again half way it turns around from where it is, at
 * the speed it has. What's inside mounts to open and unmounts once shut. Open and at rest it's as tall as what's in it, from the
 * first draw on, so content that grows isn't cut. Put `style` last on the clipping view and `onContentLayout` on the one in it.
 * `onOpened` runs once it has opened all the way.
 */
export const useUnfold = (open: boolean, spring: SpringShape, onOpened?: () => void) => {
  const at = useSharedValue(open ? 1 : 0);
  const tall = useSharedValue(0);
  const [mounted, setMounted] = useState(open);
  const [measured, setMeasured] = useState(false);
  const wanted = useRef(open);
  wanted.current = open;
  const opened = useRef(onOpened);
  opened.current = onOpened;

  useEffect(() => {
    if (open && !mounted) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    // It opens once there's a height to grow to, and either way after a paint, so a slow frame doesn't eat the start.
    if (open) return measured ? afterPaint(() => springTo(at, 1, spring, { onEnd: () => opened.current?.() })) : undefined;
    return afterPaint(() =>
      springTo(at, 0, spring, {
        clamp: true,
        onEnd: () => {
          if (!wanted.current) setMounted(false);
        },
      })
    );
  }, [at, measured, mounted, open, spring]);

  const style = useAnimatedStyle(
    () => {
      const now = at.get();
      const full = tall.get();
      return {
        height: now === 1 ? 'auto' : Math.max(0, now * full),
        overflow: CLIP,
      };
    },
    webDeps([at, tall])
  ) as unknown as ViewStyle;

  const onContentLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { height } = e.nativeEvent.layout;
      if (height <= 0) return;
      tall.set(height);
      setMeasured(true);
    },
    [tall]
  );

  return {
    mounted,
    style,
    onContentLayout,
  };
};
