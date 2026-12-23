import { memo } from 'react';

import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { gridKeys, useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { CheckMark } from '@/core/components/CheckMark';
import { GridCell } from '@/core/components/GridCell';
import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { SWATCH_FEEL } from '@/pickers/color/color.constants';
import { styles, themed } from '@/pickers/color/color.styles';
import type { SwatchGridProps } from '@/pickers/color/color.types';
import { getBox, getCheckColor, toSwatchCells } from '@/pickers/color/color.utils';

/** Your swatches, wrapping to fill the width: each rises under a mouse and gives under a press, and the chosen one's check springs in. Drawn again for another choice only, not while a colour is dragged. */
const Swatches = ({ colors, shape, size, selected, onSelect, theme, slots }: SwatchGridProps) => {
  const grid = useFocusGrid();
  const radius = shape === 'circle' ? size / 2 : theme.radius.sm;
  return (
    <View role={GRID_ROLE.grid} {...gridKeys(grid)}>
      <View role={GRID_ROLE.row} style={[styles.swatches, themed(theme).swatchGap]}>
        {toSwatchCells(colors).map(({ key, value, label }) => (
          <GridCell
            key={key}
            grid={grid}
            selected={value === selected}
            theme={theme}
            pressFeel={SWATCH_FEEL}
            onPress={() => onSelect(value)}
            aria-label={label}
            style={[styles.swatch, getBox(size, size, radius), themed(theme).border, fillOf(value), slots?.swatch]}
          >
            <CheckMark on={value === selected} color={getCheckColor(value)} />
          </GridCell>
        ))}
      </View>
    </View>
  );
};

export const SwatchGrid = memo(Swatches);
