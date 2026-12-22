import { useEffect, useRef, useState } from 'react';

import { BUTTON_STATUS, STATUS_HOLD_MS } from '@/actions/button/button.constants';
import type { ButtonProps, ButtonStatus } from '@/actions/button/button.types';
import { isFinished } from '@/actions/button/button.utils';
import { announce } from '@/core/a11y/a11y.utils';
import { useLabels } from '@/core/theme/ThemeProvider';

/**
 * The status a button draws. A finished one is announced, held for a moment and then drawn as idle, while the `status` prop may
 * stay 'success'. One the button mounts with is old news: it's neither drawn nor announced.
 */
export const useButtonStatus = (status: ButtonStatus | undefined, labels: ButtonProps['statusLabels']): ButtonStatus => {
  const words = { ...useLabels().buttonStatus, ...labels };
  const [seen, setSeen] = useState(status);
  const said = useRef(status);
  const latest = useRef(words);
  latest.current = words;

  useEffect(() => {
    if (said.current !== status && isFinished(status)) {
      announce(latest.current[status], { assertive: status === BUTTON_STATUS.error });
    }
    said.current = status;
  }, [status]);

  useEffect(() => {
    if (seen === status) return;
    if (!isFinished(status)) {
      setSeen(status);
      return;
    }
    const timer = setTimeout(() => setSeen(status), STATUS_HOLD_MS);
    return () => clearTimeout(timer);
  }, [seen, status]);

  return !status || (isFinished(status) && seen === status) ? BUTTON_STATUS.idle : status;
};
