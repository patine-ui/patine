import { useEffect, useState } from 'react';

/** True once `value` has stood still for `ms` while `active`, and false again with its next change. One timer, and nothing per frame. */
export const useStall = (value: unknown, active: boolean, ms: number) => {
  const [stalled, setStalled] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: each new value starts the wait over.
  useEffect(() => {
    setStalled(false);
    if (!active) return;
    const timer = setTimeout(() => setStalled(true), ms);
    return () => clearTimeout(timer);
  }, [value, active, ms]);
  return active && stalled;
};
