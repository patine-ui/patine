import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ScrollViewInstance, ViewStyle } from 'react-native';

import { type SharedValue, scrollTo, useAnimatedRef, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { CarriedRow, Carry, CarryList, CarryOptions, CarryPhase, RowLayout } from '@/core/animation/carry.types';
import { AUTO_SCROLL, autoScrollSpeed, CARRY, dropIndex, rowAt, settleOffset, stackRows, tiltOf } from '@/core/animation/carry.utils';
import { kick, onJS, onUI, settle, webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

/** The least change of a trailing end, in points, or of a stretch, worth a new spring. */
const STEP = { tilt: 0.1, stretch: 0.01 } as const;
/** How much of each move's speed counts, and how it dies while the hand rests: after `rest` ms, by `fade` a frame. */
const PACE = { blend: 0.4, rest: 50, fade: 0.8 } as const;

/** Every row back in its place, on the frame the list is drawn in its new order; then the landing is felt. */
const settleRows = (
  carry: Pick<Carry, 'phase' | 'carried' | 'from' | 'to' | 'offset' | 'tilt' | 'stretch' | 'back'> &
    Record<'slotOn' | 'landing', SharedValue<number>>,
  rows: readonly CarriedRow[],
  landed: number,
  { snap, bounce }: Pick<CarryOptions['springs'], 'snap' | 'bounce'>,
  still: boolean
) => {
  'worklet';
  const short = carry.offset.get() - carry.landing.get();
  carry.phase.set('idle');
  carry.carried.set(null);
  carry.from.set(-1);
  carry.to.set(-1);
  carry.offset.set(0);
  carry.tilt.set(0);
  carry.stretch.set(0);
  carry.back.set(false);
  settle(carry.slotOn, 0, snap, { still });
  const own = rows[landed];
  if (!own) return;
  settle(own.up, 0, snap, { still });
  if (still) return;
  own.y.set(short);
  settle(own.y, 0, snap);
  kick(own.thud, CARRY.squash, bounce);
  const above = rows[landed - 1];
  const below = rows[landed + 1];
  if (above) kick(above.y, -CARRY.knock, bounce);
  if (below) kick(below.y, CARRY.knock, bounce);
};

/**
 * A list whose rows are carried by hand, on the UI thread: where the row in the air would land, how the others make way, and the scroll
 * near an edge. React hears of a lift, a pass and a landing only. Rows join with `useCarriedRow`.
 */
export const useCarry = ({
  keys,
  locked,
  start,
  gap,
  springs,
  grabbed,
  onLift,
  onPass,
  onReturn,
  onLand,
  onHold,
}: CarryOptions): CarryList => {
  const still = useReducedMotion();
  const { snap, bounce, heavy } = springs;
  const scrollRef = useAnimatedRef<ScrollViewInstance>();
  const phase = useSharedValue<CarryPhase>('idle');
  const carried = useSharedValue<string | null>(null);
  const from = useSharedValue(-1);
  const to = useSharedValue(-1);
  const offset = useSharedValue(0);
  const tilt = useSharedValue(0);
  const stretch = useSharedValue(0);
  const back = useSharedValue(false);
  const layouts = useSharedValue<readonly RowLayout[]>([]);
  const over = useSharedValue(-1);
  const kept = useSharedValue(-1);
  // The hand: how far it has gone, how fast, where on the row it holds, and where the chasing springs are headed.
  const hand = useSharedValue({ distance: 0, speed: 0, at: 0, lever: 0, y: 0, tilt: 0, stretch: 0 });
  const scroll = useSharedValue(0);
  const scrollFrom = useSharedValue(0);
  const scrolling = useSharedValue(false);
  const room = useSharedValue({ content: 0, viewport: 0 });
  const slotY = useSharedValue(0);
  const slotHeight = useSharedValue(0);
  const slotOn = useSharedValue(0);
  /** Which lift the frames run for; a newer one, or -1 as the list leaves, stops them. */
  const turn = useSharedValue(0);
  /** Where the row in the air comes down, from its own place. */
  const landing = useSharedValue(0);

  const heights = useRef(new Map<string, number>()).current;
  const rows = useRef(new Map<string, CarriedRow>()).current;
  const latest = useRef({ keys, locked, start, gap, onLift, onPass, onReturn, onLand, onHold });
  latest.current = { keys, locked, start, gap, onLift, onPass, onReturn, onLand, onHold };
  const pointer = useRef<number | null>(null);
  const travelling = useRef<{ from: number; to: number } | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  // What this thread knows of the other's: asking a phone for it on every scroll would hold both.
  const seen = useRef({ carrying: false, scroll: 0, over: -1 }).current;
  const stale = useRef(false);

  const stacked = useCallback(() => {
    const now = latest.current;
    return stackRows(
      now.keys.map((key) => heights.get(key) ?? 0),
      now.start,
      now.gap
    );
  }, [heights]);

  /** The row under a mouse, which may be another one now without the mouse having moved. */
  const point = useCallback(() => {
    const y = pointer.current;
    const at = y === null || seen.carrying ? -1 : rowAt(stacked(), y + seen.scroll);
    const next = latest.current.locked[at] ? -1 : at;
    if (seen.over === next) return;
    seen.over = next;
    over.set(next);
  }, [over, seen, stacked]);

  // Calls to React, stable so that no gesture is built again.
  const [calls] = useState(() => ({
    lift: (index: number) => {
      seen.carrying = true;
      seen.over = -1;
      latest.current.onLift(index);
    },
    pass: (index: number) => latest.current.onPass(index),
    comeBack: () => latest.current.onReturn(),
    land: () => {
      const key = carried.get();
      if (key === null || !seen.carrying) return;
      seen.carrying = false;
      latest.current.onLand(from.get(), to.get(), back.get());
      setLanded(key);
    },
    hold: (on: boolean) => latest.current.onHold(on),
  }));

  const follow = useCallback(() => {
    'worklet';
    offset.set(hand.get().distance + scroll.get() - scrollFrom.get());
    const next = dropIndex(layouts.get(), from.get(), offset.get());
    if (next === to.get()) return;
    to.set(next);
    const row = layouts.get()[from.get()];
    if (row) settle(slotY, row.y + settleOffset(layouts.get(), from.get(), next), snap, { still });
    onJS(calls.pass)(next);
  }, [offset, hand, scroll, scrollFrom, layouts, from, to, slotY, snap, still, calls]);

  // While a row is in the air: the scroll near an edge, and the ends that trail its speed.
  const tick = useCallback(() => {
    'worklet';
    if (phase.get() === 'landing') {
      // Down as good as there: the last of a spring is too slow to wait for.
      if (Math.abs(offset.get() - landing.get()) < CARRY.touch) onJS(calls.land)();
      return;
    }
    if (phase.get() !== 'carry') return;
    const was = hand.get();
    const speed = Date.now() - was.at > PACE.rest ? was.speed * PACE.fade : was.speed;
    const next = { ...was, speed };
    if (!still) {
      const trail = tiltOf(speed, was.lever);
      const drawn = Math.min(1, Math.abs(speed) / CARRY.fast);
      if (Math.abs(trail - was.tilt) > STEP.tilt) {
        next.tilt = trail;
        settle(tilt, trail, snap);
      }
      if (Math.abs(drawn - was.stretch) > STEP.stretch) {
        next.stretch = drawn;
        settle(stretch, drawn, snap);
      }
    }
    hand.set(next);
    const row = layouts.get()[from.get()];
    if (!row) return;
    const { content, viewport } = room.get();
    const finger = row.y + was.y - scrollFrom.get() + was.distance;
    const most = Math.max(0, content - viewport);
    const aim = Math.min(most, Math.max(0, scroll.get() + autoScrollSpeed(finger, viewport, AUTO_SCROLL.edge, AUTO_SCROLL.speed)));
    scrolling.set(aim !== scroll.get());
    if (!scrolling.get()) return;
    scroll.set(aim);
    scrollTo(scrollRef, 0, aim, false);
    follow();
  }, [
    phase,
    offset,
    landing,
    calls,
    hand,
    still,
    tilt,
    stretch,
    snap,
    layouts,
    from,
    room,
    scrollFrom,
    scroll,
    scrolling,
    scrollRef,
    follow,
  ]);

  // The list's own frames, not `useFrameCallback`: a second copy of Reanimated on a page replaces the registry it runs from.
  const run = useCallback(() => {
    'worklet';
    const mine = turn.get() + 1;
    turn.set(mine);
    const step = () => {
      if (turn.get() !== mine || phase.get() === 'idle') return;
      tick();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [turn, phase, tick]);

  const lift = useCallback(
    (key: string, index: number, x: number, y: number) => {
      'worklet';
      const row = layouts.get()[index];
      if (!row || phase.get() === 'carry' || phase.get() === 'landing') return;
      phase.set('carry');
      carried.set(key);
      from.set(index);
      to.set(index);
      offset.set(0);
      back.set(false);
      over.set(-1);
      scrollFrom.set(scroll.get());
      hand.set({ distance: 0, speed: 0, at: Date.now(), lever: x * 2 - 1, y: y * row.height, tilt: 0, stretch: 0 });
      slotY.set(row.y);
      slotHeight.set(row.height);
      settle(slotOn, 1, snap, { still });
      onJS(calls.lift)(index);
      run();
    },
    [layouts, phase, carried, from, to, offset, back, over, scrollFrom, scroll, hand, slotY, slotHeight, slotOn, snap, still, calls, run]
  );

  const move = useCallback(
    (distance: number) => {
      'worklet';
      if (phase.get() !== 'carry') return;
      const now = Date.now();
      const was = hand.get();
      const pace = ((distance - was.distance) / Math.max(1, now - was.at)) * 1000;
      hand.set({ ...was, distance, at: now, speed: was.speed + (pace - was.speed) * PACE.blend });
      follow();
    },
    [phase, hand, follow]
  );

  const drop = useCallback(
    (speed: number, returned: boolean) => {
      'worklet';
      if (phase.get() !== 'carry') return;
      phase.set('landing');
      back.set(returned);
      const a = from.get();
      const b = returned ? a : to.get();
      to.set(b);
      const spring = returned ? heavy : snap;
      const end = settleOffset(layouts.get(), a, b);
      const row = layouts.get()[a];
      if (row) settle(slotY, row.y + end, spring, { still });
      settle(tilt, 0, snap, { still });
      settle(stretch, 0, snap, { still });
      landing.set(end);
      if (returned) onJS(calls.comeBack)();
      const velocity = returned ? 0 : Math.min(CARRY.throw, Math.max(-CARRY.throw, speed));
      settle(offset, end, spring, { velocity, clamp: true, still, onEnd: calls.land });
    },
    [phase, back, from, to, heavy, snap, layouts, slotY, tilt, stretch, offset, landing, still, calls]
  );

  /** Someone scrolled the list under the row in the air. Its own scroll is a frame ahead of what's reported. */
  const scrolled = useCallback(
    (y: number) => {
      'worklet';
      if (scrolling.get() || phase.get() !== 'carry') return;
      scroll.set(y);
      follow();
    },
    [scrolling, phase, scroll, follow]
  );

  const order = keys.join('\n');
  const lastOrder = useRef(order);
  // A layout effect, so the browser never paints a row in its new place first.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new order or a landing, and nothing else
  useLayoutEffect(() => {
    const changed = lastOrder.current !== order;
    lastOrder.current = order;
    const before = travelling.current;
    travelling.current = null;
    const now = stacked();
    layouts.set(now);
    const inOrder = keys.map((key) => rows.get(key)).filter((row): row is CarriedRow => row !== undefined);
    if (landed !== null) {
      setLanded(null);
      onUI(settleRows)(
        { phase, carried, from, to, offset, tilt, stretch, back, slotOn, landing },
        inOrder,
        keys.indexOf(landed),
        { snap, bounce },
        still
      );
    } else if (changed && before) {
      // Where they stood: the move undone.
      const was = keys.slice();
      was.splice(before.from, 0, ...was.splice(before.to, 1));
      const old = stackRows(
        was.map((key) => heights.get(key) ?? 0),
        start,
        gap
      );
      for (const [i, key] of keys.entries()) {
        const row = rows.get(key);
        const shift = (old[was.indexOf(key)]?.y ?? 0) - (now[i]?.y ?? 0);
        if (!row || !shift || still) continue;
        row.y.set(row.y.get() + shift);
        settle(row.y, 0, snap);
      }
    } else if (changed && phase.get() !== 'idle') {
      // The app changed the list under the hand.
      seen.carrying = false;
      onUI(settleRows)({ phase, carried, from, to, offset, tilt, stretch, back, slotOn, landing }, inOrder, -1, { snap, bounce }, true);
      for (const row of inOrder) row.up.set(0);
    }
    point();
  }, [order, landed]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the room between rows
  useLayoutEffect(() => layouts.set(stacked()), [start, gap]);
  useLayoutEffect(() => kept.set(grabbed === null ? -1 : latest.current.keys.indexOf(grabbed)));
  useEffect(() => () => turn.set(-1), [turn]);

  const slotStyle = useAnimatedStyle(
    () => ({
      opacity: Math.min(1, Math.max(0, slotOn.get())),
      height: slotHeight.get(),
      transform: [{ translateY: slotY.get() }],
    }),
    webDeps([slotOn, slotHeight, slotY])
  ) as unknown as ViewStyle;

  const carry = useMemo<Carry>(
    () => ({
      phase,
      carried,
      from,
      to,
      offset,
      tilt,
      stretch,
      back,
      layouts,
      over,
      kept,
      still,
      springs: { snap, bounce, heavy },
      onHold: calls.hold,
      register: (key, row) => {
        rows.set(key, row);
        return () => {
          if (rows.get(key) === row) rows.delete(key);
        };
      },
      measured: (key, height) => {
        if (heights.get(key) === height) return;
        heights.set(key, height);
        // The rows measure one by one, and the list stacks them once.
        if (stale.current) return;
        stale.current = true;
        Promise.resolve().then(() => {
          stale.current = false;
          layouts.set(stacked());
        });
      },
      lift,
      move,
      drop,
    }),
    [
      phase,
      carried,
      from,
      to,
      offset,
      tilt,
      stretch,
      back,
      layouts,
      over,
      kept,
      still,
      snap,
      bounce,
      heavy,
      calls,
      rows,
      heights,
      stacked,
      lift,
      move,
      drop,
    ]
  );

  return {
    carry,
    scrollRef,
    onScroll: (y) => {
      seen.scroll = y;
      if (seen.carrying) onUI(scrolled)(y);
      else {
        scroll.set(y);
        point();
      }
    },
    onRoom: (next) => room.set({ ...room.get(), ...next }),
    onPoint: (y) => {
      pointer.current = y;
      point();
    },
    cancel: () => {
      if (!seen.carrying) return false;
      onUI(drop)(0, true);
      return true;
    },
    travel: (a, b) => {
      travelling.current = { from: a, to: b };
    },
    slotStyle,
  };
};
