import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { withFeel } from '@/core/animation/feel.utils';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSlideStyle } from '@/core/animation/hooks/useSlideStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { ChoiceRow } from '@/core/components/ChoiceRow';
import { CONTROL_POSITION } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { ThumbBusy } from './components/ThumbBusy';
import { useThumbDrag } from './hooks/useThumbDrag';
import { SWITCH_LOOK, THUMB_FEEL } from './switch.constants';
import { styles, themed } from './switch.styles';
import type { SwitchProps } from './switch.types';
import { getThumbTravel } from './switch.utils';

/**
 * An on/off switch, with an optional label; the whole row flips it. The thumb slides on a
 * spring, follows a finger that drags it, leans the way it would go under a mouse and stretches while held (opacity and transform only). While `loading`, a spinner turns in the thumb and
 * presses are ignored.
 */
export const Switch = ({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  loading = false,
  controlPosition = CONTROL_POSITION.end,
  theme: themeProp,
  styles: slots,
  ...rest
}: SwitchProps) => {
  const theme = useTheme(themeProp);
  const [checked, setChecked, , reset] = useControllableState(checkedProp, defaultChecked, onCheckedChange);
  const progress = useSpringTo(checked ? 1 : 0, theme.motion.springs.snap);
  const travel = getThumbTravel(SWITCH_LOOK);
  // Transforms don't flip with the layout, so in right to left the thumb slides the other way.
  const toEnd = useDirection() === 'rtl' ? -1 : 1;
  const sheet = themed(theme);
  const feel = usePressFeel(theme, !!rest.disabled || loading);
  const fade = useGlowStyle(progress);
  const slide = useSlideStyle(progress, feel, {
    from: toEnd * travel.off,
    to: toEnd * travel.on,
    ...THUMB_FEEL,
  });

  const drag = useThumbDrag({
    progress,
    checked,
    enabled: !rest.disabled && !loading,
    travel: toEnd * (travel.on - travel.off),
    spring: theme.motion.springs.snap,
    onCheckedChange: setChecked,
  });

  return (
    <ThemeScope theme={themeProp}>
      <ChoiceRow
        theme={theme}
        role="switch"
        tint={false}
        checked={checked}
        controlAtEnd={controlPosition === CONTROL_POSITION.end}
        aria-busy={loading}
        feedback={checked ? 'off' : 'on'}
        onPress={loading ? undefined : () => setChecked(!checked)}
        onReset={reset}
        control={
          <DragRoot style={styles.root}>
            <DragArea gesture={drag.gesture} touchAction="pan-y">
              <View ref={drag.node} aria-hidden style={[styles.track, sheet.track]}>
                <FeelView style={[styles.fill, sheet.on, fade]} />
                <FeelView style={[styles.thumb, sheet.thumb, slide]}>
                  {/* The thumb takes the accent's ink as it arrives, rather than switching at once */}
                  <FeelView style={[styles.fill, sheet.thumbOn, fade]} />
                  {loading ? <ThumbBusy checked={checked} /> : null}
                </FeelView>
              </View>
            </DragArea>
          </DragRoot>
        }
        labelStyle={slots?.label}
        {...rest}
        {...withFeel(feel, rest)}
      />
    </ThemeScope>
  );
};
