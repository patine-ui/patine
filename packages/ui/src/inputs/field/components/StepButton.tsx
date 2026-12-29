import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { ContentColor } from '@/core/theme/ContentColor';
import { STEP_FEEL, STEP_GLYPH } from '@/inputs/field/field.constants';
import { styles } from '@/inputs/field/field.styles';
import type { StepButtonProps } from '@/inputs/field/field.types';
import { useRepeatPress } from '@/inputs/field/hooks/useRepeatPress';

/** A − or + button that steps on a tap and keeps stepping while held. */
export const StepButton = ({ direction, label, last, disabled, onStep, theme, style, focusable, hitSlop }: StepButtonProps) => {
  const repeat = useRepeatPress(onStep, disabled, last !== undefined);
  return (
    <Touchable
      theme={theme}
      role="button"
      aria-label={last?.label ?? label}
      disabled={disabled}
      focusable={focusable}
      hitSlop={hitSlop}
      pressFeel={STEP_FEEL}
      {...repeat}
      style={[styles.stepButton, style]}
    >
      {last?.icon ? (
        <ContentColor color={theme.colors.text}>{last.icon}</ContentColor>
      ) : (
        <Text size="lg" weight="medium" color="text" style={styles.glyph}>
          {STEP_GLYPH[direction]}
        </Text>
      )}
    </Touchable>
  );
};
