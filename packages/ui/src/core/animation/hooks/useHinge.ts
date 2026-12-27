import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HostInstance, ViewStyle } from 'react-native';

import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { FEEL_EASE, holdAt, onJS, settle, webDeps } from '@/core/animation/feel.utils';
import type { Hinge, HingeOptions } from '@/core/animation/hinge.types';
import {
  angleOf,
  castAt,
  castShown,
  HINGE_PERSPECTIVE,
  isLatched,
  liftedTo,
  liftSpeed,
  seenAt,
  shadeAt,
} from '@/core/animation/hinge.utils';
import { usePlatform } from '@/core/theme/ThemeProvider';
import { useDragClick } from './useDragClick';
import { useDragGesture } from './useDragGesture';
import { useReducedMotion } from './useReducedMotion';

const { heavy } = SIGNATURE_SPRINGS;
/** How far a finger goes before it lifts the cover and isn't pressing it. */
const SLOP = 6;
/** With reduce motion the cover fades and slides off in this long, in ms. */
const STILL_MS = 150;
/** A cover that never left the ground by more than this doesn't land on it. */
const ALOFT = 0.05;

/**
 * Any cover over any control, on a hinge, with weight. It is under the finger at every angle; past `latchAt` it catches and stays up for
 * `holdFor`, before that it falls. A finger can catch it in the air. For a `HingeView`, which keeps what is under it out of reach until then.
 */
export const useHinge = ({
  height,
  open,
  angle = 118,
  latchAt = 0.62,
  holdFor = 2500,
  paused = false,
  edge = 'top',
  disabled = false,
  hover,
  onOpenChange,
  onLatch,
  onLand,
}: HingeOptions): Hinge => {
  const still = useReducedMotion();
  // Android draws a turn about an edge from the middle of the view, so the hinge would drift. There the cover shortens instead, as seen
  // from the front: the same place under the finger, without the depth.
  const flat = usePlatform() === 'android';
  const at = useSharedValue(open ? 1 : 0);
  const left = useSharedValue(1);
  const from = useSharedValue(0);
  const aloft = useSharedValue(open);
  const [past, setPast] = useState(open);
  const coverRef = useRef<HostInstance>(null);
  const click = useDragClick(coverRef, !disabled);
  const reachable = open && past && !disabled;
  const latest = useRef({ open, paused, reachable, holdFor, disabled, onOpenChange, onLatch, onLand });
  latest.current = { open, paused, reachable, holdFor, disabled, onOpenChange, onLatch, onLand };

  const goTo = useCallback(
    (up: boolean) => {
      const to = up ? 1 : 0;
      if (still) at.set(withTiming(to, { duration: STILL_MS, easing: FEEL_EASE, reduceMotion: ReduceMotion.Never }));
      else settle(at, to, heavy);
    },
    [at, still]
  );

  // The clock is JavaScript's own: what is under the cover is pressed there too, so the two can't disagree. `left` only draws it.
  const clock = useMemo(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ends = 0;
    let rest: number | null = null;
    let held = false;
    const stop = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      rest = Math.max(0, ends - Date.now());
      cancelAnimation(left);
    };
    const run = () => {
      const { holdFor: whole, paused: waits, reachable: up } = latest.current;
      if (timer !== undefined || whole === null || waits || held || !up) return;
      const ms = rest ?? whole;
      ends = Date.now() + ms;
      left.set(withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
      timer = setTimeout(() => {
        timer = undefined;
        rest = 0;
        latest.current.onOpenChange?.(false, 'time');
      }, ms);
    };
    const wind = () => {
      stop();
      rest = null;
      left.set(1);
    };
    /** It never runs while a finger has the cover. */
    const hold = (on: boolean) => {
      held = on;
      if (on) stop();
    };
    return {
      stop,
      run,
      wind,
      hold,
    };
  }, [left]);

  // Full again each time it comes up, and stopped the moment it can't be reached.
  useEffect(() => {
    if (!reachable) return;
    clock.wind();
    return clock.stop;
  }, [clock, reachable]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` reads `reachable` itself; it is asked again when that changes
  useEffect(() => {
    if (paused) clock.stop();
    else clock.run();
  }, [clock, paused, reachable]);

  const was = useRef(open);
  useEffect(() => {
    if (was.current === open) return;
    was.current = open;
    goTo(open);
  }, [goTo, open]);

  const cross = useCallback((up: boolean) => {
    setPast(up);
    if (up) latest.current.onLatch?.();
  }, []);
  const land = useCallback(() => latest.current.onLand?.(), []);
  useAnimatedReaction(
    () => at.get(),
    (now, before) => {
      if (before === null) return;
      const up = isLatched(now, latchAt);
      if (up !== isLatched(before, latchAt)) onJS(cross)(up);
      if (now > ALOFT) aloft.set(true);
      else if (now <= 0 && aloft.get()) {
        aloft.set(false);
        onJS(land)();
      }
    },
    webDeps([at, latchAt, aloft])
  );
  const drag = useMemo(() => {
    const lid = { height, angle };
    // Away from what is under: up from a hinge at the top.
    const away = edge === 'top' ? -1 : 1;
    // By name: a worklet takes a copy of every object it reads from.
    const { hold } = clock;
    const swallow = click.hold;
    const letGo = (up: boolean) => {
      click.release();
      hold(false);
      if (up === latest.current.open) {
        if (!up) return;
        clock.wind();
        clock.run();
        return;
      }
      latest.current.onOpenChange?.(up, 'hand');
      // An app that keeps it as it was gets it back.
      setTimeout(() => latest.current.open !== up && goTo(latest.current.open));
    };
    const putBack = () => {
      hold(false);
      goTo(latest.current.open);
      clock.run();
    };
    return {
      onGrab: () => {
        'worklet';
        from.set(holdAt(at));
        onJS(hold)(true);
      },
      onLift: () => {
        'worklet';
        onJS(swallow)();
      },
      onMove: (moved: number) => {
        'worklet';
        at.set(liftedTo(from.get(), moved * away, lid));
      },
      onRelease: (_moved: number, speed: number, dragged: boolean) => {
        'worklet';
        if (!dragged) {
          onJS(putBack)();
          return;
        }
        const up = isLatched(at.get(), latchAt);
        if (still) onJS(goTo)(up);
        else settle(at, up ? 1 : 0, heavy, { velocity: liftSpeed(at.get(), speed * away, lid) });
        onJS(letGo)(up);
      },
    };
  }, [angle, at, click, clock, edge, from, goTo, height, latchAt, still]);
  const gesture = useDragGesture({ axis: 'y', enabled: !disabled, slop: SLOP, ...drag });

  const sign = edge === 'top' ? 1 : -1;
  const coverStyle = useAnimatedStyle(
    () => {
      const up = at.get();
      const over = hover ? hover.get() : 0;
      if (still) {
        return {
          opacity: 1 - up,
          transform: [{ translateY: -sign * up * height }],
        };
      }
      const degrees = angleOf(up, over, angle);
      return {
        opacity: 1,
        transform: flat ? [{ scaleY: seenAt(degrees) }] : [{ perspective: HINGE_PERSPECTIVE }, { rotateX: `${sign * degrees}deg` }],
      };
    },
    webDeps([at, hover, still, sign, height, angle, flat])
  );
  const shadeStyle = useAnimatedStyle(
    () => {
      const up = at.get();
      const over = hover ? hover.get() : 0;
      return { opacity: still ? 0 : shadeAt(angleOf(up, over, angle)) };
    },
    webDeps([at, hover, still, angle])
  );
  const castStyle = useAnimatedStyle(
    () => {
      const up = at.get();
      const over = hover ? hover.get() : 0;
      const degrees = angleOf(up, over, angle);
      return {
        opacity: still ? 0 : castShown(degrees, angle),
        transform: [{ scaleY: castAt(degrees) }],
      };
    },
    webDeps([at, hover, still, angle])
  );

  const ask = useCallback((up: boolean) => {
    const { open: now, disabled: off, onOpenChange: tell } = latest.current;
    if (now !== up && !(up && off)) tell?.(up, 'code');
  }, []);

  return {
    at,
    left,
    reachable,
    gesture,
    edge,
    coverRef,
    coverStyle: coverStyle as unknown as ViewStyle,
    shadeStyle: shadeStyle as unknown as ViewStyle,
    castStyle: castStyle as unknown as ViewStyle,
    open: useCallback(() => ask(true), [ask]),
    close: useCallback(() => ask(false), [ask]),
  };
};
