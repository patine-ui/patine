import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { DEFAULT_PANEL_ROWS } from '@/pickers/time/time.constants';
import { styles } from '@/pickers/time/time.styles';
import type { TimePanelProps } from '@/pickers/time/time.types';
import { getLtrRun } from '@/pickers/wheel/wheel.utils';
import { TimePanelColumn } from './TimePanelColumn';

/** Hours, minutes (and seconds) and AM/PM side by side, each a column of cells to click, the chosen one filled. */
export const TimePanel = ({ columns, visibleRows = DEFAULT_PANEL_ROWS, theme, style, testID }: TimePanelProps) => {
  const rtl = useDirection() === 'rtl';
  const [from, to] = rtl ? getLtrRun(columns) : [0, 0];
  const cells = columns.map((column) => <TimePanelColumn key={column.key} column={column} visibleRows={visibleRows} theme={theme} />);
  return (
    <View style={[styles.panel, style]} {...ARROW_FOCUS} testID={testID}>
      {cells.slice(0, from)}
      {from < to ? <View style={[cs.row, cs.ltr]}>{cells.slice(from, to)}</View> : null}
      {cells.slice(to)}
    </View>
  );
};
