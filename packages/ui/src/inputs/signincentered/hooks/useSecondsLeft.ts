import { useEffect, useState } from 'react';

import { secondsUntil } from '@/inputs/signincentered/signin.utils';

/** Whole seconds until a time. It draws once a second, and not at all once the time has come. */
export const useSecondsLeft = (until: number) => {
  const [seconds, setSeconds] = useState(() => secondsUntil(until));
  useEffect(() => {
    setSeconds(secondsUntil(until));
    if (!secondsUntil(until)) return;
    const timer = setInterval(() => {
      const now = secondsUntil(until);
      setSeconds(now);
      if (!now) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [until]);
  return seconds;
};
