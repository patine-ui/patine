import type { StyleProp, ViewStyle } from 'react-native';

import { StatusMark } from '@/actions/button/components/StatusMark';
import { FeelView } from '@/core/animation/feel';
import { useLanding } from '@/core/animation/hooks/useLanding';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { COMPLETION_LOOK } from '@/feedback/completion/completion.constants';
import { discOf, markOf, styles, themed } from '@/feedback/completion/completion.styles';
import type { CompletionPlan } from '@/feedback/completion/completion.types';

interface CoreProps {
  end: 'success' | 'error';
  on: boolean;
  /** Its side, in points */
  size: number;
  plan: CompletionPlan;
  settled: boolean;
  theme: Theme;
  style: StyleProp<ViewStyle>;
}

/** The vivid thing in the middle: it lands with its weight, and the mark is signed on it. A success gives a little; a failure is a thud. */
export const Core = ({ end, on, size, plan, settled, theme, style }: CoreProps) => {
  const { bounce, snap } = theme.motion.springs;
  const landed = useLanding(on, { spring: end === 'success' ? bounce : snap, delay: plan.core, settled });
  return (
    <FeelView style={[styles.part, cs.center, discOf(size), themed(theme)[end], style, landed]}>
      <View style={markOf(size)}>
        <StatusMark mark={end} on={on} color={theme.colors[COMPLETION_LOOK.mark[end]]} delay={plan.mark} settled={settled} />
      </View>
    </FeelView>
  );
};
