import { useMemo, useState } from 'react';

import type { CompletionStatus } from '@/feedback/completion/completion.types';
import { getCompletionPlan } from '@/feedback/completion/completion.utils';

interface Trip {
  /** Nothing before the first: it mounted there */
  from?: CompletionStatus;
  to: CompletionStatus;
}

/** How the parts go to `status` from the one before it. */
export const useCompletionPlan = (status: CompletionStatus, ringless: boolean) => {
  const [trip, setTrip] = useState<Trip>({ to: status });
  const now = trip.to === status ? trip : { from: trip.to, to: status };
  if (now !== trip) setTrip(now);
  const { from, to } = now;
  return useMemo(
    () => ({
      plan: getCompletionPlan(from, to, ringless),
      /** It mounted as it is: drawn still */
      settled: from === undefined,
      /** It has been something other than idle, so its parts are there */
      used: from !== undefined || to !== 'idle',
    }),
    [from, to, ringless]
  );
};
