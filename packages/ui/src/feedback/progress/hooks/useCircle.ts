import type { InkRingState, InkTrackState } from '@/core/animation/animation.types';
import { useInkRing } from '@/core/animation/hooks/useInkRing';
import { type ProgressOptions, useProgress } from './useProgress';
import { useProgressEnd } from './useProgressEnd';

/** The same states, round an orbit. */
const RING: Record<InkTrackState, InkRingState> = { known: 'value', unknown: 'orbit', held: 'held' };

/** Everything the ring moves by, and what its mark shows. */
export const useCircle = ({
  size,
  thickness,
  written,
  ...options
}: ProgressOptions & { size: number; thickness: number; written: boolean }) => {
  const { state, at, done, failed, ends, spring, breath } = useProgress(options);
  const ring = useInkRing(RING[state], {
    at,
    size,
    stroke: thickness,
    springs: { ...options.theme.motion.springs, value: spring },
    settled: true,
  });
  const { ended, mark } = useProgressEnd({ done, failed, written, length: ring.ink.len, onLand: ring.knock });
  return {
    ring,
    breath,
    ends,
    ended,
    mark,
  };
};
