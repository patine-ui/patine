import { memo } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { styles } from '@/pickers/color/color.styles';
import type { GradientProps } from '@/pickers/color/color.types';
import { getGradientFill, toSlices } from '@/pickers/color/color.utils';

/**
 * Colours that run into each other, filling the view around it: from left to right, or from the top down. The browser draws
 * it as one fill; a phone draws a slice of solid colour for each. Drawn again for other colours only.
 */
export const Gradient = memo(({ colors, down = false }: GradientProps) => (
  <View style={[down ? styles.layerColumn : styles.layerRow, IS_WEB && getGradientFill(colors, down)]}>
    {IS_WEB ? null : toSlices(colors).map(({ key, color }) => <View key={key} style={[styles.fill, fillOf(color)]} />)}
  </View>
));
