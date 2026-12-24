import { View } from '@/core/primitives/View';
import { fillOf } from '@/core/utils/style.utils';
import { PAD_BLACK, PAD_SEGMENTS, PAD_WHITE } from '@/pickers/color/color.constants';
import { styles } from '@/pickers/color/color.styles';
import type { ColorLabels, ColorPadProps, ColorPickerState } from '@/pickers/color/color.types';
import { getAlphaTrack, percent, pureHue } from '@/pickers/color/color.utils';
import { ColorPad } from './ColorPad';
import { Gradient } from './Gradient';

const WHITE_FADE = getAlphaTrack(PAD_WHITE, PAD_SEGMENTS).reverse();
const BLACK_FADE = getAlphaTrack(PAD_BLACK, PAD_SEGMENTS);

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
      {/* White from the start and black from the bottom. They never change, so a drag draws neither again */}
      <Gradient colors={WHITE_FADE} />
      <Gradient colors={BLACK_FADE} down />
    </ColorPad>
  );
};
