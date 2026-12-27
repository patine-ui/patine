import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { InkTrackOptions, InkTrackState } from '@/core/animation/animation.types';
import { onUI, webDeps } from '@/core/animation/feel.utils';
import { followInk, holdInk, type Ink, inkDeps, inkHead, inkLength, measureInk, placeInk } from '@/core/animation/ink.utils';
import { useInk } from './useInk';
import { useReducedMotion } from './useReducedMotion';

/** How much further than its track one lap takes it, so it leaves past the end. */
const REACH = 1.12;

const moveTo = (ink: Ink, state: InkTrackState, at: number, { spring, heavy, still }: InkTrackOptions & { still: boolean }) => {
  'worklet';
  if (state === 'held') holdInk(ink);
  else if (still) placeInk(ink, state === 'unknown' ? 1 : at);
  else if (state === 'unknown') followInk(ink, heavy, false);
  else measureInk(ink, at, spring);
};

/**
 * A stretch of ink along a track, with a round end at each side and nothing laid out as it moves: a window that slides, and in it a
 * fill that slides back. `known` measures `at`, 0 to 1, `unknown` runs from before the start to past the end on the shared clock, and
 * `held` stays where it is. One stroke, so the unknown amount becomes the known one in a move.
 */
export const useInkTrack = (state: InkTrackState, at: number, options: InkTrackOptions) => {
  const still = useReducedMotion();
  const ink = useInk({ at, reach: REACH, following: state === 'unknown' });
  const latest = useRef(options);
  latest.current = options;
  const next = state === 'known' ? `${state}${at}` : `${state}${still}`;
  const last = useRef(state === 'unknown' ? '' : next);
  useEffect(() => {
    if (last.current === next) return;
    last.current = next;
    onUI(moveTo)(ink, state, at, { ...latest.current, still });
  }, [next, ink, state, at, still]);
  const { rtl } = options;
  const start = useAnimatedStyle(
    () => ({ transform: [{ translateX: slide(inkHead(ink) - inkLength(ink), rtl) }] }),
    webDeps([...inkDeps(ink), rtl])
  ) as unknown as ViewStyle;
  const fill = useAnimatedStyle(
    () => ({ transform: [{ translateX: slide(inkLength(ink) - 1, rtl) }] }),
    webDeps([...inkDeps(ink), rtl])
  ) as unknown as ViewStyle;
  return {
    /** How much of the track it fills */
    length: ink.len,
    window: start,
    fill,
  };
};

/** A share of the track as a move toward its end. */
export const slide = (share: number, rtl: boolean) => {
  'worklet';
  return `${share * (rtl ? -100 : 100)}%` as const;
};
