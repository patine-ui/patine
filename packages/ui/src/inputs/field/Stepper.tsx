import { focusRing, hitSlopFor } from '@/core/a11y/a11y.utils';
import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { cs } from '@/core/core.styles';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { FormValue } from '@/core/primitives/FormValue';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { formText } from '@/core/utils/form.utils';
import { Odometer } from '@/display/odometer/Odometer';
import { StepButton } from './components/StepButton';
import { PAGE_STEPS, STEPPER_LOOK, STEPPER_ROLE } from './field.constants';
import { styles, themed } from './field.styles';
import type { StepperProps } from './field.types';
import { canRoll, canStep, clampValue, isLastStep, stepValue } from './field.utils';

/**
 * A − / + control that changes a number by steps: guests, quantity, font size. Tapping steps once, holding keeps going,
 * and the buttons dim at `min` and `max`. An outlined pill whose number rolls to the next.
 */
export const Stepper = ({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  showValue = true,
  formatValue = String,
  lastStep,
  'aria-label': accessibilityLabel,
  disabled = false,
  name,
  labels: labelsProp,
  theme: themeProp,
  style,
  testID,
}: StepperProps) => {
  const { giveStep } = useFeedback();
  const theme = useTheme(themeProp);
  const range = { min, max, step };
  const [current, setCurrent, , reset] = useControllableState(value, () => clampValue(defaultValue ?? min ?? 0, range), onValueChange);
  const look = STEPPER_LOOK;
  const words = useLabels();
  const labels = { ...words.stepper, ...labelsProp };
  const sheet = themed(theme);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const text = formatValue(current);
  const settle = (next: number) => {
    if (next === current) return;
    giveStep(next - current);
    setCurrent(next);
  };
  const go = (steps: number) => settle(stepValue(current, steps, range));
  const jump = (to: number | undefined) => (to === undefined || to === current ? undefined : () => settle(to));

  const last = lastStep && isLastStep(current, range) ? lastStep : undefined;

  const button = (direction: 1 | -1) => (
    <StepButton
      direction={direction}
      label={direction === 1 ? labels.increment : labels.decrement}
      last={direction === 1 ? undefined : last}
      disabled={disabled || !canStep(current, direction, range)}
      onStep={() => go(direction)}
      // The control itself is the Tab stop: a spin button whose keys do what these do, and more.
      focusable={false}
      theme={theme}
      style={sheet.button}
      hitSlop={hitSlopFor(look.buttonWidth, look.height)}
    />
  );
  return (
    <ThemeScope theme={themeProp}>
      <View
        testID={testID}
        {...adjustableProps({
          role: STEPPER_ROLE,
          label: accessibilityLabel,
          valueText: text,
          now: current,
          min,
          max,
          disabled,
          onStep: go,
          downLabel: last?.label,
          onPage: (direction) => go(direction * PAGE_STEPS),
          onMin: jump(min),
          onMax: jump(max),
        })}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[
          styles.stepper,
          sheet.stepper,
          styles.clip,
          sheet.outlined,
          cs.noOutline,
          focusVisible && focusRing(theme.colors.primary),
          disabled && cs.disabled,
          style,
        ]}
      >
        {button(-1)}
        {showValue ? (
          <View style={[styles.value, sheet.value]} aria-hidden>
            {canRoll(text) ? (
              <Odometer value={current} format={formatValue} weight="medium" style={styles.number} />
            ) : (
              <Text weight="medium">{text}</Text>
            )}
          </View>
        ) : (
          <View style={[styles.divider, sheet.divider]} />
        )}
        {button(1)}
      </View>
      <FormValue name={name} value={() => formText(current)} disabled={disabled} onReset={reset} />
    </ThemeScope>
  );
};
