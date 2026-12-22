import { hitSlopFor } from '@/core/a11y/a11y.utils';
import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { cs } from '@/core/core.styles';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { StepButton } from './components/StepButton';
import { STEPPER_LOOK } from './field.constants';
import { styles, themed } from './field.styles';
import type { StepperProps } from './field.types';
import { canStep, clampValue, stepValue } from './field.utils';

/**
 * A − / + control that changes a number by steps: guests, quantity, font size. Tapping steps once, holding keeps going,
 * and the buttons dim at `min` and `max`. An outlined pill.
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
  'aria-label': accessibilityLabel,
  disabled = false,
  labels: labelsProp,
  theme: themeProp,
  style,
  testID,
}: StepperProps) => {
  const theme = useTheme(themeProp);
  const range = { min, max, step };
  const [current, setCurrent] = useControllableState(value, () => clampValue(defaultValue ?? min ?? 0, range), onValueChange);
  const look = STEPPER_LOOK;
  const words = useLabels();
  const labels = { ...words.stepper, ...labelsProp };
  const sheet = themed(theme);
  const go = (direction: 1 | -1) => {
    const next = stepValue(current, direction, range);
    if (next !== current) setCurrent(next);
  };
  const jump = (to: number | undefined) => (to === undefined || to === current ? undefined : () => setCurrent(to));

  const button = (direction: 1 | -1) => (
    <StepButton
      direction={direction}
      label={direction === 1 ? labels.increment : labels.decrement}
      disabled={disabled || !canStep(current, direction, range)}
      onStep={() => go(direction)}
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
          label: accessibilityLabel,
          valueText: formatValue(current),
          disabled,
          onStep: go,
          onMin: jump(min),
          onMax: jump(max),
        })}
        style={[styles.stepper, sheet.stepper, styles.clip, sheet.outlined, disabled && cs.disabled, style]}
      >
        {button(-1)}
        {showValue ? (
          <Text weight="medium" style={[styles.value, sheet.value]} aria-hidden>
            {formatValue(current)}
          </Text>
        ) : (
          <View style={[styles.divider, sheet.divider]} />
        )}
        {button(1)}
      </View>
    </ThemeScope>
  );
};
