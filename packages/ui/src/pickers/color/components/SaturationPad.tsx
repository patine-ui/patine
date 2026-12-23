import { memo } from 'react';

import { View } from '@/core/primitives/View';
import { fillOf, opacityOf } from '@/core/utils/style.utils';
import { PAD_SEGMENTS } from '@/pickers/color/color.constants';
import { styles } from '@/pickers/color/color.styles';
import type { ColorLabels, ColorPadProps, ColorPickerState } from '@/pickers/color/color.types';
import { getFade, percent, pureHue } from '@/pickers/color/color.utils';
import { ColorPad } from './ColorPad';

const WHITE_FADE = getFade(PAD_SEGMENTS, 1, 0);
const BLACK_FADE = getFade(PAD_SEGMENTS, 0, 1);

/** White from the start and black from the bottom: strips that never change, so a drag draws none of them again. */
const Fades = memo(() => (
  <>
    <View style={styles.layerRow}>
      {WHITE_FADE.map(({ key, opacity }) => (
        <View key={key} style={[styles.fill, styles.white, opacityOf(opacity)]} />
      ))}
    </View>
    <View style={styles.layerColumn}>
      {BLACK_FADE.map(({ key, opacity }) => (
        <View key={key} style={[styles.fill, styles.black, opacityOf(opacity)]} />
      ))}
    </View>
  </>
));

/** The square: saturation across, brightness up, over the current hue. */
export const SaturationPad = ({
  picker,
  labels,
  ...pad
}: Pick<ColorPadProps, 'height' | 'theme' | 'slots' | 'testID'> & { picker: ColorPickerState; labels: ColorLabels }) => {
  const { hue, saturation, brightness } = picker.hsv;
  return (
    <ColorPad
      {...pad}
      label={labels.saturation}
      x={saturation}
      y={1 - brightness}
      onValueChange={(x, y) => picker.setHsv({ saturation: x, brightness: 1 - y })}
      thumbColor={picker.rgb}
      valueText={`${labels.saturation} ${percent(saturation)}, ${labels.brightness} ${percent(brightness)}`}
      upLabel={`${labels.brightness} +`}
      downLabel={`${labels.brightness} −`}
    >
      <View style={[styles.layer, fillOf(pureHue(hue))]} />
      <Fades />
    </ColorPad>
  );
};
