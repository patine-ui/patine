import { useLayoutEffect, useMemo, useRef } from 'react';

import { getRowShifts } from '@/display/table/table.utils';

/** How far each row was from its place before the last sort, from the heights the rows measured. */
export const useRowShifts = (keys: string[]) => {
  const heights = useRef(new Map<string, number>()).current;
  const last = useRef(keys);
  const order = JSON.stringify(keys);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `order` is the keys
  const shifts = useMemo(() => getRowShifts(last.current, keys, heights), [order, heights]);
  useLayoutEffect(() => {
    last.current = keys;
  });
  return {
    shifts,
    onRowHeight: (key: string, height: number) => {
      heights.set(key, height);
    },
  };
};
