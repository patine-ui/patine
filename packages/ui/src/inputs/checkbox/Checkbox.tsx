import { FeelView } from '@/core/animation/feel';
import { withFeel } from '@/core/animation/feel.utils';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { ChoiceRow } from '@/core/components/ChoiceRow';
import { CONTROL_POSITION } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import type { CheckedState } from '@/core/core.types';
import { useControllableState } from '@/core/hooks/useControllableState';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { BOX_FEEL, MIXED } from './checkbox.constants';
import { styles, themed } from './checkbox.styles';
import type { CheckboxProps } from './checkbox.types';
import { nextChecked } from './checkbox.utils';

/** A checkbox with an optional label; the whole row toggles it. Controlled with `checked` + `onCheckedChange`, or uncontrolled with `defaultChecked`. */
export const Checkbox = ({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  theme: themeProp,
  controlPosition = CONTROL_POSITION.start,
  styles: slots,
  ...rest
}: CheckboxProps) => {
  const theme = useTheme(themeProp);
  const [checked, setChecked, , reset] = useControllableState<CheckedState>(checkedProp, defaultChecked, (next) =>
    onCheckedChange?.(next === true)
  );
  const on = checked !== false;
  const feel = usePressFeel(theme, !!rest.disabled);
  const lifted = useLiftStyle(feel, BOX_FEEL);
  const warmed = useGlowStyle(feel.hover, { or: feel.held });
  const popped = useSpringPop(on, theme.motion.springs.bounce);
  const sheet = themed(theme);

  return (
    <ThemeScope theme={themeProp}>
      <ChoiceRow
        theme={theme}
        role="checkbox"
        tint={false}
        checked={checked}
        feedback={nextChecked(checked) ? 'on' : 'off'}
        controlAtEnd={controlPosition === CONTROL_POSITION.end}
        onPress={() => setChecked(nextChecked(checked))}
        onReset={reset}
        control={
          <FeelView aria-hidden style={[styles.box, sheet.box, slots?.box, lifted]}>
            <FeelView style={[styles.layer, styles.warm, sheet.warm, warmed]} />
            {/* The fill and mark spring in and out rather than snap. */}
            <FeelView style={[styles.layer, cs.ltr, sheet.fill, popped]}>
              <View style={checked === MIXED ? [styles.dash, sheet.dash] : [styles.check, sheet.check]} />
            </FeelView>
          </FeelView>
        }
        labelStyle={slots?.label}
        {...rest}
        {...withFeel(feel, rest)}
      />
    </ThemeScope>
  );
};
