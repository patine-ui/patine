import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { SpinRing } from '@/core/components/SpinRing';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { TOAST_GLYPH, TOAST_TYPE } from '@/feedback/toast/toast.constants';
import { accentStyles, styles, themed } from '@/feedback/toast/toast.styles';
import type { ToastType } from '@/feedback/toast/toast.types';
import { getToastAccent } from '@/feedback/toast/toast.utils';

/**
 * The status in a filled circle, or a spinner while loading, which the circle springs in over when the work ends. Hidden from
 * screen readers: the message says it.
 */
export const ToastIcon = ({ type }: { type: ToastType }) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const loading = type === TOAST_TYPE.loading;
  const popped = useSpringPop(!loading, theme.motion.springs.bounce);
  if (type === TOAST_TYPE.default) return null;
  return (
    <View aria-hidden style={styles.iconBox}>
      {loading ? (
        <SpinRing color={getToastAccent(theme.colors, type)} />
      ) : (
        <FeelView style={[styles.icon, accentStyles(theme)[type], popped]}>
          {type === TOAST_TYPE.success ? (
            <View style={styles.check}>
              <CheckMark on color={theme.colors.background} />
            </View>
          ) : (
            <Text allowFontScaling={false} style={[styles.glyph, sheet.glyph]}>
              {TOAST_GLYPH[type]}
            </Text>
          )}
        </FeelView>
      )}
    </View>
  );
};
