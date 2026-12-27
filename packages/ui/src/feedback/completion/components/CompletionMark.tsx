import { useRef } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useShake } from '@/core/animation/hooks/useShake';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { COMPLETION_STATUS } from '@/feedback/completion/completion.constants';
import { discOf } from '@/feedback/completion/completion.styles';
import type { CompletionMarkProps } from '@/feedback/completion/completion.types';
import { useCompletion } from '@/feedback/completion/hooks/useCompletion';
import { useCompletionPlan } from '@/feedback/completion/hooks/useCompletionPlan';
import { Core } from './Core';
import { Orbit } from './Orbit';

const ENDS = [COMPLETION_STATUS.success, COMPLETION_STATUS.error] as const;

/** `Completion` in any shape: also inside a `ProgressCircle`, whose own ring is the orbit. */
export const CompletionMark = ({
  status,
  statusLabels,
  shape,
  onDone,
  onLand,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: CompletionMarkProps) => {
  const theme = useTheme(themeProp);
  const { plan, settled, used } = useCompletionPlan(status, shape.ring === 0);
  const knock = useRef<(() => void) | undefined>(undefined);
  const failed = status === COMPLETION_STATUS.error;
  const label = useCompletion({
    status,
    statusLabels,
    onDone,
    after: plan.land,
    onLand: () => {
      if (!failed) knock.current?.();
      onLand?.();
    },
  });
  const shaken = useShake(failed && shape.ring > 0, theme.motion.springs.snap);
  return (
    <View
      accessible={!!label}
      role="img"
      aria-label={label}
      aria-hidden={!label}
      aria-busy={status === COMPLETION_STATUS.pending}
      {...rest}
      style={[cs.center, discOf(shape.side), style]}
    >
      {/* A list of twenty rows shouldn't carry twenty marks nobody has seen yet. */}
      {used ? (
        <FeelView aria-hidden pointerEvents="none" style={[cs.fill, cs.center, shaken]}>
          {shape.ring > 0 ? (
            <Orbit shape={shape} plan={plan} unlit={failed} settled={settled} theme={theme} knock={knock} style={slots?.ring} />
          ) : null}
          {shape.core > 0
            ? ENDS.map((end) => (
                <Core
                  key={end}
                  end={end}
                  on={status === end}
                  size={shape.core}
                  plan={plan}
                  settled={settled}
                  theme={theme}
                  style={slots?.core}
                />
              ))
            : null}
        </FeelView>
      ) : null}
    </View>
  );
};
