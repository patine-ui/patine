import type { Theme } from '@/core';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { gridKeys, useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { GridCell } from '@/core/components/GridCell';
import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { knobStyles, styles, themed } from '@/pickers/color/color.styles';
import { getIosGridColors } from '@/pickers/color/color.utils';

const GRID = getIosGridColors();

/** iOS's grid: one block of colours without gaps, the chosen one ringed in white. */
export const IosGrid = ({ selected, onSelect, theme }: { selected: string; onSelect: (color: string) => void; theme: Theme }) => {
  const grid = useFocusGrid();
  return (
    <View role={GRID_ROLE.grid} {...gridKeys(grid)} style={[styles.grid, themed(theme).large]}>
      {GRID.map((row) => (
        <View key={row.join()} role={GRID_ROLE.row} style={styles.row}>
          {row.map((color) => {
            const chosen = color === selected;
            return (
              <GridCell
                key={color}
                grid={grid}
                selected={chosen}
                theme={theme}
                ripple={false}
                onPress={() => onSelect(color)}
                aria-label={color}
                style={[styles.gridCell, styles.gridCellHeight, fillOf(color), chosen && [styles.gridCellSelected, knobStyles(theme).ring]]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
};
