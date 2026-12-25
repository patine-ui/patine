import type { SharedValue } from 'react-native-reanimated';

import { currentProps } from '@/core/a11y/a11y.utils';
import type { SlotStyles } from '@/core/core.types';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { ACROSS_FONT_SCALE, STEP_FEEL, STEP_STATUS } from '@/navigation/steps/steps.constants';
import { lineStyles, styles } from '@/navigation/steps/steps.styles';
import type { StepItem, StepsLabels, StepsSlot } from '@/navigation/steps/steps.types';
import { formatStep, stepStatus } from '@/navigation/steps/steps.utils';
import { StepCircle } from './StepCircle';
import { StepLine } from './StepLine';

interface Props {
  step: StepItem;
  index: number;
  count: number;
  current: number;
  reach: SharedValue<number>;
  vertical: boolean;
  labels: StepsLabels;
  theme: Theme;
  onValueChange?: (index: number) => void;
  slots?: SlotStyles<StepsSlot>;
}

/** One step: its circle between connectors (across) or above one (down), and its title and description. */
export const StepRow = ({ step, index, count, current, reach, vertical, labels, theme, onValueChange, slots }: Props) => {
  const lines = lineStyles(theme);
  const status = stepStatus(step, index, current);
  const done = status === STEP_STATUS.complete;
  const suffix = done ? `, ${labels.completed}` : status === STEP_STATUS.error ? `, ${labels.error}` : '';
  const circle = <StepCircle index={index} status={status} style={slots?.circle} />;
  const holds = vertical && step.content !== undefined && step.content !== null;
  const text = (
    <View style={vertical ? [holds ? styles.textOver : styles.textVertical, lines.textDown] : [styles.text, lines.textAcross]}>
      <Text
        size="sm"
        weight={status === STEP_STATUS.current ? 'semibold' : 'medium'}
        color={status === STEP_STATUS.upcoming ? 'textSecondary' : status === STEP_STATUS.error ? 'danger' : 'text'}
        numberOfLines={2}
        // Four side by side on a phone have a quarter of it each: larger, "Shipping" breaks in two.
        maxFontSizeMultiplier={vertical ? undefined : ACROSS_FONT_SCALE}
        style={[!vertical && styles.center, slots?.title]}
      >
        {step.title}
      </Text>
      {step.description ? (
        <Text size="xs" color="textSecondary" style={[!vertical && styles.center, slots?.description]}>
          {step.description}
        </Text>
      ) : null}
    </View>
  );
  const rail = (
    <View style={styles.rail}>
      {circle}
      {index < count - 1 ? <StepLine index={index} side="down" reach={reach} style={slots?.connector} /> : null}
    </View>
  );
  const content = vertical ? (
    <>
      {rail}
      {text}
    </>
  ) : (
    <>
      <View style={styles.track}>
        <StepLine index={index} side="before" reach={reach} hidden={index === 0} style={slots?.connector} />
        {circle}
        <StepLine index={index} side="after" reach={reach} hidden={index === count - 1} style={slots?.connector} />
      </View>
      {text}
    </>
  );
  const name = `${formatStep(labels.step, index + 1, count)}: ${step.title}${suffix}`;
  const itemStyle = vertical ? styles.itemVertical : styles.item;
  const goBack = onValueChange && done && !step.disabled ? () => onValueChange(index) : undefined;
  const state = currentProps(status === STEP_STATUS.current, 'step');
  if (holds) {
    // Its own controls stay beside the step's button, and a phone's screen reader can reach them.
    return (
      <View role="listitem" style={styles.itemVertical}>
        {rail}
        <View style={styles.holder}>
          {goBack ? (
            <Touchable theme={theme} pressFeel={STEP_FEEL} role="button" onPress={goBack} aria-label={name} style={lines.pressable}>
              {text}
            </Touchable>
          ) : (
            <View accessible aria-label={name} {...state}>
              {text}
            </View>
          )}
          <View style={[styles.content, lines.textDown]}>{step.content}</View>
        </View>
      </View>
    );
  }
  return goBack ? (
    <View role="listitem" style={!vertical && styles.itemSlot}>
      <Touchable theme={theme} pressFeel={STEP_FEEL} role="button" onPress={goBack} aria-label={name} style={[itemStyle, lines.pressable]}>
        {content}
      </Touchable>
    </View>
  ) : (
    <View accessible role="listitem" aria-label={name} {...state} style={itemStyle}>
      {content}
    </View>
  );
};
