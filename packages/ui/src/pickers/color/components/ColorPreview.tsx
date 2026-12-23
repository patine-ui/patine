import type { StyleProp, ViewStyle } from 'react-native';

import type { Theme } from '@/core';
import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { styles, themed } from '@/pickers/color/color.styles';
import { Checkerboard } from './Checkerboard';

/** The colour being picked, over checks so its opacity shows. */
export const ColorPreview = ({ color, theme, style }: { color: string; theme: Theme; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.pad, styles.preview, themed(theme).border, style]} aria-hidden>
    <Checkerboard />
    <View style={[styles.layer, fillOf(color)]} />
  </View>
);
