import { useEffect, useRef } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import { springTo } from '@/core/animation/feel.utils';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSpotStyle } from '@/core/animation/hooks/useSpotStyle';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useTrackPan } from '@/core/hooks/useTrackPan';
import type { Theme } from '@/core/theme/theme.types';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { COLOR_NOTCHES, COLOR_THUMB_GROW } from '@/pickers/color/color.constants';

interface Params {
  x: number;
  /** Only on a pad */
  y?: number;
  onMove: (x: number, y: number) => void;
  insetX?: number;
  theme: Theme;
}

/** A thumb on a slider or a pad: it stays under a finger exactly, and springs over when a tap, a key, a swatch or the app sends it. */
export const useColorThumb = ({ x, y, onMove, insetX, theme }: Params) => {
  const { giveTick } = useFeedback();
  const { snap } = theme.motion.springs;
  const feel = usePressFeel(theme);
  const across = useSharedValue(x);
  const down = useSharedValue(y ?? 0);
  const dragging = useRef(false);
  /** The notch it was last in. The colour runs on smoothly; the hand still feels how far it has gone. */
  const notch = useRef('');
  const pass = (toX: number, toY: number) => {
    const next = `${Math.round(toX * COLOR_NOTCHES)} ${y === undefined ? 0 : Math.round(toY * COLOR_NOTCHES)}`;
    if (next === notch.current) return;
    notch.current = next;
    giveTick(y === undefined ? toX : 1 - toY);
  };
  const pan = useTrackPan({
    insetX,
    onStart: (toX, toY) => {
      feel.handlers.onPressIn();
      pass(toX, toY);
      onMove(toX, toY);
    },
    onMove: (toX, toY) => {
      dragging.current = true;
      across.set(toX);
      down.set(toY);
      pass(toX, toY);
      onMove(toX, toY);
    },
    onEnd: () => {
      dragging.current = false;
      feel.handlers.onPressOut();
    },
  });

  useEffect(() => {
    if (dragging.current) return;
    springTo(across, x, snap);
    springTo(down, y ?? 0, snap);
  }, [across, down, snap, x, y]);

  return {
    style: useSpotStyle(across, { y: y === undefined ? undefined : down, hover: feel.hover, held: feel.held, grow: COLOR_THUMB_GROW }),
    /** Go on the pad or the slider. */
    trackProps: {
      onLayout: pan.onLayout,
      ...pan.panHandlers,
      ...GRAB_HAND,
      onPointerEnter: feel.handlers.onHoverIn,
      onPointerLeave: feel.handlers.onHoverOut,
    },
  };
};
