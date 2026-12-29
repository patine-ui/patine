import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import type { HostInstance, ViewStyle } from 'react-native';

import { Gesture, type GestureStateChangeEvent, PointerType } from 'react-native-gesture-handler';
import { ReduceMotion, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import type { SpringShape } from '@/core/animation/animation.types';
import { FEEL_EASE, holdAt, onJS, onUI, settle, webDeps } from '@/core/animation/feel.utils';
import type { Peel, PeelOptions } from '@/core/animation/peel.types';
import {
  backFrom,
  flatOf,
  foldOf,
  holdCorner,
  inwardOf,
  marginOf,
  OPEN_AT,
  openOf,
  opensFrom,
  peeledOf,
} from '@/core/animation/peel.utils';
import { REST_MS } from '@/core/core.constants';
import { beyond } from '@/core/utils/track.utils';
import { useCalls } from './useCalls';
import { useDragClick } from './useDragClick';
import { useReducedMotion } from './useReducedMotion';

const { snap, heavy } = SIGNATURE_SPRINGS;

/** How far a finger goes before it's a drag and not a tap. */
const SLOP = 4;
/** How much of each move's speed counts, so one jumpy event doesn't throw the sheet. */
const SPEED_BLEND = 0.5;
/** This near its place it has arrived: the spring itself ends about a second later. */
const LANDED = 3;
/** With reduce motion, what is under fades in. */
const FADE_MS = 150;

const clampTo = (at: number, size: number, box: number) => {
  'worklet';
  return Math.min(Math.max(at - box / 2, 0), Math.max(0, size - box));
};

/**
 * Any sheet over any content, lifted by a corner: the corner is under the finger, and the fold, the back of the sheet and what shows
 * under it all follow from where it is. A finger takes it from wherever it is, also on its way. All of it runs on the UI thread, on
 * two numbers; `PeelView` draws it.
 */
export const usePeel = (options: PeelOptions): Peel => {
  const { width, height, corner, rtl, open, reveal, lean = 3, grab = 64, rest = 0, disabled = false } = options;
  const still = useReducedMotion();
  const root = useRef<HostInstance>(null);
  const click = useDragClick(root, true);
  const latest = useRef(options);
  latest.current = options;

  const flat = useMemo(() => flatOf({ lean, rest }), [lean, rest]);
  const peeled = useMemo(() => openOf({ width, height, reveal, lean }), [width, height, reveal, lean]);

  /** Where the corner is, inward from where it lay. With reduce motion it stays at its rest. */
  const start = open && !still ? peeled : flat;
  const a = useSharedValue(start.a);
  const b = useSharedValue(start.b);
  /** 1 while it is open or on its way there */
  const goal = useSharedValue(open ? 1 : 0);
  const shown = useSharedValue(open ? 1 : 0);
  const held = useSharedValue(false);
  /** Let go or sent, and not there yet */
  const landing = useSharedValue(false);
  /** The drag: where the corner was taken, how it moves and which way it would go now */
  const from = useSharedValue({ a: 0, b: 0 });
  /** Where the finger came down */
  const down = useSharedValue({ x: 0, y: 0 });
  const last = useSharedValue({ a: 0, b: 0, at: 0 });
  const speed = useSharedValue({ a: 0, b: 0 });
  const moved = useSharedValue(false);
  const over = useSharedValue(false);

  // An app that leaves `open` as it was gets the sheet back: the refusal and the news of it reach the effect in one render.
  const [asked, ask] = useReducer((count: number) => count + 1, 0);
  const calls = useCalls({
    // The sheet is moving already, so drawing the new state gives way to its frames. Both in one, or a refusal would seem to come first.
    change: (next: boolean) =>
      startTransition(() => {
        latest.current.onOpenChange?.(next);
        ask();
      }),
    cross: (willOpen: boolean) => latest.current.onCross?.(willOpen),
    lift: () => {
      click.hold();
      latest.current.onLift?.();
    },
    land: (isOpen: boolean) => latest.current.onLand?.(isOpen),
    release: click.release,
  });

  const goTo = useCallback(
    (toOpen: boolean, speedA?: number, speedB?: number) => {
      'worklet';
      goal.set(toOpen ? 1 : 0);
      if (still) {
        shown.set(withTiming(toOpen ? 1 : 0, { duration: FADE_MS, easing: FEEL_EASE, reduceMotion: ReduceMotion.Never }));
        onJS(calls.land)(toOpen);
        return;
      }
      shown.set(toOpen ? 1 : 0);
      const to = toOpen ? peeled : flat;
      const spring = toOpen ? heavy : snap;
      settle(a, to.a, spring, { velocity: speedA });
      settle(b, to.b, spring, { velocity: speedB });
      landing.set(true);
    },
    [a, b, flat, goal, landing, peeled, calls, shown, still]
  );

  // `open` changed, or a hand asked for a change it didn't get.
  useEffect(() => {
    void asked;
    onUI(() => {
      'worklet';
      if (goal.get() === (open ? 1 : 0)) return;
      // Under a finger it stays there; letting go decides.
      if (held.get()) goal.set(open ? 1 : 0);
      else goTo(open);
    })();
  }, [asked, goTo, goal, held, open]);

  // Its place moved. Another size puts it there at once, and a layout effect does it before a frame shows the old fold; anything else,
  // such as more to show, is a move.
  const drawn = useRef({ width, height, still, flat, peeled });
  useLayoutEffect(() => {
    const was = drawn.current;
    drawn.current = { width, height, still, flat, peeled };
    const other = was.still !== still;
    const flatMoved = other || was.flat !== flat;
    const openMoved = other || was.peeled !== peeled;
    if (!flatMoved && !openMoved) return;
    const jump = other || was.width !== width || was.height !== height;
    onUI(() => {
      'worklet';
      const isOpen = goal.get() === 1;
      if (held.get() || !(isOpen ? openMoved : flatMoved)) return;
      const to = isOpen && !still ? peeled : flat;
      // On its way it keeps its speed and heads for the new place.
      const at = { still: jump && !landing.get() };
      settle(a, to.a, snap, at);
      settle(b, to.b, snap, at);
      if (other) shown.set(goal.get());
    })();
  }, [a, b, flat, goal, height, held, landing, peeled, shown, still, width]);

  useAnimatedReaction(
    () => {
      const atA = a.get();
      const atB = b.get();
      const to = goal.get() === 1 ? peeled : flat;
      return landing.get() ? Math.hypot(atA - to.a, atB - to.b) : -1;
    },
    (away) => {
      if (away < 0 || away > LANDED) return;
      landing.set(false);
      onJS(calls.land)(goal.get() === 1);
    },
    webDeps([a, b, goal, landing, flat, peeled, calls])
  );

  const [gesture, flapGesture] = useMemo(() => {
    const toward = inwardOf({ corner, rtl });
    const size = { width, height };
    const level = lean === 0;
    const follow = (x: number, y: number) => {
      'worklet';
      const taken = from.get();
      const raw = { a: level ? 0 : taken.a + toward.x * x, b: taken.b + toward.y * y };
      const now = Date.now();
      const before = last.get();
      const passed = now - before.at;
      // Browsers keep reporting the last move's speed after a finger has come to rest, so it's measured here.
      if (passed > 0) {
        const was = speed.get();
        speed.set({
          a: was.a + ((raw.a - before.a) / passed - was.a) * SPEED_BLEND,
          b: was.b + ((raw.b - before.b) / passed - was.b) * SPEED_BLEND,
        });
        last.set({ a: raw.a, b: raw.b, at: now });
      }
      const at = holdCorner(raw, size);
      if (!still) {
        a.set(at.a);
        b.set(at.b);
      }
      const willOpen = peeledOf(at, flat, peeled) > OPEN_AT;
      if (willOpen === over.get()) return;
      over.set(willOpen);
      onJS(calls.cross)(willOpen);
    };
    const drag = () =>
      Gesture.Pan()
        .enabled(!disabled)
        .maxPointers(1)
        .minDistance(SLOP)
        .onBegin((e) => {
          'worklet';
          // Gesture Handler takes Enter and Space for a finger on the web; the button in the corner answers those.
          if (e.pointerType === PointerType.KEY) return;
          held.set(true);
          moved.set(false);
          down.set({ x: e.absoluteX, y: e.absoluteY });
          landing.set(false);
          const isOpen = goal.get() === 1;
          from.set(still ? (isOpen ? peeled : flat) : { a: holdAt(a), b: holdAt(b) });
          over.set(isOpen);
        })
        .onStart((e) => {
          'worklet';
          moved.set(true);
          // Less the slop, so nothing jumps by it, and no more than that: a quick finger is well past it by now.
          const { a: fromA, b: fromB } = from.get();
          const x = beyond(e.absoluteX - down.get().x, SLOP);
          const y = beyond(e.absoluteY - down.get().y, SLOP);
          from.set({ a: fromA - toward.x * (e.translationX - x), b: fromB - toward.y * (e.translationY - y) });
          last.set({ a: fromA + toward.x * x, b: fromB + toward.y * y, at: Date.now() });
          speed.set({ a: 0, b: 0 });
          onJS(calls.lift)();
          follow(e.translationX, e.translationY);
        })
        .onUpdate((e) => {
          'worklet';
          follow(e.translationX, e.translationY);
        })
        .onFinalize((e: GestureStateChangeEvent<{ pointerType: PointerType }>) => {
          'worklet';
          if (e.pointerType === PointerType.KEY || !held.get()) return;
          held.set(false);
          const wasOpen = goal.get() === 1;
          if (!moved.get()) {
            // A tap that caught it on its way: the button decides, and until then it goes on.
            if (!still) goTo(wasOpen);
            return;
          }
          onJS(calls.release)();
          const { a: atA, b: atB, at: movedAt } = last.get();
          const rested = Date.now() - movedAt > REST_MS;
          const { a: speedA, b: speedB } = rested ? { a: 0, b: 0 } : speed.get();
          const next = opensFrom(peeledOf(holdCorner({ a: atA, b: atB }, size), flat, peeled), speedA, speedB, level);
          goTo(next, speedA, speedB);
          if (next !== wasOpen) onJS(calls.change)(next);
        });
    return [drag(), drag()] as const;
  }, [
    a,
    b,
    calls,
    corner,
    disabled,
    down,
    flat,
    from,
    goTo,
    goal,
    height,
    held,
    landing,
    last,
    lean,
    moved,
    over,
    peeled,
    rtl,
    speed,
    still,
    width,
  ]);

  const fold = useDerivedValue(
    () => foldOf(width > 0 ? { a: a.get(), b: b.get() } : { a: 0, b: 0 }, { width, height, corner, rtl }),
    webDeps([a, b, width, height, corner, rtl])
  );
  const x = useDerivedValue(() => fold.get().x, webDeps([fold]));
  const y = useDerivedValue(() => fold.get().y, webDeps([fold]));
  const foldAngle = useDerivedValue(() => fold.get().angle, webDeps([fold]));
  const foldX = useDerivedValue(() => fold.get().foldX, webDeps([fold]));
  const foldY = useDerivedValue(() => fold.get().foldY, webDeps([fold]));
  const progress = useDerivedValue(
    () => {
      const at = { a: a.get(), b: b.get() };
      const seen = shown.get();
      return still ? seen : peeledOf(at, flat, peeled);
    },
    webDeps([a, b, shown, still, flat, peeled])
  );

  const clipStyle = useAnimatedStyle(
    () => {
      const { angle, push } = fold.get();
      return { transform: [{ rotate: `${angle}rad` }, { translateY: -push }] };
    },
    webDeps([fold])
  ) as unknown as ViewStyle;
  // Turned back and pushed back: it stands where it stood, and only its edge has moved.
  const frontStyle = useAnimatedStyle(
    () => {
      const { angle, push } = fold.get();
      return { transform: [{ translateY: push }, { rotate: `${-angle}rad` }] };
    },
    webDeps([fold])
  ) as unknown as ViewStyle;
  // The front in a mirror that stands on the fold.
  const box = height + 2 * marginOf({ width, height });
  const flapStyle = useAnimatedStyle(
    () => {
      const { angle, push } = fold.get();
      return { transform: [{ translateY: box - push }, { rotate: `${angle}rad` }, { scaleY: -1 }] };
    },
    webDeps([fold, box])
  ) as unknown as ViewStyle;
  const underStyle = useAnimatedStyle(
    () => {
      const seen = shown.get();
      return { opacity: still ? seen : 1 };
    },
    webDeps([shown, still])
  ) as unknown as ViewStyle;
  // With reduce motion the corner stays, but what is under covers it when it's open: the square then stands beside that.
  const beside = still && open ? inwardOf({ corner, rtl }).y * reveal : 0;
  const grabStyle = useAnimatedStyle(
    () => {
      const at = fold.get();
      return {
        transform: [
          // It's laid out at the start, which is the right one from right to left.
          { translateX: clampTo(at.x, width, grab) - (rtl ? width - grab : 0) },
          { translateY: clampTo(at.y + beside, height, grab) },
        ],
      };
    },
    webDeps([fold, width, height, grab, rtl, beside])
  ) as unknown as ViewStyle;

  const toggle = useCallback(() => {
    if (!latest.current.disabled) calls.change(!latest.current.open);
  }, [calls]);
  const lift = useCallback(
    (points?: number, spring: SpringShape = snap) =>
      onUI(() => {
        'worklet';
        if (still || held.get() || landing.get()) return;
        const up = points ?? rest;
        const to = goal.get() === 1 ? backFrom(peeled, flat, points ?? 0) : { a: lean === 0 ? 0 : up, b: up };
        settle(a, to.a, spring);
        settle(b, to.b, spring);
      })(),
    [a, b, flat, goal, held, landing, lean, peeled, rest, still]
  );
  const sheet = useMemo(
    () => ({
      width,
      height,
      corner,
      reveal,
      grab,
      open,
      disabled,
      still,
    }),
    [width, height, corner, reveal, grab, open, disabled, still]
  );

  return {
    x,
    y,
    progress,
    foldAngle,
    foldX,
    foldY,
    gesture,
    flapGesture,
    clipStyle,
    frontStyle,
    flapStyle,
    underStyle,
    grabStyle,
    toggle,
    lift,
    root,
    sheet,
  };
};
