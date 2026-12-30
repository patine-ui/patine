import type { TextInputKeyPressEvent } from 'react-native';

import { A11Y_ACTION, ADJUSTABLE_ACTIONS } from '@/core/a11y/a11y.constants';
import { FormValue } from '@/core/primitives/FormValue';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { formText, submitOnEnter } from '@/core/utils/form.utils';
import { stepDecimals } from '@/core/utils/track.utils';
import { TextField } from '@/inputs/textfield/TextField';
import { StepButton } from './components/StepButton';
import { styles, themed } from './field.styles';
import type { NumberFieldProps } from './field.types';
import { canStep, getFieldKeys } from './field.utils';
import { useNumberField } from './hooks/useNumberField';

const STEP_SLOP = 6;

/**
 * A text field for a number, with − and + buttons: quantity, age, price. Typing is read on blur or Enter and kept within
 * `min` and `max`; the buttons, arrow keys, Page Up and Page Down and screen-reader adjust actions step it, and Home and End go to
 * `min` and `max`. Label, helper text and error work
 * as in TextField.
 */
export const NumberField = ({
  value,
  defaultValue,
  onValueChange,
  onValueChanging,
  min,
  max,
  step = 1,
  hideButtons = false,
  formatValue,
  stepLabels,
  disabled = false,
  readOnly = false,
  onFocus,
  onBlur,
  onSubmitEditing,
  onKeyPress,
  name,
  theme: themeProp,
  ...rest
}: NumberFieldProps) => {
  const theme = useTheme(themeProp);
  const range = { min, max, step };
  const field = useNumberField({ value, defaultValue, onValueChange, onValueChanging, formatValue }, range);
  const words = useLabels();
  const labels = { ...words.stepper, ...stepLabels };

  const sheet = themed(theme);
  const blocked = disabled || readOnly;
  const button = (direction: 1 | -1) => (
    <StepButton
      direction={direction}
      label={direction === 1 ? labels.increment : labels.decrement}
      disabled={blocked || !canStep(field.value, direction, range)}
      onStep={() => field.step(direction)}
      // The field is the Tab stop: a spin button whose keys do what these do, and more.
      focusable={false}
      hitSlop={STEP_SLOP}
      theme={theme}
      style={[styles.splitButton, sheet.numberButton]}
    />
  );
  const buttons = hideButtons ? {} : { startIcon: button(-1), endIcon: button(1) };
  const decimals = stepDecimals(step) > 0;
  return (
    <ThemeScope theme={themeProp}>
      <TextField
        theme={themeProp}
        value={field.text}
        onValueChange={field.onChangeText}
        disabled={disabled}
        readOnly={readOnly}
        inputMode={decimals ? 'decimal' : 'numeric'}
        keyboardType={min !== undefined && min >= 0 ? (decimals ? 'decimal-pad' : 'number-pad') : 'numbers-and-punctuation'}
        role="spinbutton"
        aria-valuenow={field.value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={formatValue && field.value !== null ? formatValue(field.value) : undefined}
        accessibilityActions={blocked ? undefined : ADJUSTABLE_ACTIONS}
        onAccessibilityAction={(e) => field.step(e.nativeEvent.actionName === A11Y_ACTION.increment ? 1 : -1)}
        onFocus={(e) => {
          field.onFocus();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          field.commit();
          onBlur?.(e);
        }}
        onSubmitEditing={(e) => {
          field.commit();
          submitOnEnter(e, onSubmitEditing, name, rest.returnKeyType);
        }}
        onKeyPress={(e: TextInputKeyPressEvent) => {
          const move = blocked ? undefined : getFieldKeys(field, range)[e.nativeEvent.key];
          // With Shift, Home and End select the text.
          if (move && !(e.nativeEvent as { shiftKey?: boolean }).shiftKey) {
            e.preventDefault();
            move();
          }
          onKeyPress?.(e);
        }}
        {...buttons}
        {...rest}
      />
      {/* The number itself: the text may be formatted, or half typed. */}
      <FormValue
        name={name}
        value={() => formText(field.value)}
        required={rest.required && !readOnly}
        disabled={disabled}
        onReset={field.reset}
      />
    </ThemeScope>
  );
};
