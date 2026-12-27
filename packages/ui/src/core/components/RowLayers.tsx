import type { ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { softRow } from './softRow.styles';

interface RowLook {
  theme: Theme;
  /** The row's own corners, where they aren't the theme's */
  corner?: ViewStyle | null;
}

interface GroundProps extends RowLook {
  hover: SharedValue<number>;
  held: SharedValue<number>;
}

/** What a row a hand can take stands on, once a mouse is over it or a finger on it. */
export const RowGround = ({ theme, corner, hover, held }: GroundProps) => {
  const shown = useGlowStyle(hover, { or: held });
  return <FeelView pointerEvents="none" style={[cs.fill, softRow(theme).ground, corner, shown]} />;
};

interface FaceProps extends RowLook {
  /** 0 in its list, 1 off it */
  up: SharedValue<number>;
  /** With a shadow, for a row that is in the air */
  floats?: boolean;
}

/** The face of a row that has come off its list. */
export const RowFace = ({ theme, up, floats = false }: FaceProps) => {
  const sheet = softRow(theme);
  // Solid well before the spring is home.
  const shown = useGlowStyle(up, { to: 1.6 });
  return <FeelView pointerEvents="none" style={[cs.fill, sheet.face, floats && sheet.floats, shown]} />;
};

/** The keyboard has this row: a ring inside its edge, so no list clips it. */
export const RowRing = ({ theme, corner }: RowLook) => <View pointerEvents="none" style={[cs.fill, softRow(theme).ring, corner]} />;
