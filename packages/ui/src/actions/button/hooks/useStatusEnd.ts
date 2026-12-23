import { useEffect, useRef } from 'react';

import { BUTTON_STATUS, STATUS_HOLD_MS } from '@/actions/button/button.constants';
import type { ButtonStatusProps } from '@/actions/button/button.types';
import { isFinished } from '@/actions/button/button.utils';
import { announce } from '@/core/a11y/a11y.utils';
import { giveFeedback } from '@/core/feedback/feedback';
import { useLabels } from '@/core/theme/ThemeProvider';

/** Announces how the work ended, and after a moment calls `onSeen`, so the button goes back to its label. */
export const useStatusEnd = ({
  status,
  seen,
  onSeen,
  words: ownWords,
}: Pick<ButtonStatusProps, 'status' | 'seen' | 'onSeen' | 'words'>) => {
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
    giveFeedback(status);
    announce(latest.current[status], { assertive: status === BUTTON_STATUS.error });
    const timer = setTimeout(() => onSeen(status), STATUS_HOLD_MS);
    return () => clearTimeout(timer);
  }, [status]);
};
