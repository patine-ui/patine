import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { useHydrated } from '@/core/hooks/useHydrated';
import { View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useLabels } from '@/core/theme/ThemeProvider';
import { COLOR_DISPLAY, COLOR_DISPLAY_DESIGN, DEFAULT_COLORS } from './color.constants';
import { styles } from './color.styles';
import type { ColorPickerProps } from './color.types';
import { getDefaultCopy, resolveColorLabels } from './color.utils';
import { IosColorLayout } from './components/layouts/IosColorLayout';
import { MaterialColorLayout } from './components/layouts/MaterialColorLayout';
import { SwatchesOnly } from './components/layouts/SwatchesOnly';
import { WebColorLayout } from './components/layouts/WebColorLayout';
import { useColorPicker } from './hooks/useColorPicker';

const LAYOUTS = {
  [COLOR_DISPLAY.tabs]: IosColorLayout,
  [COLOR_DISPLAY.swatches]: MaterialColorLayout,
  [COLOR_DISPLAY.spectrum]: WebColorLayout,
};

/** A colour, laid out as each platform does it: iOS's tabs, Google's circles, or the browser's spectrum. */
export const ColorPicker = ({
  value,
  defaultValue,
  onValueChange,
  display,
  colors = DEFAULT_COLORS,
  showCustom = true,
  showAlpha = false,
  onCopy,
  labels,
  style,
  styles: slots,
  theme: themeProp,
  design,
  testID,
}: ColorPickerProps) => {
  const words = useLabels();
  const hydrated = useHydrated();
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const picker = useColorPicker({ value, defaultValue, onValueChange, showAlpha });
  const Layout = showCustom ? LAYOUTS[display ?? COLOR_DISPLAY_DESIGN[theme.design]] : SwatchesOnly;
  return (
    <ThemeScope theme={themeOverride}>
      <View style={[styles.column, style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
        <Layout
          picker={picker}
          colors={colors}
          showCustom={showCustom}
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
