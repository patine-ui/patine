import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { commonStyles } from '@/core/core.styles';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles } from '@/overlays/sheet/sheet.styles';
import type { BodyEdgeProps } from '@/overlays/sheet/sheet.types';

/** The hairline between a sheet's scrolling content and its header or footer, while there is more content past it. */
export const BodyEdge = ({ side, on }: BodyEdgeProps) => (
  <FeelView
    pointerEvents="none"
    style={[
      styles.bodyEdge,
      side === 'top' ? styles.bodyTop : styles.bodyBottom,
      commonStyles(useTheme()).hairline,
      useGlowStyle(useEaseTo(on ? 1 : 0, DURATION.fast)),
    ]}
  />
);
