import type { CheckedState } from '@/core/core.types';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/display/table/table.styles';
import { Checkbox } from '@/inputs/checkbox/Checkbox';

interface Props {
  role: 'cell' | 'columnheader';
  checked: CheckedState;
  label: string;
  disabled?: boolean;
  onToggle: () => void;
}

/** The first cell of a selectable row, beside the row's own press rather than inside it. */
export const SelectCell = ({ role, checked, label, disabled, onToggle }: Props) => (
  <View role={role} style={[styles.selectCell, themed(useTheme()).selectCell]}>
    <Checkbox checked={checked} onCheckedChange={onToggle} disabled={disabled} aria-label={label} />
  </View>
);
