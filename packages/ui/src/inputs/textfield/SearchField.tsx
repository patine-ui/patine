import { Keyboard } from 'react-native';

import { useFocus } from '@/core/a11y/hooks/useFocus';
import { FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { ClearButton } from '@/overlays/sheet/components/ClearButton';
import { SearchInput } from '@/overlays/sheet/components/SearchInput';
import { useCancel } from './hooks/useCancel';
import { ACTION_HIT_SLOP } from './textfield.constants';
import { styles, themed } from './textfield.styles';
import type { SearchFieldProps } from './textfield.types';

/**
 * A search box: a magnifier,
 * a clear button while there's text, the keyboard's Search key, and an optional iOS-style Cancel.
 */
export const SearchField = ({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSubmit,
  onCancel,
  placeholder,
  disabled = false,
  autoFocus,
  labels: labelsProp,
  style,
  styles: slots,
  theme: themeProp,
  onFocus,
  onBlur,
  name,
  ...rest
}: SearchFieldProps) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const [value, setValue, , reset] = useControllableState(valueProp, defaultValue, onValueChange);
  const focus = useFocus();
  const words = useLabels();
  const labels = { ...words.searchField, ...labelsProp };
  const { showCancel, mounted, arrive, hold } = useCancel(!!onCancel && focus.focused, theme);
  return (
    <ThemeScope theme={themeProp}>
      <View style={[styles.searchRow, sheet.searchRow, disabled && cs.disabled, style]}>
        <SearchInput
          theme={theme}
          value={value}
          onChangeText={setValue}
          placeholder={placeholder ?? labels.placeholder}
          autoFocus={autoFocus}
          containerStyle={styles.searchInput}
          style={[styles.searchInputPad, slots?.input]}
          form={name ? { name, disabled, onReset: reset } : undefined}
          inputProps={{
            returnKeyType: 'search',
            enterKeyHint: 'search',
            clearButtonMode: 'never',
            editable: !disabled,
            ...rest,
            onSubmitEditing: () => onSubmit?.(value),
            onFocus: (e) => {
              focus.onFocus();
              onFocus?.(e);
            },
            onBlur: (e) => {
              focus.onBlur();
              onBlur?.(e);
            },
          }}
        >
          <View style={[styles.searchClear, sheet.searchClear]} pointerEvents="box-none">
            <ClearButton
              shown={!disabled && value !== ''}
              label={labels.clear}
              onPress={() => setValue('')}
              hitSlop={ACTION_HIT_SLOP}
              theme={theme}
              style={styles.clear}
            />
          </View>
        </SearchInput>
        {mounted ? (
          <FeelView style={arrive} pointerEvents={showCancel ? 'auto' : 'none'} aria-hidden={!showCancel}>
            <Touchable
              theme={theme}
              role="button"
              {...hold}
              onPress={() => {
                setValue('');
                Keyboard.dismiss();
                onCancel?.();
              }}
              style={[styles.cancel, sheet.cancel]}
            >
              <Text color="primaryText">{labels.cancel}</Text>
            </Touchable>
          </FeelView>
        ) : null}
      </View>
    </ThemeScope>
  );
};
