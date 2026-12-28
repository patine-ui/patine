import { StyleSheet } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { cs } from '@/core/core.styles';
import type { TouchFeedbackProps } from '@/core/core.types';
import { shapeOf } from '@/core/utils/touch.utils';
import { styles as primStyles, themed } from './primitives.styles';
import { View } from './View';

/**
 * The hover tint and press dim, drawn behind the content of the view it's placed in. Each one fades rather than snaps.
 * Nothing is drawn until the first touch or hover: most pressables on a screen never get one.
 */
export const TouchFeedback = ({ touched, ...layers }: TouchFeedbackProps) => (touched ? <Layers {...layers} /> : null);

const Layers = ({ hover, press, theme, shape, feedbackColor }: Omit<TouchFeedbackProps, 'touched'>) => {
  const sheet = themed(theme);
  // A feedback color paints both layers in one color and fades the whole layer to its strength instead.
  const fill = feedbackColor ? { backgroundColor: feedbackColor } : null;
  const hoverFade = useGlowStyle(hover);
  const pressFade = useGlowStyle(press);
  const box = shapeOf(StyleSheet.flatten(shape) ?? undefined);
  return (
    <View pointerEvents="none" style={[cs.fill, cs.clip, box]}>
      <View style={[cs.fill, fill && primStyles.tintHover]}>
        <FeelView style={[cs.fill, sheet.hover, fill, hoverFade]} />
      </View>
      <View style={[cs.fill, fill && primStyles.tintPress]}>
        <FeelView style={[cs.fill, sheet.press, fill, pressFade]} />
      </View>
    </View>
  );
};
