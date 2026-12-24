import { useState } from 'react';

import { BUTTON_STATUS } from '@/actions/button/button.constants';
import type { ButtonStatus } from '@/actions/button/button.types';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { SPIN_ENDS_MS } from '@/core/components/spin.utils';

/** How the spinner ends for what is shown now: closed on a success that it ran for, which the check waits for, and drained otherwise. */
export const useStatusTrip = (shown: ButtonStatus) => {
  const [trip, setTrip] = useState({ from: shown, to: shown });
  const now = trip.to === shown ? trip : { from: trip.to, to: shown };
  if (now !== trip) setTrip(now);
  const reduced = useReducedMotion();
  const closes = now.from === BUTTON_STATUS.pending && shown === BUTTON_STATUS.success;
  return {
    ending: closes ? 'closed' : 'drained',
    after: closes && !reduced ? SPIN_ENDS_MS.closed : 0,
  } as const;
};
