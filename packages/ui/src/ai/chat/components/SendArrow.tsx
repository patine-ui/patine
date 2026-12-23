import { styles, themed } from '@/ai/chat/chat.styles';
import type { Theme } from '@/core';
import { View } from '@/core/primitives/View';

/** The send button's arrow, drawn, so it's the same in every font. */
export const SendArrow = ({ theme }: { theme: Theme }) => (
  <View aria-hidden style={styles.arrow}>
    <View style={[styles.arrowStem, themed(theme).onPrimaryFill]} />
    <View style={[styles.arrowHead, themed(theme).onPrimaryStroke]} />
  </View>
);
