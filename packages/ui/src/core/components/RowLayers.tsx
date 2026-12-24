import type { SharedValue } from 'react-native-reanimated';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { softRow } from './softRow.styles';

interface GroundProps {
  theme: Theme;
  hover: SharedValue<number>;
  held: SharedValue<number>;
}

/** What a row a hand can take stands on, once a mouse is over it or a finger on it. */
export const RowGround = ({ theme, hover, held }: GroundProps) => {
  const shown = useGlowStyle(hover, { or: held });
  return <FeelView pointerEvents="none" style={[cs.fill, softRow(theme).ground, shown]} />;
};

interface FaceProps {
  theme: Theme;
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
export const RowRing = ({ theme }: { theme: Theme }) => <View pointerEvents="none" style={[cs.fill, softRow(theme).ring]} />;
