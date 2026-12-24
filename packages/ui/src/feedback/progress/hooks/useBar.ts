import { useInkTrack } from '@/core/animation/hooks/useInkTrack';
import { useShakeOffset } from '@/core/animation/hooks/useShake';
import { useTick } from '@/core/animation/hooks/useTick';
import { useDirection } from '@/core/theme/ThemeProvider';
import { PROGRESS_LOOK } from '@/feedback/progress/progress.constants';
import { type ProgressOptions, useProgress } from './useProgress';
import { useProgressEnd } from './useProgressEnd';

const THUMP = { swell: PROGRESS_LOOK.thump, axis: 'y' } as const;

/** Everything the bar moves by, and what its mark shows. */
export const useBar = ({ written, ...options }: ProgressOptions & { written: boolean }) => {
  const { snap, heavy } = options.theme.motion.springs;
  const { state, at, done, failed, ends, spring, breath } = useProgress(options);
  const { window, fill, length } = useInkTrack(state, at, { spring, heavy, rtl: useDirection() === 'rtl' });
  const { style: knocks, tick } = useTick(snap, { ...THUMP, shake: useShakeOffset(failed, snap) });
  const { ended, mark } = useProgressEnd({ done, failed, written, length, onLand: tick });
  return {
    window,
    fill,
    breath,
    knocks,
    failed,
    ends,
    ended,
    mark,
  };
};
