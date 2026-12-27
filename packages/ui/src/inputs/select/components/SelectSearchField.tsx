import { startAlign } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { useListField } from '@/inputs/select/hooks/useListNav';
import { styles } from '@/inputs/select/select.styles';
import type { SelectSearchFieldProps } from '@/inputs/select/select.types';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { fieldStyles, styles as sheetStyles } from '@/overlays/sheet/sheet.styles';

/** Stands in for the field while its dropdown is open, so typing filters the options right where the value shows. */
export const SelectSearchField = ({ nav, query, onChangeQuery, placeholder, renderChevron, theme, slots }: SelectSearchFieldProps) => {
  const dir = useDirection();
  const feel = useFieldFeel(theme, true, true);
  return (
    <View style={[sheetStyles.trigger, fieldStyles(theme).box, styles.searchField, slots?.trigger]}>
      <FieldEdge feel={feel} invalid={false} />
      <Input
        theme={theme}
        value={query}
        onChangeText={onChangeQuery}
        placeholder={placeholder}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        aria-label={placeholder}
        {...useListField(nav)}
        style={[startAlign[dir], styles.flex, slots?.triggerText]}
      />
      <Chevron open renderChevron={renderChevron} theme={theme} style={slots?.chevron} />
    </View>
  );
};
