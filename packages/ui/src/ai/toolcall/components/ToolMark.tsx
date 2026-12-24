import { TOOL_LOOK, TOOL_STATUS } from '@/ai/toolcall/toolcall.constants';
import { styles, themed } from '@/ai/toolcall/toolcall.styles';
import type { ToolStatus } from '@/ai/toolcall/toolcall.types';
import { FeelView } from '@/core/animation/feel';
import { useSpinStyle } from '@/core/animation/hooks/useSpinStyle';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { CloseMark } from '@/core/components/CloseMark';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';

/** How a call stands: a ring that turns, then a check or a cross that springs into its place. */
export const ToolMark = ({ status }: { status: ToolStatus }) => {
  const theme = useTheme();
  const running = status === TOOL_STATUS.running;
  const { snap } = theme.motion.springs;
  const spin = useSpinStyle(running, TOOL_LOOK.turn);
  const done = useSpringPop(status === TOOL_STATUS.done, snap);
  const failed = useSpringPop(status === TOOL_STATUS.error, snap);
  return (
    <View aria-hidden style={styles.mark}>
      {running ? <FeelView style={[styles.ring, themed(theme).ring, spin]} /> : null}
      <FeelView style={[styles.layer, done]}>
        <CheckMark on color={theme.colors.textSecondary} />
      </FeelView>
      <FeelView style={[styles.layer, failed]}>
        <CloseMark color={theme.colors.danger} />
      </FeelView>
    </View>
  );
};
