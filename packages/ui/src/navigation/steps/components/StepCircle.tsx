import { useRef } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { STEP_STATUS } from '@/navigation/steps/steps.constants';
import { styles, themed } from '@/navigation/steps/steps.styles';
import type { StepStatus } from '@/navigation/steps/steps.types';

/** A step's mark: its number in a ring, the current one's in the primary colour; a check, or a ! on an error, springs in over it. */
export const StepCircle = ({ index, status, style }: { index: number; status: StepStatus; style?: StyleProp<ViewStyle> }) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const over = status === STEP_STATUS.complete || status === STEP_STATUS.error;
  const popped = useSpringPop(over, theme.motion.springs.bounce);
  // On its way out it still is what it was.
  const last = useRef<StepStatus>(STEP_STATUS.complete);
  if (over) last.current = status;
  const failed = last.current === STEP_STATUS.error;
  const ring = status === STEP_STATUS.current ? STEP_STATUS.current : STEP_STATUS.upcoming;
  return (
    <View aria-hidden style={[styles.circle, sheet.circle, style]}>
      <View style={[StyleSheet.absoluteFill, sheet[ring]]} />
      {over ? null : (
        <Text size="xs" weight="semibold" style={sheet[`${ring}Mark`]}>
          {String(index + 1)}
        </Text>
      )}
      <FeelView style={[StyleSheet.absoluteFill, styles.layer, sheet[last.current], popped]}>
        {failed ? (
          <Text size="xs" weight="semibold" style={sheet.errorMark}>
            !
          </Text>
        ) : (
          <CheckMark on color={theme.colors.onPrimary} />
        )}
      </FeelView>
    </View>
  );
};
