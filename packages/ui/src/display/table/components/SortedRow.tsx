import type { ReactNode } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useShiftFrom } from '@/core/animation/hooks/useShiftFrom';
import { useTheme } from '@/core/theme/ThemeProvider';

interface Props {
  id: string;
  /** Where each row was before the last sort, from where it is now */
  shifts: ReadonlyMap<string, number>;
  onHeight: (id: string, height: number) => void;
  children: ReactNode;
}

/** A row that glides to its new place when the table is sorted. */
export const SortedRow = ({ id, shifts, onHeight, children }: Props) => {
  const style = useShiftFrom(shifts.get(id) ?? 0, shifts, useTheme().motion.springs.snap);
  return (
    <FeelView onLayout={(e) => onHeight(id, e.nativeEvent.layout.height)} style={style}>
      {children}
    </FeelView>
  );
};
