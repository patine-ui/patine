import { useCallback, useEffect, useMemo } from 'react';
import type { HostInstance, ViewStyle } from 'react-native';

import { Gesture } from 'react-native-gesture-handler';
import { measure, useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { SOFT } from '@/core/animation/animation.constants';
import type { GrabEvent } from '@/core/animation/animation.types';
import type { CarriedRowMotion, CarriedRowOptions, Carry } from '@/core/animation/carry.types';
import { about, CARRY, dentOf, leanOn, shiftFor, showsLine } from '@/core/animation/carry.utils';
import { kick, onJS, settle, webDeps } from '@/core/animation/feel.utils';
import { IS_WEB } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { useDragGesture } from './useDragGesture';

/** The least change of a lean worth a new spring, as a share of it. */
const LEAN_STEP = 0.02;

/** One row of a `useCarry` list: it gives where it's pressed, comes off the list, makes way for the one in the air and squeezes under it. */
export const useCarriedRow = (carry: Carry, { id, index, count, free, whole, grabbed }: CarriedRowOptions): CarriedRowMotion => {
  const { phase, carried, from, to, offset, tilt, stretch, back, layouts, over, kept, still, springs, register, onHold } = carry;
  const { snap, bounce, heavy } = springs;
  const ref = useAnimatedRef<HostInstance>();
  const size = useSharedValue({ width: 0, height: 0 });
  const at = useSharedValue({ x: 0.5, y: 0.5 });
  const way = useSharedValue(0);
  const y = useSharedValue(0);
  const up = useSharedValue(0);
  const thud = useSharedValue(0);
  const held = useSharedValue(0);
  const hover = useSharedValue(0);
  const lean = useSharedValue(0);
  const line = useSharedValue(1);

  /** What holds it. The row under the grip feels the touch too, and must not let go for it. */
  const hand = useSharedValue<'row' | 'grip' | null>(null);
  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(ref()) : undefined), [ref]);

  useEffect(() => register(id, { y, up, thud }), [register, id, y, up, thud]);

  /** Where on the row the hand is, whatever it took hold of. */
  const touch = useCallback(
    ({ absoluteX, absoluteY }: GrabEvent) => {
      'worklet';
      const box = measure(ref);
      if (!box?.width || !box.height) return;
      const scale = scaleOf ? scaleOf() : 1;
      at.set({
        x: Math.min(1, Math.max(0, ((absoluteX - box.pageX) * scale) / box.width)),
        y: Math.min(1, Math.max(0, ((absoluteY - box.pageY) * scale) / box.height)),
      });
    },
    [ref, scaleOf, at]
  );

  const grip = useMemo(() => {
    const lift = () => {
      'worklet';
      if (phase.get() !== 'held' || carried.get() !== id) return;
      carry.lift(id, index, at.get().x, at.get().y);
      if (phase.get() !== 'carry') return;
      settle(up, 1, bounce, { still });
    };
    /** Whether it was this one that held it, which it no longer does. */
    const letGo = (by: 'row' | 'grip') => {
      'worklet';
      if (hand.get() !== by) return false;
      hand.set(null);
      settle(held, 0, bounce, { still });
      onJS(onHold)(false);
      return true;
    };
    const grab = (by: 'row' | 'grip', event: GrabEvent) => {
      'worklet';
      hand.set(by);
      phase.set('held');
      carried.set(id);
      touch(event);
      settle(held, 1, snap, { still });
      onJS(onHold)(true);
    };
    const move = (distance: number) => {
      'worklet';
      if (carried.get() === id) carry.move(distance);
    };
    const drop = (speed: number, taken: boolean) => {
      'worklet';
      if (carried.get() !== id) return;
      if (phase.get() === 'carry') carry.drop(speed, taken);
      else if (phase.get() === 'held') {
        phase.set('idle');
        carried.set(null);
      }
    };
    return {
      row: {
        onGrab: (_: number, event: GrabEvent) => {
          'worklet';
          if (phase.get() === 'idle') grab('row', event);
        },
        onLift: lift,
        onMove: move,
        onRelease: (_: number, speed: number, _moved: boolean, taken: boolean) => {
          'worklet';
          if (letGo('row')) drop(speed, taken);
        },
      },
      grip: {
        onGrab: (_: number, event: GrabEvent) => {
          'worklet';
          if (phase.get() === 'idle' || (phase.get() === 'held' && carried.get() === id)) grab('grip', event);
        },
        onLift: lift,
        onMove: move,
        onRelease: (_: number, speed: number, _moved: boolean, taken: boolean) => {
          'worklet';
          if (letGo('grip')) drop(speed, taken);
        },
      },
    };
  }, [carry, id, index, at, up, held, hand, phase, carried, touch, snap, bounce, still, onHold]);

  const base = { axis: 'y', slop: SOFT.slop, scaleOf } as const;
  const mouse = useDragGesture({ ...base, enabled: free && whole, start: 'mouse', ...grip.row });
  const finger = useDragGesture({ ...base, enabled: free && whole, start: 'hold', ...grip.row });
  const gripGesture = useDragGesture({ ...base, enabled: free, start: 'touch', ...grip.grip });
  const gesture = useMemo(() => (IS_WEB ? Gesture.Race(mouse, finger) : Gesture.Race(finger)), [mouse, finger]);

  // The keyboard's hand: the row comes off the list where it stands, and lands there again.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when it's taken or put down
  useEffect(() => {
    if (!grabbed) return;
    at.set({ x: 0.5, y: 0.5 });
    settle(up, 1, bounce, { still });
    settle(held, 1, snap, { still });
    return () => {
      settle(up, 0, snap, { still });
      settle(held, 0, bounce, { still });
      if (!still) kick(thud, CARRY.squash, bounce);
    };
  }, [grabbed]);

  useAnimatedReaction(
    () => {
      const flying = phase.get() === 'carry' || phase.get() === 'landing';
      return flying ? shiftFor(layouts.get(), index, from.get(), to.get()) : null;
    },
    (next, last) => {
      if (next === last) return;
      if (next === null) way.set(0);
      else settle(way, next, back.get() ? heavy : snap, { still });
    },
    webDeps([phase, layouts, index, from, to, back, way, heavy, snap, still])
  );
  useAnimatedReaction(
    () => (free && over.get() === index ? 1 : 0),
    (next, last) => {
      if (next !== last && !(last === null && next === 0)) settle(hover, next, snap, { still });
    },
    webDeps([free, over, index, hover, snap, still])
  );
  useAnimatedReaction(
    () => {
      if (still || phase.get() !== 'carry') return 0;
      const next = leanOn(layouts.get(), index, from.get(), to.get(), offset.get());
      return Math.round(next / LEAN_STEP) * LEAN_STEP;
    },
    (next, last) => {
      if (next !== last && !(last === null && next === 0)) settle(lean, next, snap);
    },
    webDeps([still, phase, layouts, index, from, to, offset, lean, snap])
  );
  useAnimatedReaction(
    () => {
      const flying = phase.get() === 'carry' || phase.get() === 'landing';
      const loose = [flying ? -1 : over.get(), kept.get()].filter((place) => place >= 0);
      return showsLine(index, count, flying ? from.get() : -1, to.get(), loose) ? 1 : 0;
    },
    (next, last) => {
      if (next === last) return;
      if (last === null) line.set(next);
      else settle(line, next, snap, { still });
    },
    webDeps([phase, over, kept, index, count, from, to, line, snap, still])
  );

  const bodyStyle = useAnimatedStyle(
    () => {
      const flying = phase.get() === 'carry' || phase.get() === 'landing';
      const own = flying && carried.get() === id;
      const raised = still ? 0 : up.get();
      const pressed = dentOf(still ? 0 : held.get() * (1 - up.get()));
      const drawn = own ? stretch.get() * CARRY.stretch : 0;
      const pushed = own ? 0 : lean.get();
      const { width, height } = size.get();
      const pivot = Math.abs(pushed) > LEAN_STEP ? { x: 0.5, y: pushed > 0 ? 1 : 0 } : at.get();
      return {
        transform: about(
          { ...pivot, width, height },
          {
            // A row that has just landed is read from `y` on the very frame the list is drawn again: `way` may be one behind.
            moveY: (own ? offset.get() : y.get() + (flying ? way.get() : 0)) - raised * CARRY.rise,
            turn: own ? Math.asin(Math.min(1, Math.max(-1, tilt.get() / Math.max(1, width)))) : 0,
            wider: pressed.wider + thud.get() * CARRY.thud * 1.2 - drawn - raised * CARRY.narrow,
            taller: pressed.taller - thud.get() * CARRY.thud + drawn - Math.abs(pushed) * CARRY.lean,
          }
        ),
      };
    },
    webDeps([phase, carried, id, still, up, held, stretch, lean, size, at, offset, y, way, tilt, thud])
  ) as unknown as ViewStyle;

  const lineStyle = useAnimatedStyle(
    () => {
      const flying = phase.get() === 'carry' || phase.get() === 'landing';
      const own = flying && carried.get() === id;
      return {
        opacity: Math.min(1, Math.max(0, line.get())),
        transform: [{ translateY: own ? offset.get() : y.get() + (flying ? way.get() : 0) }],
      };
    },
    webDeps([phase, carried, id, line, offset, y, way])
  ) as unknown as ViewStyle;

  const onSize = useCallback((next: { width: number; height: number }) => size.set(next), [size]);
  return {
    ref,
    gesture,
    gripGesture,
    hover,
    held,
    up,
    line,
    onSize,
    bodyStyle,
    lineStyle,
  };
};
