import { Input } from '@/core/primitives/Input';
import { View } from '@/core/primitives/View';
import { useListField } from '@/inputs/select/hooks/useListNav';
import { styles, themed } from '@/inputs/select/select.styles';
import type { SelectSearchFieldProps } from '@/inputs/select/select.types';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { styles as sheetStyles } from '@/overlays/sheet/sheet.styles';

/** Stands in for the field while its dropdown is open, so typing filters the options right where the value shows. */
export const SelectSearchField = ({ nav, query, onChangeQuery, placeholder, renderChevron, theme, slots }: SelectSearchFieldProps) => (
  <View style={[sheetStyles.trigger, styles.searchField, themed(theme).searchField, slots?.trigger]}>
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
      style={[styles.flex, slots?.triggerText]}
    />
    <Chevron open renderChevron={renderChevron} theme={theme} style={slots?.chevron} />
  </View>
);
