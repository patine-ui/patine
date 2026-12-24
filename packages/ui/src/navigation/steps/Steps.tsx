import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Progress } from '@/feedback/progress/Progress';
import { StepRow } from './components/StepRow';
import { STEPS_VARIANT } from './steps.constants';
import { layoutStyles, styles } from './steps.styles';
import type { StepsProps } from './steps.types';
import { clampStep, formatStep } from './steps.utils';

/**
 * Where the user is in a flow of steps, such as checkout: numbered circles with connectors (a check on each done step),
 * across or down, or a Progress bar with "Step 2 of 4" for narrow screens. With `onValueChange`, done steps go back, except those marked `disabled`.
 */
export const Steps = ({
  steps,
  value,
  onValueChange,
  variant = STEPS_VARIANT.steps,
  orientation = 'horizontal',
  labels: labelsProp,
  theme: themeProp,
  style,
  styles: slots,
  testID,
}: StepsProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const labels = { ...words.steps, ...labelsProp };
  const count = steps.length;
  const current = clampStep(value, count);
  const reach = useSpringTo(current, theme.motion.springs.snap);

  if (variant === STEPS_VARIANT.progress) {
    const caption = formatStep(labels.step, Math.min(current + 1, count), count);
    return (
      <ThemeScope theme={themeProp}>
        <View style={[layoutStyles(theme).progress, style]} testID={testID}>
          <Text size="sm" color="textSecondary">
            {steps[current] ? `${caption} · ${steps[current].title}` : caption}
          </Text>
          <Progress value={current + (current < count ? 1 : 0)} max={count} aria-label={caption} />
        </View>
      </ThemeScope>
    );
  }

  return (
    <ThemeScope theme={themeProp}>
      <View role="list" style={[orientation === 'vertical' ? styles.column : styles.row, style]} testID={testID}>
        {steps.map((step, i) => (
          <StepRow
            // biome-ignore lint/suspicious/noArrayIndexKey: two steps may share a title; a step is its place in the flow
            key={i}
            step={step}
            index={i}
            count={count}
            current={current}
            reach={reach}
            slots={slots}
            vertical={orientation === 'vertical'}
            labels={labels}
            theme={theme}
            onValueChange={onValueChange}
          />
        ))}
      </View>
    </ThemeScope>
  );
};
