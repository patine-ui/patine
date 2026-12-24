import { StyleSheet } from 'react-native';

import { CloseMark } from '@/core/components/CloseMark';
import { cs, startAlign } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { fieldStyles, sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { FieldTriggerProps } from '@/overlays/sheet/sheet.types';
import { getFieldAccessibility, popupProps } from '@/overlays/sheet/sheet.utils';
import { Chevron } from './Chevron';
import { FieldEdge } from './FieldEdge';

/** The field that opens a picker: placeholder or value (or custom `children`), clear button and chevron. */
export const FieldTrigger = ({
  ref,
  displayValue,
  icon,
  children,
  placeholder,
  label,
  open,
  popup = 'dialog',
  disabled,
  clearable,
  error,
  required,
  onOpen,
  onClear,
  renderChevron,
  theme,
  slots,
  testID,
}: FieldTriggerProps) => {
  const dir = useDirection();
  const words = useLabels();
  const box = fieldStyles(theme);
  const sheet = sheetStyles(theme);
  const invalid = !!error;
  const feel = useFieldFeel(theme, !!open, !disabled);

  return (
    <View testID={testID} style={[styles.trigger, box.box, invalid && box.invalid, disabled && cs.disabled, slots?.trigger]}>
      <FieldEdge feel={feel} invalid={invalid} />
      {/* Full-size press target behind the content, so chips and clear stay sibling buttons */}
      <Touchable
        ref={ref}
        theme={theme}
        ripple={false}
        // The edge and the chevron answer the mouse.
        hover={false}
        onHoverIn={feel.onHoverIn}
        onHoverOut={feel.onHoverOut}
        onPressIn={feel.onPressIn}
        onPressOut={feel.onPressOut}
        style={[styles.fill, sheet.pressArea]}
        onPress={onOpen}
        disabled={disabled}
        role="button"
        {...getFieldAccessibility({ name: label ?? placeholder, value: displayValue, error, required }, words)}
        aria-expanded={open}
        {...popupProps(popup)}
      />
      <View style={styles.flex} pointerEvents="box-none">
        {children ??
          (displayValue ? (
            <View style={styles.triggerRow} pointerEvents="none">
              {icon ? <View style={styles.triggerIcon}>{icon}</View> : null}
              <Text style={[startAlign[dir], slots?.triggerText]} numberOfLines={1}>
                {displayValue}
              </Text>
            </View>
          ) : (
            <Text color="textSecondary" pointerEvents="none" style={[startAlign[dir], slots?.placeholder]} numberOfLines={1}>
              {placeholder}
            </Text>
          ))}
      </View>
      {clearable && displayValue && !disabled ? (
        <Touchable
          theme={theme}
          onPress={onClear}
          feedback="delete"
          role="button"
          aria-label={words.clear}
          style={[styles.clearButton, sheet.round, slots?.clear]}
        >
          {/* The `clear` slot's color reaches the drawn ✕ too */}
          <CloseMark size="sm" color={String(StyleSheet.flatten(slots?.clear)?.color ?? theme.colors.textSecondary)} />
        </Touchable>
      ) : null}
      <Chevron open={open} hover={feel.over} renderChevron={renderChevron} theme={theme} style={slots?.chevron} />
    </View>
  );
};
