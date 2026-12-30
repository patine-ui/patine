import { FeelView } from '@/core/animation/feel';
import { IS_WEB } from '@/core/core.constants';
import { cs, startAlign } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { Text } from '@/core/primitives/Text';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { useTextField } from '@/inputs/textfield/hooks/useTextField';
import { ACTION_HIT_SLOP } from '@/inputs/textfield/textfield.constants';
import { styles, themed } from '@/inputs/textfield/textfield.styles';
import type { FieldInputProps } from '@/inputs/textfield/textfield.types';
import { formatCount, getInputDirection, getNodeText, getTextFieldAccessibility } from '@/inputs/textfield/textfield.utils';
import { ClearButton } from '@/overlays/sheet/components/ClearButton';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';
import { FieldLabel } from '@/overlays/sheet/components/FieldLabel';
import { FieldMessage } from '@/overlays/sheet/components/FieldMessage';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { fieldStyles, styles as sheetStyles } from '@/overlays/sheet/sheet.styles';
import { getFieldMessage, getMessageId } from '@/overlays/sheet/sheet.utils';
import { FieldButton } from './FieldButton';

/** The field TextField and TextArea draw: the picker fields' label, box and message, around a `TextInput`. */
export const FieldInput = (props: FieldInputProps) => {
  const dir = useDirection();
  const {
    label,
    dir: textDir,
    placeholder,
    error,
    helperText,
    required,
    name,
    disabled = false,
    readOnly = false,
    startIcon,
    endIcon,
    prefix,
    suffix,
    clearable = false,
    showCount = false,
    secureTextEntry,
    passwordToggle = true,
    multiline = false,
    maxLength,
    labels: labelsProp,
    style,
    styles: slots,
    theme: themeProp,
    // Taken out of `rest`: the hook handles these.
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    onFocus: _onFocus,
    onBlur: _onBlur,
    onContentSizeChange: _onContentSizeChange,
    onLayout: _onLayout,
    onKeyPress: _onKeyPress,
    onSubmit: _onSubmit,
    ref: _ref,
    rows: _rows,
    minRows: _minRows,
    maxRows: _maxRows,
    ...rest
  } = props;
  const theme = useTheme(themeProp);
  const field = useTextField(props, theme);
  const words = useLabels();
  const labels = { ...words.textField, ...labelsProp };
  const box = fieldStyles(theme);
  const tf = themed(theme);
  const editable = !disabled && !readOnly;
  const invalid = !!error;
  const feel = useFieldFeel(theme, field.focused, editable);
  const textLabel = typeof label === 'string' ? label : undefined;
  const inputId = rest.id ?? rest.nativeID ?? `${field.labelId}-input`;
  const quiet = !invalid && !slots?.label;

  return (
    <ThemeScope theme={themeProp}>
      <View style={style}>
        {label ? (
          // An error's red, and a color of the caller's own, stay at full strength.
          <FeelView nativeID={field.labelId} style={textLabel === undefined ? sheetStyles.fieldLabel : quiet && feel.label}>
            {textLabel === undefined ? (
              label
            ) : (
              <FieldLabel
                label={textLabel}
                htmlFor={inputId}
                invalid={invalid}
                required={required}
                theme={theme}
                style={[quiet && tf.label, slots?.label]}
              />
            )}
          </FeelView>
        ) : null}
        <Pressable
          // Only a wider press target for the input: screen readers and the Tab key reach the input itself.
          accessible={false}
          tabIndex={-1}
          disabled={!editable}
          onPress={field.focusInput}
          onHoverIn={feel.onHoverIn}
          onHoverOut={feel.onHoverOut}
          style={[
            sheetStyles.trigger,
            box.box,
            editable && styles.typing,
            invalid && box.invalid,
            disabled && cs.disabled,
            multiline && [styles.multilineField, box.multiline],
            slots?.field,
          ]}
        >
          <FieldEdge feel={feel} invalid={invalid} />
          {startIcon}
          {prefix ? (
            <Text color="textSecondary" style={slots?.affix}>
              {prefix}
            </Text>
          ) : null}
          <Input
            theme={theme}
            ref={field.ref}
            onLayout={field.onLayout}
            value={field.value}
            onChangeText={field.changeText}
            onFocus={field.onFocus}
            onBlur={field.onBlur}
            onKeyPress={field.onKeyPress}
            placeholder={placeholder}
            editable={editable}
            maxLength={maxLength}
            multiline={multiline}
            secureTextEntry={field.hidden}
            autoCapitalize={secureTextEntry ? 'none' : undefined}
            autoCorrect={secureTextEntry ? false : undefined}
            {...getTextFieldAccessibility(
              {
                label: textLabel ?? (getNodeText(label) || undefined),
                placeholder,
                error,
                helperText,
                required,
                disabled,
                labelledBy: IS_WEB && label ? field.labelId : undefined,
                spokenName: rest['aria-label'] ?? rest.accessibilityLabel,
              },
              words
            )}
            {...(multiline
              ? { scrollEnabled: field.multiline.scrollEnabled, onContentSizeChange: field.multiline.onContentSizeChange }
              : null)}
            {...(IS_WEB && getFieldMessage(error, helperText) ? { 'aria-describedby': getMessageId(field.labelId, error) } : null)}
            {...rest}
            form={name ? { name, required, disabled, onReset: field.reset } : undefined}
            {...(IS_WEB ? { id: inputId } : null)}
            {...(IS_WEB && textDir ? { dir: textDir } : null)}
            style={[
              styles.input,
              startAlign[dir],
              getInputDirection(textDir, IS_WEB),
              multiline && [styles.multilineInput, field.multiline.style],
              slots?.input,
            ]}
          />
          {suffix ? (
            <Text color="textSecondary" style={slots?.affix}>
              {suffix}
            </Text>
          ) : null}
          {clearable ? (
            <ClearButton
              shown={editable && field.value !== ''}
              label={labels.clear}
              onPress={field.clear}
              hitSlop={ACTION_HIT_SLOP}
              theme={theme}
              style={styles.clear}
              color={slots?.action}
            />
          ) : null}
          {secureTextEntry && passwordToggle ? (
            <FieldButton
              label={field.hidden ? labels.show : labels.hide}
              spokenLabel={field.hidden ? labels.showPassword : labels.hidePassword}
              onPress={field.toggleRevealed}
              theme={theme}
              style={slots?.action}
            />
          ) : null}
          {endIcon}
        </Pressable>
        <View style={styles.footer}>
          <FieldMessage fieldId={field.labelId} error={error} helperText={helperText} style={[styles.message, slots?.helperText]} />
          {showCount ? (
            <Text theme={theme} size="sm" color="textSecondary" style={[styles.counter, slots?.counter]}>
              {formatCount(field.value.length, maxLength)}
            </Text>
          ) : null}
        </View>
      </View>
    </ThemeScope>
  );
};
