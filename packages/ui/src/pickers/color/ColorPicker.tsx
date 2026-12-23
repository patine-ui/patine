import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { useHydrated } from '@/core/hooks/useHydrated';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { DEFAULT_COLORS } from './color.constants';
import { styles } from './color.styles';
import type { ColorPickerProps } from './color.types';
import { getDefaultCopy, resolveColorLabels } from './color.utils';
import { ColorLayout } from './components/ColorLayout';
import { SwatchesOnly } from './components/SwatchesOnly';
import { useColorPicker } from './hooks/useColorPicker';

/**
 * A colour: a square of saturation and brightness, hue and opacity sliders, the hex code to type or copy, and your swatches;
 * with `showCustom={false}`, only the swatches.
 */
export const ColorPicker = ({
  value,
  defaultValue,
  onValueChange,
  colors = DEFAULT_COLORS,
  showCustom = true,
  showAlpha = false,
  onCopy,
  labels,
  style,
  styles: slots,
  theme: themeProp,
  testID,
}: ColorPickerProps) => {
  const words = useLabels();
  const hydrated = useHydrated();
  const theme = useTheme(themeProp);
  const picker = useColorPicker({ value, defaultValue, onValueChange, showAlpha });
  const Layout = showCustom ? ColorLayout : SwatchesOnly;
  return (
    <ThemeScope theme={themeProp}>
      <View style={[styles.column, style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
        <Layout
          picker={picker}
          colors={colors}
          showAlpha={showAlpha}
          copy={onCopy ?? (hydrated ? getDefaultCopy() : null)}
          labels={resolveColorLabels(labels, words.color)}
          theme={theme}
          slots={slots}
          testID={testID}
        />
      </View>
    </ThemeScope>
  );
};
