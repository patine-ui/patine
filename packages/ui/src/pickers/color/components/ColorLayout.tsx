import { commonStyles } from '@/core/core.styles';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { COLOR_LOOK, NO_SWATCH } from '@/pickers/color/color.constants';
import { styles, themed } from '@/pickers/color/color.styles';
import type { ColorLayoutProps } from '@/pickers/color/color.types';
import { toSwatchCells } from '@/pickers/color/color.utils';
import { useEyeDropper } from '@/pickers/color/hooks/useEyeDropper';
import { AlphaSlider, HueSlider } from './ChannelSliders';
import { EyedropperIcon } from './ColorIcons';
import { ColorPreview } from './ColorPreview';
import { HexInput } from './HexInput';
import { SaturationPad } from './SaturationPad';
import { SwatchGrid } from './SwatchGrid';

/** The saturation square, the eyedropper and colour beside hue and opacity, the hex code, then your swatches. */
export const ColorLayout = ({ picker, colors, showAlpha, copy, labels, theme, slots, testID }: ColorLayoutProps) => {
  const pick = useEyeDropper(picker.select);
  const shared = { picker, labels, theme, slots, testID };
  return (
    <View style={[styles.column, commonStyles(theme).gapMd]}>
      <SaturationPad {...shared} height={COLOR_LOOK.padHeight} testID={testID ? `${testID}-pad` : undefined} />
      <View style={[styles.row, styles.center, commonStyles(theme).gapMd]}>
        {pick ? (
          <Touchable
            theme={theme}
            pressFeel
            onPress={pick}
            role="button"
            aria-label={labels.eyedropper}
            style={[styles.iconButton, themed(theme).iconButton]}
          >
            <EyedropperIcon color={theme.colors.text} />
          </Touchable>
        ) : null}
        <ColorPreview color={picker.value} theme={theme} style={slots?.preview} />
        <View style={styles.fill}>
          <HueSlider {...shared} />
          {showAlpha ? <AlphaSlider {...shared} /> : null}
        </View>
      </View>
      <HexInput
        value={picker.value}
        label={labels.hex}
        onValueChange={picker.select}
        copy={copy}
        copyLabel={labels.copy}
        copiedLabel={labels.copied}
        theme={theme}
        slots={slots}
        testID={testID ? `${testID}-hex` : undefined}
      />
      {colors.length ? (
        <SwatchGrid
          colors={colors}
          shape={COLOR_LOOK.swatchShape}
          size={COLOR_LOOK.swatchSize}
          selected={toSwatchCells(colors).some(({ value }) => value === picker.rgb) ? picker.rgb : NO_SWATCH}
          onSelect={picker.select}
          theme={theme}
          slots={slots}
        />
      ) : null}
    </View>
  );
};
