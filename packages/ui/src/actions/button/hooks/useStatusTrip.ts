import { useState } from 'react';

import { BUTTON_STATUS, WORD_OUT_MS } from '@/actions/button/button.constants';
import type { ButtonStatus, ButtonStatusProps } from '@/actions/button/button.types';
import { isFinished } from '@/actions/button/button.utils';
import { DURATION } from '@/core/animation/animation.constants';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { SPIN_GONE_MS } from '@/core/components/spin.utils';

/**
 * How a button goes from what it showed to what it shows, in ms: a word has left before the next one comes, and a mark is drawn only
 * once the spinner it takes the place of has closed on a success, or drained on an error.
 */
export const useStatusTrip = (shown: ButtonStatus, labels: ButtonStatusProps['labels']) => {
  const [trip, setTrip] = useState({ from: shown, to: shown });
  const now = trip.to === shown ? trip : { from: trip.to, to: shown };
  if (now !== trip) setTrip(now);
  const { from } = now;
  const reduced = useReducedMotion();
  const ending = shown === BUTTON_STATUS.success ? 'closed' : 'drained';
  const ran = from === BUTTON_STATUS.pending && isFinished(shown) && !reduced;
  const lands = ran ? SPIN_GONE_MS[ending] : 0;
  const labelled = (status: ButtonStatus) => status !== BUTTON_STATUS.idle && !!labels?.[status];
  // The mark is drawn over what is left of its ring, unless a label puts it somewhere else.
  const inPlace = ran && labelled(from) === labelled(shown);
  return {
    ending,
    lands,
    wordOut: Math.max(0, lands - WORD_OUT_MS),
    markOut: lands,
    markOutFor: inPlace ? DURATION.fast : WORD_OUT_MS,
    comes: inPlace || reduced ? lands : lands + WORD_OUT_MS,
  } as const;
};
