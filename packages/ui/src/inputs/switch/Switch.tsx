import { FeelView, useGlowStyle, usePressFeel, useSlideStyle, useSpringTo, withFeel } from '@/core/animation';
import { ChoiceRow } from '@/core/components/ChoiceRow';
import { CONTROL_POSITION } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection } from '@/core/theme/ThemeProvider';
import { ThumbBusy } from './components/ThumbBusy';
import { SWITCH_DESIGN, SWITCH_OUTLINE_WIDTH, THUMB_FEEL } from './switch.constants';
import { styles, themed } from './switch.styles';
import type { SwitchProps } from './switch.types';
import { getThumbMotion } from './switch.utils';

/**
 * An on/off switch drawn in the active design, with an optional label; the whole row flips it. The thumb slides on a
 * spring, leans the way it would go under a mouse and stretches while held (opacity and transform only). While `loading`, a spinner turns in the thumb and
 * presses are ignored.
 */
export const Switch = ({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  loading = false,
  controlPosition = CONTROL_POSITION.end,
  theme: themeProp,
  design,
  styles: slots,
  ...rest
}: SwitchProps) => {
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const [checked, setChecked] = useControllableState(checkedProp, defaultChecked, onCheckedChange);
  const progress = useSpringTo(checked ? 1 : 0, theme.motion.springs.snap);
  const look = SWITCH_DESIGN[theme.design];
  const thumb = getThumbMotion(look);
  // Transforms don't flip with the layout, so in right to left the thumb slides the other way.
  const toEnd = useDirection() === 'rtl' ? -1 : 1;
  const sheet = themed(theme);
  const border = look.outlinedOff ? SWITCH_OUTLINE_WIDTH : 0;
  const feel = usePressFeel(theme, !!rest.disabled || loading);
  const fade = useGlowStyle(progress);
  const slide = useSlideStyle(progress, feel, {
    from: toEnd * (thumb.x.off - border),
    to: toEnd * (thumb.x.on - border),
    scaleFrom: thumb.scaleOff,
    ...THUMB_FEEL,
  });

  return (
    <ThemeScope theme={themeOverride}>
      <ChoiceRow
        theme={theme}
        role="switch"
        tint={false}
        checked={checked}
        controlAtEnd={controlPosition === CONTROL_POSITION.end}
        aria-busy={loading}
        onPress={loading ? undefined : () => setChecked(!checked)}
        control={
          <View aria-hidden style={[styles.track, sheet.track]}>
            <FeelView style={[styles.fill, sheet.on, fade]} />
            <FeelView style={[styles.thumb, sheet.thumb, slide]}>
              {/* The thumb takes the accent's ink as it arrives, rather than switching at once */}
              <FeelView style={[styles.fill, sheet.thumbOn, fade]} />
              {loading ? <ThumbBusy checked={checked} sheet={sheet} /> : null}
            </FeelView>
          </View>
        }
        labelStyle={slots?.label}
        {...rest}
        {...withFeel(feel, rest)}
      />
    </ThemeScope>
  );
};
