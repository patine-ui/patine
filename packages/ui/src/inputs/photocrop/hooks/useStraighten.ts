import { useCallback, useRef } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import { onJS } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import { turnAfter } from '@/inputs/photocrop/photocrop.utils';

const DOUBLE_MS = 350;

/** The ruler's drag, keys and ticks. A tick is felt at each degree, and a firmer one back at zero. */
export const useStraighten = (value: number, onTurn: (degrees: number) => void, onHold: (held: boolean) => void) => {
  const { giveFeedback, giveTick } = useFeedback();
  const at = useRef(value);
  at.current = value;
  const from = useRef(value);
  const tapped = useRef(0);

  const turnTo = (degrees: number) => {
    const next = Math.max(-CROP_LOOK.turn, Math.min(CROP_LOOK.turn, degrees));
    if (next === at.current) return;
    at.current = next;
    if (next === 0) giveFeedback('lift');
    else giveTick((next + CROP_LOOK.turn) / (CROP_LOOK.turn * 2));
    onTurn(next);
  };
  const calls = useCalls({
    grab: () => {
      from.current = at.current;
      onHold(true);
    },
    move: (distance: number) => turnTo(turnAfter(from.current, distance)),
    release: () => onHold(false),
    // Two taps, one after the other, bring it level again.
    tap: () => {
      const now = Date.now();
      if (now - tapped.current < DOUBLE_MS) turnTo(0);
      tapped.current = now;
    },
  });
  const held = useSharedValue(false);
  const onGrab = useCallback(() => {
    'worklet';
    held.set(true);
    onJS(calls.grab)();
  }, [calls, held]);
  const onMove = useCallback(
    (distance: number) => {
      'worklet';
      onJS(calls.move)(distance);
    },
    [calls]
  );
  const onRelease = useCallback(() => {
    'worklet';
    held.set(false);
    onJS(calls.release)();
  }, [calls, held]);
  const onTap = useCallback(() => {
    'worklet';
    onJS(calls.tap)();
  }, [calls]);
  const gesture = useDragGesture({
    axis: 'x',
    enabled: true,
    slop: 2,
    onGrab,
    onMove,
    onTap,
    onRelease,
  });

  return {
    gesture,
    step: (by: number) => turnTo(at.current + by),
    min: () => turnTo(-CROP_LOOK.turn),
    max: () => turnTo(CROP_LOOK.turn),
  };
};
