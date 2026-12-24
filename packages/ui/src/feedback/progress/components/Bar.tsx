import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import type { Theme } from '@/core/theme/theme.types';
import type { useBar } from '@/feedback/progress/hooks/useBar';
import { PROGRESS_LOOK } from '@/feedback/progress/progress.constants';
import { styles, themed } from '@/feedback/progress/progress.styles';
import type { ProgressProps } from '@/feedback/progress/progress.types';
import { getBarShape } from '@/feedback/progress/progress.utils';
import { Danger } from './Danger';

interface BarProps extends Omit<ViewProps, 'style'> {
  bar: ReturnType<typeof useBar>;
  height: number | undefined;
  theme: Theme;
  style?: StyleProp<ViewStyle>;
  indicator: NonNullable<ProgressProps['styles']>['indicator'];
}

/** The track, and the ink in it: a window whose round start is the ink's back, and a fill whose round end is its front. */
export const Bar = ({ bar, height = PROGRESS_LOOK.height, theme, style, indicator, ...rest }: BarProps) => {
  const sheet = themed(theme);
  const shape = getBarShape(height, theme.radius.md);
  return (
    <FeelView {...rest} style={[styles.track, sheet.track, shape, style, bar.knocks]}>
      <FeelView style={[styles.part, shape, bar.window]}>
        <FeelView style={[styles.part, shape, sheet.indicator, indicator, bar.breath, bar.fill]}>
          <Danger on={bar.failed} theme={theme} />
        </FeelView>
      </FeelView>
    </FeelView>
  );
};
