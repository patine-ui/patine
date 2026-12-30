import { useFocus } from '@/core/a11y/hooks/useFocus';
import { SEARCH_FIELD_ARROWS } from '@/core/a11y/keyboard.utils';
import { styles as shared, themed } from '@/core/components/components.styles';
import { SearchIcon } from '@/core/components/SearchIcon';
import type { SearchInputProps } from '@/core/core.types';
import { Input } from '@/core/primitives/Input';
import type { InputFormProps } from '@/core/primitives/primitives.types';
import { View } from '@/core/primitives/View';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { styles } from '@/overlays/sheet/sheet.styles';
import { FieldEdge } from './FieldEdge';

/** An outlined search field with a magnifier. Its edge answers a mouse and the caret as a TextField's does. */
export const SearchInput = ({
  value,
  onChangeText,
  placeholder,
  autoFocus,
  theme,
  style,
  containerStyle,
  inputProps,
  children,
  form,
}: SearchInputProps & InputFormProps) => {
  const { focused, onFocus, onBlur } = useFocus();
  const feel = useFieldFeel(theme, focused, inputProps?.editable !== false);
  const sheet = themed(theme);
  return (
    <View style={[shared.searchContainer, containerStyle]}>
      <Input
        theme={theme}
        onPointerEnter={feel.onHoverIn}
        onPointerLeave={feel.onHoverOut}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        aria-label={placeholder}
        {...SEARCH_FIELD_ARROWS}
        {...inputProps}
        form={form}
        onFocus={(e) => {
          onFocus();
          inputProps?.onFocus?.(e);
        }}
        onBlur={(e) => {
          onBlur();
          inputProps?.onBlur?.(e);
        }}
        style={[shared.searchInput, sheet.search, style]}
      />
      <View pointerEvents="none" style={styles.searchEdge}>
        <FieldEdge feel={feel} invalid={false} />
      </View>
      <View pointerEvents="none" style={[shared.searchIconBox, sheet.searchIcon]}>
        <SearchIcon color={theme.colors.textSecondary} />
      </View>
      {children}
    </View>
  );
};
