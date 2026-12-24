import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type HostInstance, Platform, type ViewStyle } from 'react-native';

import {
  Easing,
  ReduceMotion,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { FEEL_EASE, holdAt, onJS, onUI, settle, webDeps } from '@/core/animation/feel.utils';
import type { Flip, FlipOptions, FlipPart } from '@/core/animation/flip.types';
import { FLIP_SPEED, flickMs, halfOf, landedOn, lowerFace, RIFFLE, restingFace, riffleFrom, thumbedTo } from '@/core/animation/flip.utils';
import { IS_WEB, PLATFORM } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { useDragGesture } from './useDragGesture';
import { useReducedMotion } from './useReducedMotion';

/** How far a finger moves before a flap comes with it: under this it's a press. */
const SLOP = 6;
/** One face over the other, with reduced motion. */
const FADE_MS = 120;

/**
 * Anything that turns over to the next: a line, a number, a card. It falls to `index` by itself, a finger that drags down or up
 * thumbs on or back through it with the flap under it at any angle, and a finger catches it on whatever flap it is.
 */
export const useFlip = ({ count, index, travel = 56, scrub = true, most = 6, onLand, onLetGo, onTap }: FlipOptions): Flip => {
  const still = useReducedMotion();
  const node = useRef<HostInstance>(null);
  const [lower, setLower] = useState(() => lowerFace(index));
  const at = useSharedValue(index);
  const held = useSharedValue(false);
  /** Where it was picked up. */
  const from = useSharedValue(index);
  /** Where it is going, or stands. */
  const heading = useSharedValue(index);
  /** The last `index` it was given: a face added behind a finger's back moves nothing. */
  const asked = useSharedValue(index);
  const byHand = useSharedValue(false);
  const faces = useSharedValue(count);
  const latest = useRef({ onLand, onLetGo, onTap });
  latest.current = { onLand, onLetGo, onTap };

  const fall = useCallback(
    (to: number) => {
      'worklet';
      const now = at.get();
      if (now === to) return;
      if (still) at.set(to);
      else if (Math.abs(to - now) > RIFFLE.over) {
        const start = riffleFrom(now, to);
        at.set(start);
        at.set(withTiming(to, { duration: Math.abs(to - start) * RIFFLE.ms, easing: Easing.linear }));
      } else settle(at, to, SIGNATURE_SPRINGS.snap, { clamp: true });
    },
    [at, still]
  );
  const send = useCallback(
    (to: number) => {
      'worklet';
      if (heading.get() === to) return;
      heading.set(to);
      // A finger that has it is not argued with. Let go without a drag, it goes there.
      if (held.get()) return;
      byHand.set(false);
      fall(to);
    },
    [heading, held, byHand, fall]
  );
  const fit = useCallback(
    (many: number, to: number) => {
      'worklet';
      faces.set(many);
      // The face it stood on is no more, so there is nothing to turn over from.
      if (at.get() >= Math.max(many, to + 1)) {
        at.set(to);
        heading.set(to);
      }
      if (asked.get() === to) return;
      asked.set(to);
      send(to);
    },
    [faces, at, heading, asked, send]
  );
  useEffect(() => onUI(fit)(count, index), [fit, count, index]);

  const landed = useCallback((face: number, hand: boolean) => latest.current.onLand?.(face, hand ? 'hand' : 'self'), []);
  useAnimatedReaction(
    () => at.get(),
    (now, before) => {
      const low = lowerFace(now);
      if (before === null || lowerFace(before) !== low) onJS(setLower)(low);
      const face = before === null ? null : landedOn(before, now);
      if (face !== null && face >= 0 && face < faces.get()) onJS(landed)(face, byHand.get());
    },
    webDeps([at, faces, byHand, landed])
  );

  const drag = useMemo(() => {
    const tapped = () => latest.current.onTap?.();
    const letGo = (to: number) => latest.current.onLetGo?.(to);
    return {
      onGrab: () => {
        'worklet';
        held.set(true);
        from.set(holdAt(at));
      },
      onMove: (distance: number) => {
        'worklet';
        byHand.set(true);
        const to = from.get() + distance / travel;
        const last = Math.max(0, faces.get() - 1);
        at.set(still ? Math.round(Math.min(last, Math.max(0, to))) : thumbedTo(to, last));
      },
      onTap: () => {
        'worklet';
        onJS(tapped)();
      },
      onRelease: (_: number, speed: number, moved: boolean) => {
        'worklet';
        held.set(false);
        if (!moved) {
          fall(heading.get());
          return;
        }
        const now = at.get();
        const to = still ? now : restingFace({ at: now, speed, travel, last: Math.max(0, faces.get() - 1), most });
        heading.set(to);
        onJS(letGo)(to);
        if (now === to) return;
        if (Math.abs(speed) * 1000 > FLIP_SPEED.riffle)
          at.set(withTiming(to, { duration: flickMs(to - now, speed, travel), easing: Easing.out(Easing.quad) }));
        else settle(at, to, SIGNATURE_SPRINGS.snap, { velocity: speed / travel, clamp: true });
      },
    };
  }, [at, held, from, heading, byHand, faces, fall, travel, most, still]);
  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(node.current) : undefined), []);
  const gesture = useDragGesture({ axis: 'y', enabled: scrub, slop: SLOP, scaleOf, ...drag });

  const flipTo = useCallback((to: number) => onUI(send)(to), [send]);
  return {
    at,
    lower,
    count,
    held,
    gesture,
    node,
    flipTo,
  };
};

/** Android works a turn's depth out about the middle of a view, not its edge, so there the flap gets shorter as it turns: the same under a finger. */
const SQUASHES = Platform.OS === PLATFORM.android;
const PERSPECTIVE = 1600;

/** How one half of a face stands and how dark it is. It reads `at` by itself, so it never waits for a render. */
export const useFlipHalf = (at: SharedValue<number>, index: number, part: FlipPart, lean?: SharedValue<number>) => {
  const turn = useAnimatedStyle(
    () => {
      const { degrees, seen } = halfOf(part, at.get() + (lean?.get() ?? 0) - index);
      return {
        opacity: seen ? 1 : 0,
        transform: SQUASHES
          ? [{ scaleY: Math.cos((degrees * Math.PI) / 180) }]
          : [{ perspective: PERSPECTIVE }, { rotateX: `${degrees}deg` }],
      };
    },
    webDeps([at, index, part, lean])
  ) as unknown as ViewStyle;
  const shade = useAnimatedStyle(
    () => ({ opacity: halfOf(part, at.get() + (lean?.get() ?? 0) - index).shade }),
    webDeps([at, index, part, lean])
  ) as unknown as ViewStyle;
  return {
    turn,
    shade,
  };
};

/** A face that comes over the last one without turning, for reduced motion: a fade is no motion, so it plays. */
export const useFaceFade = (fades: boolean) => {
  const seen = useSharedValue(fades ? 0 : 1);
  useEffect(() => {
    seen.set(withTiming(1, { duration: FADE_MS, easing: FEEL_EASE, reduceMotion: ReduceMotion.Never }));
  }, [seen]);
  return useAnimatedStyle(() => ({ opacity: seen.get() }), webDeps([seen])) as unknown as ViewStyle;
};
