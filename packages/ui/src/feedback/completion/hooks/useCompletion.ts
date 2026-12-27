import { useRef, useState } from 'react';

import { isFinished } from '@/actions/button/button.utils';
import { useStatusEnd } from '@/actions/button/hooks/useStatusEnd';
import { useLabels } from '@/core/theme/ThemeProvider';
import type { CompletionProps, CompletionStatus } from '@/feedback/completion/completion.types';

interface Options extends Pick<CompletionProps, 'status' | 'statusLabels' | 'onDone'> {
  /** When the sound and the haptic are given, in ms */
  after: number;
  onLand: () => void;
}

/** Announces how the work ended and calls `onDone` after a moment, on Button's timing; gives the mark its spoken name. */
export const useCompletion = ({ status, statusLabels, onDone, after, onLand }: Options) => {
  // One it mounts with is old news, as on a Button: drawn still, neither announced nor reported.
  const [seen, setSeen] = useState<CompletionStatus | undefined>(status);
  // The timer keeps the callback it started with.
  const latest = useRef(onDone);
  latest.current = onDone;
  const words = useLabels();
  const labels = { pending: words.loading, ...words.buttonStatus, ...statusLabels };
  useStatusEnd({
    status,
    seen,
    onSeen: (ended) => {
      setSeen(ended);
      if (isFinished(ended)) latest.current?.(ended);
    },
    words: statusLabels,
    landing: { after, onLand },
  });
  return status === 'idle' ? undefined : labels[status];
};
