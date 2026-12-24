import type { ReactNode } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useSpotStyle } from '@/core/animation/hooks/useSpotStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { styles } from './components.styles';

interface GridMarkerProps {
  /** Which cell it's behind, counted along the rows in reading order */
  index: number;
  columns: number;
  rows: number;
  /** The mark itself, in the middle of a box the size of a cell */
  children: ReactNode;
}

/** The mark behind the chosen cell of a grid of equal cells, which glides to the next one chosen. Drawn first, inside the grid; give it a new `key` when other cells come into view. */
export const GridMarker = ({ index, columns, rows, children }: GridMarkerProps) => {
  const { snap } = useTheme().motion.springs;
  const column = index % columns;
  const across = useSpringTo((useDirection() === 'rtl' ? columns - 1 - column : column) / columns, snap);
  const down = useSpringTo(Math.floor(index / columns) / rows, snap);
  const place = useSpotStyle(across, { y: down });
  return (
    <View aria-hidden pointerEvents="none" style={[cs.fill, cs.ltr]}>
      <FeelView style={[styles.gridMarker, cs.center, shareOf(columns, rows), place]}>{children}</FeelView>
    </View>
  );
};

const shareOf = (columns: number, rows: number) =>
  ({
    width: `${100 / columns}%`,
    height: `${100 / rows}%`,
  }) as const;
