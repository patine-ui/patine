import { useEffect, useRef, useState } from 'react';

type Calls = Record<string, (...args: never[]) => void>;

interface Line<T> {
  latest: { current: T } | null;
}

/** How long after its component is gone a call may still arrive from the UI thread: a finger lets go of a row that has just left. */
const LATE_MS = 1000;

// Made out here, so that what the UI thread keeps reaches nothing but the line.
const callsOn = <T extends Calls>(line: Line<T>, names: (keyof T)[]) =>
  Object.fromEntries(names.map((name) => [name, (...args: never[]) => line.latest?.current[name]?.(...args)])) as T;

/**
 * Functions for a worklet to call back, the same ones on every render, each running the latest. A worklet keeps what it calls for good
 * once the two can reach each other, and with it all the component drew: these let go of the component when it leaves.
 */
export const useCalls = <T extends Calls>(calls: T): T => {
  const latest = useRef(calls);
  latest.current = calls;
  const [line] = useState<Line<T>>(() => ({ latest }));
  const [stable] = useState(() => callsOn(line, Object.keys(calls)));
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(leaving.current);
    line.latest = latest;
    return () => {
      leaving.current = setTimeout(() => {
        line.latest = null;
      }, LATE_MS);
    };
  }, [line]);
  return stable;
};
