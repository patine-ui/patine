import { useEffect, useRef } from 'react';

import { BUTTON_STATUS, STATUS_HOLD_MS } from '@/actions/button/button.constants';
import type { ButtonStatusProps } from '@/actions/button/button.types';
import { isFinished } from '@/actions/button/button.utils';
import { announce } from '@/core/a11y/a11y.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useLabels } from '@/core/theme/ThemeProvider';

interface StatusLanding {
  /** When the mark lands, in ms after the status changed */
  after: number;
  onLand?: () => void;
}

/**
 * Announces how the work ended, and after a moment calls `onSeen`, so the button goes back to its label. The sound and the haptic wait
 * for the `landing`, if there is one: a change of mind before it takes them back.
 */
export const useStatusEnd = ({
  status,
  seen,
  onSeen,
  words: ownWords,
  landing,
}: Pick<ButtonStatusProps, 'status' | 'seen' | 'onSeen' | 'words'> & { landing?: StatusLanding }) => {
  const { giveFeedback } = useFeedback();
  const words = { ...useLabels().buttonStatus, ...ownWords };
  const latest = useRef(words);
  latest.current = words;

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the status changes; `seen` is how it stood then.
  useEffect(() => {
    if (seen === status) return;
    if (!isFinished(status)) {
      onSeen(status);
      return;
    }
    const land = () => {
      giveFeedback(status);
      landing?.onLand?.();
    };
    const wait = isReducedMotion() ? 0 : (landing?.after ?? 0);
    const lands = wait > 0 ? setTimeout(land, wait) : undefined;
    if (lands === undefined) land();
    announce(latest.current[status], { assertive: status === BUTTON_STATUS.error });
    const timer = setTimeout(() => onSeen(status), STATUS_HOLD_MS);
    return () => {
      clearTimeout(lands);
      clearTimeout(timer);
    };
  }, [status]);
};
