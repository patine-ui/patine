import { useCallback, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, type ViewStyle } from 'react-native';

import { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue } from 'react-native-reanimated';

import type { GrabEvent } from '@/core/animation/animation.types';
import { about, dentOf } from '@/core/animation/carry.utils';
import { holdAt, onJS, onUI, settle, webDeps } from '@/core/animation/feel.utils';
import type { SwipeRow, SwipeRowOptions, SwipeWay } from '@/core/animation/swipe.types';
import { drawSwipe, isArmed, isGoingBack, restOf, SWIPE } from '@/core/animation/swipe.utils';
import { useDragGesture } from './useDragGesture';
import { useReducedMotion } from './useReducedMotion';

const clamp01 = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/** A row that is pulled aside, on the UI thread: it gives where it's pressed, opens past half of what waits there, and leaves on a long swipe. */
export const useSwipeRow = (options: SwipeRowOptions): SwipeRow => {
  const { enabled, left, right, full, slot, springs, scaleOf, rtl } = options;
  const { snap, bounce } = springs;
  const still = useReducedMotion();
  const x = useSharedValue(0);
  const hover = useSharedValue(0);
  const held = useSharedValue(0);
  const arm = useSharedValue(0);
  const nearLeft = useSharedValue(0);
  const nearRight = useSharedValue(0);
  const size = useSharedValue({ width: 0, height: 0 });
  const at = useSharedValue(0.5);
  const base = useSharedValue(0);
  const open = useSharedValue<SwipeWay | 0>(0);
  const armed = useSharedValue(false);
  /** On its way out, to run what waits there. */
  const leaving = useSharedValue<SwipeWay | 0>(0);
  const inHand = useSharedValue(false);
  const over = useSharedValue(false);

  const latest = useRef(options);
  latest.current = options;
  const pointed = useRef<{ way: SwipeWay | 0; reach: number }>({ way: 0, reach: 0 });
  const busy = useRef(false);
  const mouse = useRef<Parameters<SwipeRow['onPoint']>[0]>(null);
  const [calls] = useState(() => ({
    hold: (on: boolean) => {
      busy.current = on;
      latest.current.onHold(on);
      // The mouse may have left the row it was holding.
      if (!on) point.current(mouse.current);
    },
    lift: () => latest.current.onLift(),
    rest: (way: SwipeWay | 0) => {
      pointed.current = { way: 0, reach: 0 };
      latest.current.onRest(way);
    },
    arm: (on: boolean) => latest.current.onArm(on),
    leave: (way: SwipeWay) => latest.current.onLeave(way),
    gone: () => {
      const way = leaving.get();
      if (!way) return;
      leaving.set(0);
      latest.current.onGone(way);
    },
  }));

  const rest = useCallback(
    (way: SwipeWay | 0, velocity?: number) => {
      'worklet';
      const reach = (way > 0 ? left : right) * slot;
      open.set(way);
      armed.set(false);
      settle(arm, 0, snap, { still });
      settle(nearLeft, 0, snap, { still });
      settle(nearRight, 0, snap, { still });
      // Never past 0 as it closes: it would show the other side.
      settle(x, way * reach, way ? bounce : snap, { velocity, clamp: !way, still });
      onJS(calls.rest)(way);
    },
    [left, right, slot, open, armed, arm, nearLeft, nearRight, x, snap, bounce, still, calls]
  );

  const drag = useMemo(
    () => ({
      onGrab: (from: number, _event: GrabEvent) => {
        'worklet';
        at.set(clamp01(from / Math.max(1, size.get().width)));
        settle(held, 1, snap, { still });
        onJS(calls.hold)(true);
      },
      onLift: () => {
        'worklet';
        base.set(holdAt(x));
        leaving.set(0);
        inHand.set(true);
        onJS(calls.lift)();
      },
      onMove: (distance: number) => {
        'worklet';
        const next = drawSwipe(base.get() + distance, left, right);
        x.set(next);
        const now = isArmed(next, size.get().width, full, left, right);
        if (now === armed.get()) return;
        armed.set(now);
        settle(arm, now ? 1 : 0, bounce, { still });
        onJS(calls.arm)(now);
      },
      onRelease: (_distance: number, speed: number, moved: boolean, taken: boolean) => {
        'worklet';
        settle(held, 0, bounce, { still });
        onJS(calls.hold)(false);
        if (!moved) return;
        inHand.set(false);
        const now = x.get();
        const way = now > 0 ? 1 : -1;
        if (taken) rest(open.get());
        else if (armed.get()) {
          leaving.set(way);
          onJS(calls.leave)(way);
          settle(x, way * (size.get().width + SWIPE.gap), snap, { velocity: speed, clamp: true, still, onEnd: calls.gone });
        } else rest(restOf(now, speed, left * slot, right * slot), Math.min(SWIPE.throw, Math.max(-SWIPE.throw, speed)));
      },
    }),
    [at, size, held, snap, bounce, still, calls, base, x, leaving, inHand, left, right, full, armed, arm, rest, open, slot]
  );
  const { width } = useWindowDimensions();
  const isTaken = useCallback(
    (from: number) => {
      'worklet';
      return isGoingBack(from, width, rtl);
    },
    [width, rtl]
  );
  const gesture = useDragGesture({ axis: 'x', enabled, slop: SWIPE.slop, scaleOf, isTaken, ...drag });

  const point = useRef<SwipeRow['onPoint']>(() => undefined);
  point.current = (to) => {
    mouse.current = to;
    if (busy.current) return;
    const on = to !== null;
    if (over.get() !== on) {
      over.set(on);
      settle(hover, on ? 1 : 0, snap, { still });
    }
    const way = open.get() || leaving.get() || !to ? 0 : to.way;
    const reach = to?.close ? SWIPE.near : SWIPE.lean;
    if (pointed.current.way === way && (way === 0 || pointed.current.reach === reach)) return;
    pointed.current = { way, reach };
    settle(nearLeft, way > 0 ? 1 : 0, snap, { still });
    settle(nearRight, way < 0 ? 1 : 0, snap, { still });
    if (!open.get() && !leaving.get()) settle(x, still ? 0 : way * reach, snap, { still });
  };

  // Out as good as whole: the last of a spring is too slow to wait for.
  useAnimatedReaction(
    () => leaving.get() !== 0 && Math.abs(x.get()) > size.get().width - 2,
    (out, was) => {
      if (out && !was) onJS(calls.gone)();
    },
    webDeps([leaving, x, size, calls])
  );
  const loose = useDerivedValue<number>(
    () => (over.get() || inHand.get() || held.get() > 0.05 || open.get() !== 0 || leaving.get() !== 0 ? 1 : 0),
    webDeps([over, inHand, held, open, leaving])
  );

  const frontStyle = useAnimatedStyle(
    () => {
      const pulled = Math.abs(x.get());
      const pressed = dentOf(still ? 0 : held.get() * (1 - clamp01(pulled / 60)));
      return { transform: about({ x: at.get(), y: 0.5, ...size.get() }, { moveX: x.get(), ...pressed }) };
    },
    webDeps([x, still, held, at, size])
  ) as unknown as ViewStyle;
  const faceStyle = useAnimatedStyle(
    () => ({ opacity: clamp01((Math.abs(x.get()) - SWIPE.near) / 40) }),
    webDeps([x])
  ) as unknown as ViewStyle;

  return {
    gesture,
    x,
    hover,
    held,
    arm,
    near: { left: nearLeft, right: nearRight },
    size,
    loose,
    still,
    onSize: (next) => size.set(next),
    onPoint: point.current,
    go: (way) => onUI(rest)(way),
    frontStyle,
    faceStyle,
  };
};
