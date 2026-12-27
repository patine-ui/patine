import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { CLOSE_CURVE, INK_CAPS_FROM, LEAVE_CURVE, STANDARD_CURVE } from '@/core/animation/animation.constants';
import type { InkRing, InkRingOptions, InkRingState } from '@/core/animation/animation.types';
import { onUI, springTo, webDeps } from '@/core/animation/feel.utils';
import { easeAfter, followInk, holdInk, type Ink, inkDeps, inkHead, inkLength, measureInk, placeInk } from '@/core/animation/ink.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { useInk } from './useInk';

/** Where each half circle starts, in degrees, out of sight behind its own half of the ring. */
const RIGHT_FROM = -135;
const LEFT_FROM = 45;
/** It comes and goes at half its size, and a knock swells it this much. */
const SMALL = 0.5;
const KNOCK = 0.06;
/** How strong what is left of a stopped one is. */
const HELD_OPACITY = 0.16;
/** How each change goes, in ms. */
const MS = {
  appear: 90,
  retract: 120,
  leave: 120,
  out: 160,
  close: 420,
  drain: 110,
  /** The drop starts just before the trail is gone. */
  dropAhead: 20,
  drop: 140,
  /** The core has landed on the ink: it goes under it. */
  under: 200,
  underFade: 60,
} as const;

/** The half circle that starts at `from`, turned to show `share` of the ring, up to its half. An empty one isn't drawn: its edge would show as a hair. */
export const halfTurn = (from: number, share: number) => {
  'worklet';
  return {
    opacity: share > 0 ? 1 : 0,
    transform: [{ rotate: `${from + Math.min(0.5, Math.max(0, share)) * 360}deg` }],
  };
};

/** How much of the ring is drawn, `dot` at least while it runs. A style calls it with the ink: one that only holds a function never hears of a change. */
const shareOf = (ink: Ink, dot: number) => {
  'worklet';
  const long = inkLength(ink);
  return Math.min(1, ink.follow.get() ? Math.max(dot, long) : long);
};

interface Presence {
  opacity: Ink['head'];
  scale: Ink['head'];
  drop: Ink['head'];
}

interface Move extends Omit<InkRingOptions, 'stroke' | 'size' | 'settled'> {
  still: boolean;
  caps: boolean;
}

/** Whether there's nothing of it to go on from. */
const isGone = ({ opacity, drop }: Presence) => {
  'worklet';
  return opacity.get() < 0.05 || drop.get() > 0;
};

const appear = ({ opacity, scale }: Presence, snap: Move['springs']['snap'], dissolves = false) => {
  'worklet';
  if (opacity.get() < 0.05) scale.set(dissolves ? 1 : SMALL);
  opacity.set(easeAfter(0, 1, MS.appear, STANDARD_CURVE));
  scale.set(withSpring(1, snap));
};

/** Jumps to the state's last frame: reduce motion is on. A ring that would run is a whole one, still. */
const jump = (ink: Ink, { opacity, scale, drop }: Presence, state: InkRingState, at: number) => {
  'worklet';
  if (state === 'closed' || state === 'value' || state === 'orbit') placeInk(ink, state === 'value' ? at : 1);
  if (state === 'held') holdInk(ink);
  drop.set(0);
  scale.set(1);
  const seen = state === 'closed' || state === 'orbit' || (state === 'value' && at > 0);
  opacity.set(state === 'held' ? HELD_OPACITY : seen ? 1 : 0);
};

/** Takes the ink to a state from wherever it is. Setting a value ends what it was doing, so there's no timeline to undo. */
const moveTo = (ink: Ink, look: Presence, state: InkRingState, move: Move) => {
  'worklet';
  const { opacity, scale, drop } = look;
  const { at = 0, delay = 0, duration, springs, caps, dissolves } = move;
  if (move.still) {
    jump(ink, look, state, at);
    return;
  }
  if (state === 'orbit') {
    const fresh = isGone(look);
    if (fresh && drop.get() > 0) opacity.set(0);
    drop.set(0);
    followInk(ink, springs.heavy, fresh);
    appear(look, springs.snap, dissolves);
  } else if (state === 'off') {
    const running = ink.follow.get() === 1;
    if (running) ink.wind.set(withSpring(0, springs.snap));
    opacity.set(easeAfter(running ? MS.retract : 0, 0, running ? MS.leave : MS.out, LEAVE_CURVE));
    if (running && !dissolves) scale.set(easeAfter(MS.retract, SMALL, MS.leave, LEAVE_CURVE));
  } else if (state === 'closed') {
    holdInk(ink);
    if (isGone(look)) {
      // Nothing to go on from: it draws itself from the top.
      ink.head.set(0);
      ink.len.set(0);
      opacity.set(0);
      drop.set(0);
      scale.set(1);
    } else scale.set(withSpring(1, springs.snap));
    const back = ink.head.get() - ink.len.get();
    opacity.set(easeAfter(delay, 1, 0.8 * MS.appear, STANDARD_CURVE));
    ink.head.set(easeAfter(delay, back + 1, duration ?? MS.close, CLOSE_CURVE));
    ink.len.set(easeAfter(delay, 1, duration ?? MS.close, CLOSE_CURVE));
  } else if (state === 'drained') {
    const drain = duration ?? MS.drain;
    holdInk(ink);
    ink.len.set(easeAfter(0, 0, drain, LEAVE_CURVE));
    if (caps) drop.set(easeAfter(drain - MS.dropAhead, 1, MS.drop, LEAVE_CURVE));
    opacity.set(
      caps ? easeAfter(delay + MS.under, 0, MS.underFade, LEAVE_CURVE) : easeAfter(drain - MS.dropAhead, 0, MS.drop, LEAVE_CURVE)
    );
  } else if (state === 'held') {
    holdInk(ink);
    opacity.set(easeAfter(0, HELD_OPACITY, MS.out, STANDARD_CURVE));
  } else {
    drop.set(0);
    measureInk(ink, at, springs.value ?? springs.heavy);
    opacity.set(easeAfter(at > 0 ? 0 : MS.out, at > 0 ? 1 : 0, MS.appear, STANDARD_CURVE));
    scale.set(withSpring(1, springs.snap));
  }
};

/**
 * The one ring of ink behind a spinner, a completion and a ring of progress, all on the UI thread. It turns from wherever it is to
 * each new state: `orbit` runs with weight on the shared clock, `closed` runs its head round to its tail, `drained` runs its tail
 * into its head and lets it fall to the middle, `value` measures `at` of a turn, `held` stops dead and dims, and `off` draws its trail
 * in and leaves.
 */
export const useInkRing = (state: InkRingState, options: InkRingOptions): InkRing => {
  const { at = 0, size, stroke, settled = false } = options;
  const caps = stroke >= INK_CAPS_FROM;
  const there = state === 'value' || (settled && state === 'closed');
  const ink = useInk({ at: state === 'closed' && settled ? 1 : at, reach: 1, following: state === 'orbit' });
  const opacity = useSharedValue(there && (state === 'closed' || at > 0) ? 1 : 0);
  const scale = useSharedValue(1);
  const drop = useSharedValue(0);
  const knocked = useSharedValue(0);
  const presence = useMemo(
    () => ({
      opacity,
      scale,
      drop,
    }),
    [opacity, scale, drop]
  );

  const latest = useRef(options);
  latest.current = options;
  const last = useRef(there ? `${state}${at}` : '');
  useEffect(() => {
    const next = `${state}${at}`;
    if (last.current === next) return;
    const first = last.current === '';
    last.current = next;
    if (first && state === 'off') return;
    const { delay, duration, springs, dissolves } = latest.current;
    onUI(moveTo)(ink, presence, state, { at, delay, duration, springs, dissolves, caps, still: isReducedMotion() });
  }, [state, at, caps, ink, presence]);

  // Without round ends a trail that hasn't paid out is a square dot, not nothing.
  const dot = caps ? 0 : stroke / (Math.PI * (size - stroke));
  const rotor = useAnimatedStyle(
    () => ({
      opacity: opacity.get(),
      transform: [{ rotate: `${(inkHead(ink) - shareOf(ink, dot)) * 360}deg` }, { scale: scale.get() * (1 + KNOCK * knocked.get()) }],
    }),
    webDeps([...inkDeps(ink), opacity, scale, knocked, dot])
  ) as unknown as ViewStyle;
  const right = useAnimatedStyle(() => halfTurn(RIGHT_FROM, shareOf(ink, dot)), webDeps([...inkDeps(ink), dot])) as unknown as ViewStyle;
  const left = useAnimatedStyle(
    () => halfTurn(LEFT_FROM, shareOf(ink, dot) - 0.5),
    webDeps([...inkDeps(ink), dot])
  ) as unknown as ViewStyle;

  const knock = useCallback(() => {
    if (isReducedMotion()) return;
    knocked.set(1);
    springTo(knocked, 0, latest.current.springs.snap);
  }, [knocked]);

  return useMemo(
    () => ({
      ink,
      drop,
      rotor,
      right,
      left,
      knock,
    }),
    [ink, drop, rotor, right, left, knock]
  );
};
