import { memo } from 'react';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { FeelView } from '@/core/animation/feel';
import { KNOB_SIZE } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { clamp01 } from '@/core/utils/track.utils';
import { COLOR_LOOK, COLOR_STEP } from '@/pickers/color/color.constants';
import { knobStyles, styles, themed } from '@/pickers/color/color.styles';
import type { ColorSliderProps } from '@/pickers/color/color.types';
import { getCenteredTop, getRailBox, roundOf, toSlices } from '@/pickers/color/color.utils';
import { useColorThumb } from '@/pickers/color/hooks/useColorThumb';
import { Checkerboard } from './Checkerboard';

const INSET = KNOB_SIZE / 2;

/** The gradient, drawn again for other colours only. */
const Slices = memo(({ colors }: Pick<ColorSliderProps, 'colors'>) =>
  toSlices(colors).map(({ key, color }) => <View key={key} style={[styles.fill, fillOf(color)]} />)
);

/** A slider over its own gradient, drawn as slices of solid colour; 44pt to touch however thin the track. */
export const ColorSlider = ({
  label,
  value,
  onValueChange,
  colors,
  thumbColor,
  valueText,
  checkered = false,
  theme,
  slots,
  testID,
}: ColorSliderProps) => {
  const thumb = useColorThumb({ x: value, onMove: (at) => onValueChange(at), insetX: INSET, theme });
  const { trackHeight } = COLOR_LOOK;
  return (
    <View
      style={[styles.slider, slots?.slider]}
      {...thumb.trackProps}
      {...adjustableProps({
        label,
        valueText,
        onStep: (direction) => onValueChange(clamp01(value + direction * COLOR_STEP)),
        onMin: () => onValueChange(0),
        onMax: () => onValueChange(1),
      })}
      testID={testID}
    >
      <View pointerEvents="none" style={[styles.rail, cs.ltr, getRailBox(trackHeight, INSET)]}>
        <View style={[styles.track, roundOf(trackHeight / 2)]}>
          {checkered ? <Checkerboard /> : null}
          <Slices colors={colors} />
        </View>
        <FeelView
          style={[
            styles.sliderThumb,
            knobStyles(theme).ring,
            getCenteredTop(trackHeight, KNOB_SIZE),
            fillOf(thumbColor),
            themed(theme).shadow,
            slots?.sliderThumb,
            thumb.style,
          ]}
        />
      </View>
    </View>
  );
};
