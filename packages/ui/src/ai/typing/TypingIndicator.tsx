import { themed } from '@/ai/chat/chat.styles';
import { useTurning } from '@/core/animation';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { TypingDot } from './components/TypingDot';
import { TYPING_DOTS } from './typing.constants';
import { styles } from './typing.styles';
import type { TypingIndicatorProps } from './typing.types';
import { typingLabel } from './typing.utils';

const DOTS = Array.from({ length: TYPING_DOTS.count }, (_, i) => i);

/**
 * Three dots in an incoming bubble that breathe in turn while someone, or an assistant, writes a reply. Shaped like
 * MessageBubble's `from="them"`. Screen readers hear "Maya is typing" when it appears; the dots hold still
 * when the OS asks to reduce motion.
 */
export const TypingIndicator = ({ name, 'aria-label': accessibilityLabel, theme: themeProp, style, ...rest }: TypingIndicatorProps) => {
  const theme = useTheme(themeProp);
  const turn = useTurning(true, TYPING_DOTS.period);
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <View
        accessible
        aria-label={accessibilityLabel ?? typingLabel(name)}
        aria-live="polite"
        style={[styles.bubble, sheet.typing, style]}
        {...rest}
      >
        {DOTS.map((i) => (
          <TypingDot key={i} index={i} turn={turn} color={theme.colors.textSecondary} />
        ))}
      </View>
    </ThemeScope>
  );
};
