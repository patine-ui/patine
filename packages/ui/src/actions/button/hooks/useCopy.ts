import { useEffect, useRef, useState } from 'react';

import type { CopyButtonProps } from '@/actions/button/link.types';
import { copyToWebClipboard } from '@/actions/button/link.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';

/** Copies, and says so for `timeout` ms from the last press. A copy that was refused, or had no clipboard to go to, says nothing. */
export const useCopy = ({ value, onCopy, timeout }: Pick<CopyButtonProps, 'value' | 'onCopy'> & { timeout: number }) => {
  const { giveFeedback } = useFeedback();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      if (onCopy) await onCopy(value);
      else if (!(await copyToWebClipboard(value))) return;
    } catch {
      return;
    }
    setCopied(true);
    giveFeedback('select');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), timeout);
  };
  return {
    copied,
    copy,
  };
};
