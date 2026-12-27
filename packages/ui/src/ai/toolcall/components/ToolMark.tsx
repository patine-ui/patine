import { TOOL_LOOK, TOOL_STATUS } from '@/ai/toolcall/toolcall.constants';
import { styles } from '@/ai/toolcall/toolcall.styles';
import type { ToolStatus } from '@/ai/toolcall/toolcall.types';
import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { CloseMark } from '@/core/components/CloseMark';
import { SpinRing } from '@/core/components/SpinRing';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';

/** How a call stands: the library's spinner, then a check or a cross that springs into its place. */
export const ToolMark = ({ status }: { status: ToolStatus }) => {
  const theme = useTheme();
  const running = status === TOOL_STATUS.running;
  const { snap } = theme.motion.springs;
  const done = useSpringPop(status === TOOL_STATUS.done, snap);
  const failed = useSpringPop(status === TOOL_STATUS.error, snap);
  return (
    <View aria-hidden style={styles.mark}>
      <SpinRing size={TOOL_LOOK.mark} color={theme.colors.primary} active={running} />
      <FeelView style={[styles.layer, done]}>
        <CheckMark on color={theme.colors.textSecondary} />
      </FeelView>
      <FeelView style={[styles.layer, failed]}>
        <CloseMark color={theme.colors.danger} />
      </FeelView>
    </View>
  );
};
