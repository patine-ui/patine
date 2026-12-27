import type { SlotStyles, Theme } from '@/core';
import { SLIDER_SEGMENTS } from '@/pickers/color/color.constants';
import type { ColorLabels, ColorPickerSlot, ColorPickerState } from '@/pickers/color/color.types';
import { degrees, getAlphaTrack, getHueTrack, percent, pureHue } from '@/pickers/color/color.utils';
import { ColorSlider } from './ColorSlider';

interface ChannelSliderProps {
  picker: ColorPickerState;
  labels: ColorLabels;
  theme: Theme;
  slots?: SlotStyles<ColorPickerSlot>;
  testID?: string;
}

const HUE_TRACK = getHueTrack(SLIDER_SEGMENTS);

const id = (testID: string | undefined, part: string) => (testID ? `${testID}-${part}` : undefined);

export const HueSlider = ({ picker, labels, theme, slots, testID }: ChannelSliderProps) => (
  <ColorSlider
    label={labels.hue}
    value={picker.hsv.hue}
    onValueChange={(hue) => picker.setHsv({ hue })}
    colors={HUE_TRACK}
    thumbColor={pureHue(picker.hsv.hue)}
    valueText={degrees(picker.hsv.hue)}
    theme={theme}
    slots={slots}
    testID={id(testID, 'hue')}
  />
);

export const AlphaSlider = ({ picker, labels, theme, slots, testID }: ChannelSliderProps) => (
  <ColorSlider
    label={labels.opacity}
    value={picker.alpha}
    onValueChange={picker.setAlpha}
    colors={getAlphaTrack(picker.rgb, SLIDER_SEGMENTS)}
    thumbColor={picker.rgb}
    valueText={percent(picker.alpha)}
    checkered
    theme={theme}
    slots={slots}
    testID={id(testID, 'opacity')}
  />
);
