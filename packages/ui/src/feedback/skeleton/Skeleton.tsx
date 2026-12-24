import { FeelView } from '@/core/animation/feel';
import { usePulseStyle } from '@/core/animation/hooks/usePulseStyle';
import { useTheme } from '@/core/theme/ThemeProvider';
import { SKELETON_LOOK } from './skeleton.constants';
import { themed } from './skeleton.styles';
import type { SkeletonProps } from './skeleton.types';
import { getBoneShape } from './skeleton.utils';

/**
 * A placeholder shaped like the content that's loading, breathing gently (still when the OS asks to reduce motion).
 * Hidden from screen readers: mark the region that's loading with `aria-busy` instead.
 */
export const Skeleton = ({
  width = '100%',
  height = SKELETON_LOOK.height,
  radius = SKELETON_LOOK.radius,
  theme: themeProp,
  style,
  ...rest
}: SkeletonProps) => {
  const theme = useTheme(themeProp);
  const pulse = usePulseStyle();
  return <FeelView aria-hidden style={[getBoneShape(theme, width, height, radius), themed(theme).bone, pulse, style]} {...rest} />;
};
