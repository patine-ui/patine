import { startTransition, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { Gesture, PointerType } from 'react-native-gesture-handler';
import {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import type { Fan, FanGoal, FanLayout, FanOptions } from '@/core/animation/fan.types';
import { FAN, fanAngle, fanHit, fanLands, fanShare, fanStep, fanUnder, isPull } from '@/core/animation/fan.utils';
import { holdAt, onJS, settle, webDeps } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { REST_MS } from '@/core/core.constants';
import { beyond } from '@/core/utils/track.utils';
import { useCalls } from './useCalls';
import { useReducedMotion } from './useReducedMotion';
import { useSpringTo } from './useSpringTo';

const { snap, bounce } = SIGNATURE_SPRINGS;
/** How much of each move's speed counts, so one jumpy event doesn't throw what's held. */
const SPEED_BLEND = 0.5;
/** How much a pulled item fades as the hold strains, where nothing moves. */
const STRAIN_FADE = 0.5;

const springOf = (to: number) => {
  'worklet';
  return to === 1 ? bounce : snap;
};

/** Sends the fan and each of its items on their way. */
const aim = (open: SharedValue<number>, goal: SharedValue<FanGoal>, next: FanGoal, still: boolean) => {
  'worklet';
  goal.set(next);
  settle(open, next.to, springOf(next.to), { velocity: next.velocity, still });
};

/** Fades the one that is free, and tells the app once it can't be seen. */
const leave = (gone: SharedValue<number>, onGone: (index: number) => void, index: number) => {
  'worklet';
  gone.set(
    withTiming(1, { duration: FAN.goneMs, easing: Easing.linear }, (finished) => {
      'worklet';
      if (finished) onJS(onGone)(index);
    })
  );
};

/**
 * Any cards pinned at one point: fan them with a sideways drag, or pull one free along its own length against a hold. It all runs on
 * the UI thread, and a finger can take any of it mid-way.
 */
export const useFan = (options: FanOptions): Fan => {
  const { count, open: fanned, pivot, rtl, rests, hangs } = options;
  const still = useReducedMotion();
  const open = useSharedValue(fanned ? 1 : 0);
  const goal = useSharedValue<FanGoal>({ to: fanned ? 1 : 0, stagger: 0 });
  const held = useSharedValue(false);
  const pulled = useSharedValue(-1);
  const pullX = useSharedValue(0);
  const pullY = useSharedValue(0);
  const slackX = useSharedValue(0);
  const slackY = useSharedValue(0);
  const slack = useSharedValue(0);
  const strain = useSharedValue(0);
  const gone = useSharedValue(0);
  const click = useRef<{ hold: () => void; release: () => void } | null>(null);

  const { x: pivotX, y: pivotY } = pivot;
  const { start = FAN.start, spread = FAN.spread, edge = 0, pullable = count, pullAt = FAN.pullAt, resist = FAN.resist } = options;
  const step = fanStep(count, spread, options.step ?? FAN.step);
  // The same object until something in it changes, so a memoised item isn't drawn again.
  const layout = useMemo<FanLayout>(
    () => ({
      count,
      open: fanned,
      start,
      step,
      edge,
      rests,
      hangs,
      pullable,
      pullAt,
      resist,
      pivot: { x: pivotX, y: pivotY },
      sign: rtl ? -1 : 1,
      still,
    }),
    [count, fanned, start, step, edge, rests, hangs, pullable, pullAt, resist, pivotX, pivotY, rtl, still]
  );
  const plan = useSharedValue(layout);
  useLayoutEffect(() => plan.set(layout), [plan, layout]);

  const latest = useRef(options);
  latest.current = options;
  /** Where it was last sent, 0 or 1, so a drag that opened it isn't sent there twice */
  const sent = useRef(fanned);
  const left = useRef(false);
  const [round, again] = useReducer((n: number) => n + 1, 0);

  // `round` too: an app that keeps `open` as it was after a drag gets it back where the app says.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `round` is what asks for it
  useLayoutEffect(() => {
    if (left.current) {
      // The app has had its say: what was pulled is unmounted by now, or stands in its place again.
      left.current = false;
      pulled.set(-1);
      for (const value of [pullX, pullY, slack, strain, gone]) value.set(0);
    }
    if (sent.current === fanned) return;
    sent.current = fanned;
    aim(open, goal, { to: fanned ? 1 : 0, stagger: fanned ? FAN.stagger : 0 }, isReducedMotion());
  }, [fanned, round]);

  const calls = useCalls({
    hold: () => latest.current.onHold?.(true),
    release: () => {
      click.current?.release();
      latest.current.onHold?.(false);
    },
    drag: () => click.current?.hold(),
    land: (to: boolean) => {
      sent.current = to;
      // The items are on their way already, so what the app draws for it can wait for them.
      startTransition(() => {
        if (to !== latest.current.open) latest.current.onOpenChange?.(to);
        again();
      });
    },
    slip: (index: number) => latest.current.onSlip?.(index),
    back: (index: number) => latest.current.onReturn?.(index),
    pull: (index: number) => {
      startTransition(() => {
        left.current = true;
        latest.current.onPull?.(index);
        again();
      });
    },
    tap: (index: number) => latest.current.onTap?.(index),
  });

  const mode = useSharedValue<'none' | 'fan' | 'pull'>('none');
  const keyed = useSharedValue(false);
  const slipped = useSharedValue(false);
  const index = useSharedValue(0);
  /** Where the finger came down, where the drag began, and where it last was */
  const downX = useSharedValue(0);
  const downY = useSharedValue(0);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);
  const speedX = useSharedValue(0);
  const speedY = useSharedValue(0);
  const movedAt = useSharedValue(0);
  /** What the finger took hold of: how open, or how far along the finger was */
  const base = useSharedValue(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the shared values are the same for the hook's life
  const gesture = useMemo(() => {
    const follow = (x: number, y: number) => {
      'worklet';
      const now = plan.get();
      const time = Date.now();
      const passed = time - movedAt.get();
      if (passed > 0) {
        speedX.set(speedX.get() + ((x - lastX.get()) / passed - speedX.get()) * SPEED_BLEND);
        speedY.set(speedY.get() + ((y - lastY.get()) / passed - speedY.get()) * SPEED_BLEND);
        movedAt.set(time);
        lastX.set(x);
        lastY.set(y);
      }
      if (mode.get() === 'fan') {
        open.set(fanUnder(base.get() + (now.sign * x) / FAN.way));
        return;
      }
      const angle = fanAngle(index.get(), now);
      const outX = Math.sin(angle);
      const outY = -Math.cos(angle);
      // Where the finger is from the item's place, with what it had given already.
      const fingerX = x + base.get() * outX;
      const fingerY = y + base.get() * outY;
      if (slipped.get()) {
        pullX.set(fingerX);
        pullY.set(fingerY);
        return;
      }
      const along = Math.max(0, fingerX * outX + fingerY * outY);
      const given = Math.min(along, now.pullAt) * now.resist;
      if (along < now.pullAt) {
        strain.set(along / now.pullAt);
        pullX.set(given * outX);
        pullY.set(given * outY);
        return;
      }
      // It slips: what the hold kept back of the finger runs out on a spring, so it doesn't jump there.
      slipped.set(true);
      slackX.set(given * outX - fingerX);
      slackY.set(given * outY - fingerY);
      slack.set(1);
      settle(slack, 0, snap, { still: now.still });
      pullX.set(fingerX);
      pullY.set(fingerY);
      // Where nothing moves the fade stays as the sign that it is free.
      if (now.still) strain.set(1);
      else settle(strain, 0, bounce);
      onJS(calls.slip)(index.get());
    };
    const pan = Gesture.Pan()
      .maxPointers(1)
      .onBegin((e) => {
        'worklet';
        // Gesture Handler takes Enter and Space for a finger on the web; the button inside answers those.
        keyed.set(e.pointerType === PointerType.KEY);
        if (keyed.get()) return;
        const now = plan.get();
        mode.set('none');
        downX.set(e.absoluteX);
        downY.set(e.absoluteY);
        index.set(fanHit(e.x - now.pivot.x, e.y - now.pivot.y, now));
        onJS(calls.hold)();
      })
      .onStart((e) => {
        'worklet';
        if (keyed.get()) return;
        const now = plan.get();
        const item = index.get();
        const angle = fanAngle(item, now);
        // Not the translation: Gesture Handler counts that from here, and a quick finger is far from where it came down by now.
        const goneX = e.absoluteX - downX.get();
        const goneY = e.absoluteY - downY.get();
        const x = beyond(goneX, FAN.slop);
        const y = beyond(goneY, FAN.slop);
        fromX.set(e.translationX - x);
        fromY.set(e.translationY - y);
        lastX.set(x);
        lastY.set(y);
        speedX.set(0);
        speedY.set(0);
        movedAt.set(Date.now());
        const out = isPull(goneX, goneY, angle);
        if (now.open && open.get() > 0.5 && item < now.pullable && gone.get() === 0 && out) {
          mode.set('pull');
          slipped.set(false);
          const atX = holdAt(pullX);
          const atY = holdAt(pullY);
          const same = pulled.get() === item;
          base.set(same ? Math.max(0, atX * Math.sin(angle) - atY * Math.cos(angle)) / now.resist : 0);
          slack.set(0);
          pulled.set(item);
        } else {
          mode.set('fan');
          base.set(holdAt(open));
          held.set(true);
        }
        onJS(calls.drag)();
        follow(x, y);
      })
      .onUpdate((e) => {
        'worklet';
        if (keyed.get()) return;
        follow(e.translationX - fromX.get(), e.translationY - fromY.get());
      })
      .onFinalize((e, success) => {
        'worklet';
        if (keyed.get()) return;
        const now = plan.get();
        const item = index.get();
        const rested = Date.now() - movedAt.get() > REST_MS;
        const vx = rested ? 0 : speedX.get();
        const vy = rested ? 0 : speedY.get();
        onJS(calls.release)();
        if (mode.get() === 'none') {
          const far = Math.max(Math.abs(e.absoluteX - downX.get()), Math.abs(e.absoluteY - downY.get()));
          if (far <= FAN.slop) onJS(calls.tap)(item);
        } else if (mode.get() === 'fan') {
          const to = fanLands(open.get(), vx * now.sign);
          held.set(false);
          aim(open, goal, { to: to ? 1 : 0, velocity: (vx * now.sign) / FAN.way, stagger: 0 }, now.still);
          onJS(calls.land)(to);
        } else if (slipped.get() && success) {
          if (!now.still) {
            pullX.set(withDecay({ velocity: vx * 1000 }));
            pullY.set(withDecay({ velocity: vy * 1000 }));
          }
          leave(gone, calls.pull, item);
        } else {
          for (const value of [pullX, pullY, slack, strain]) settle(value, 0, snap, { still: now.still });
          onJS(calls.back)(item);
        }
        mode.set('none');
      });
    // Fanned, a drag any way does something. Shut, only one across does, and the rest is the page's.
    return fanned ? pan.minDistance(FAN.slop) : pan.activeOffsetX([-FAN.slop, FAN.slop]).failOffsetY([-FAN.slop * 2, FAN.slop * 2]);
  }, [fanned, calls]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the shared values are the same for the hook's life
  return useMemo(
    () => ({
      open,
      pulled,
      pullX,
      pullY,
      strain,
      gesture,
      peek: (degrees) => {
        if (latest.current.open || isReducedMotion()) return;
        aim(open, goal, { to: fanShare(degrees, layout), stagger: 0 }, false);
      },
      drop: (index) => {
        // Another is on its way out, and would never be told of.
        if (gone.get() > 0) return;
        const angle = fanAngle(index, layout);
        pulled.set(index);
        for (const value of [pullX, pullY, slack, strain]) value.set(0);
        settle(pullX, Math.sin(angle) * FAN.pullAt, snap, { still: layout.still });
        settle(pullY, -Math.cos(angle) * FAN.pullAt, snap, { still: layout.still });
        leave(gone, calls.pull, index);
      },
      layout,
      goal,
      held,
      base,
      slackX,
      slackY,
      slack,
      gone,
      click,
    }),
    [gesture, layout, calls]
  );
};

/** Where one item of a fan is: turned about the pivot, and off its place while it is pulled. For a view that fills the `FanView`. */
export const useFanItem = (fan: Fan, index: number): ViewStyle => {
  const { open, goal, held, base, pulled, pullX, pullY, slackX, slackY, slack, strain, gone } = fan;
  const { start, step, rests, hangs, sign, still, pivot, open: fanned } = fan.layout;
  const { x: pivotX, y: pivotY } = pivot;
  const rest = rests?.[index] ?? 0;
  const place = useSpringTo(start + index * step, snap);
  const hang = useSpringTo(hangs?.[index] ?? 0, snap);
  /** How open this one is: it goes by itself, a beat behind the one before it, and moves with the finger that fans them */
  const own = useSharedValue(fanned ? 1 : 0);

  useAnimatedReaction(
    () => goal.get(),
    (now, last) => {
      // The same goal again is only this item with another index: it has been sent there already.
      if (!last || now === last) return;
      settle(own, now.to, springOf(now.to), { velocity: now.velocity, delay: still ? 0 : index * now.stagger, still });
    },
    webDeps([goal, own, index, still])
  );
  useAnimatedReaction(
    () => (held.get() ? open.get() : null),
    (now, last) => {
      if (now === null) return;
      // By as much as the finger moved, not to where it is: one still on its way doesn't jump. A quick finger is far by the first time.
      own.set((last === null ? holdAt(own) - base.get() : own.get() - last) + now);
    },
    webDeps([held, open, own, base])
  );

  return useAnimatedStyle(
    () => {
      const at = own.get();
      const mine = pulled.get() === index;
      const row = still ? sign * index * (FAN.row.shut + (FAN.row.open - FAN.row.shut) * at) : 0;
      const turn = still ? 0 : sign * (rest + (place.get() - rest) * at + hang.get());
      const moved = mine && !still;
      return {
        opacity: mine ? (1 - gone.get()) * (still ? 1 - STRAIN_FADE * strain.get() : 1) : 1,
        transformOrigin: `${pivotX}px ${pivotY}px`,
        transform: [
          { translateX: row + (moved ? pullX.get() + slackX.get() * slack.get() : 0) },
          { translateY: moved ? pullY.get() + slackY.get() * slack.get() : 0 },
          { rotate: `${turn}deg` },
        ],
      };
    },
    webDeps([own, pulled, pullX, pullY, slackX, slackY, slack, strain, gone, place, hang, index, rest, sign, still, pivotX, pivotY])
  ) as unknown as ViewStyle;
};
