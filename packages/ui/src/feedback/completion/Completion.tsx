import { StatusMark } from '@/actions/button/components/StatusMark';
import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { SpinRing } from '@/core/components/SpinRing';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { COMPLETION_STATUS } from './completion.constants';
import { styles, themed } from './completion.styles';
import type { CompletionProps } from './completion.types';
import { useCompletion } from './hooks/useCompletion';

/**
 * The moment a task ends, on its own: a spinner that turns into a disc with a check drawn on it, or a cross. The same mark
 * as a Button's `status`, for a payment, an upload or a whole screen. The end is announced.
 */
export const Completion = ({ status, statusLabels, size = 'md', onDone, theme: themeProp, style, ...rest }: CompletionProps) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const label = useCompletion({ status, statusLabels, onDone });
  const { bounce } = theme.motion.springs;
  const success = status === COMPLETION_STATUS.success;
  const failed = status === COMPLETION_STATUS.error;
  const pending = status === COMPLETION_STATUS.pending;
  const succeeded = useSpringPop(success, bounce);
  const errored = useSpringPop(failed, bounce);
  const disc = [cs.fill, cs.center, styles[`box_${size}`]];
  return (
    <View
      accessible={!!label}
      role="img"
      aria-label={label}
      aria-hidden={!label}
      aria-busy={pending}
      {...rest}
      style={[cs.center, styles[`box_${size}`], style]}
    >
      {pending ? <SpinRing size={size === 'sm' ? 20 : 36} color={theme.colors.text} /> : null}
      <FeelView aria-hidden pointerEvents="none" style={[disc, sheet.success, succeeded]}>
        <View style={styles[`mark_${size}`]}>
          <StatusMark mark="success" on={success} color={theme.colors.onPrimary} />
        </View>
      </FeelView>
      <FeelView aria-hidden pointerEvents="none" style={[disc, sheet.error, errored]}>
        <View style={styles[`mark_${size}`]}>
          <StatusMark mark="error" on={failed} color={theme.colors.onDanger} />
        </View>
      </FeelView>
    </View>
  );
};
