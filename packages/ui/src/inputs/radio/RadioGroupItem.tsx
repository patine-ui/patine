import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { FeelView, useGlowStyle, useLiftStyle, usePressFeel, useSpringPop, withFeel } from '@/core/animation';
import { ChoiceRow } from '@/core/components/ChoiceRow';
import { CHECK_MARK } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useRadioGroup } from './RadioGroupContext';
import { CIRCLE_FEEL, RADIO_DESIGN, RADIO_INDICATOR, RADIO_VARIANT } from './radio.constants';
import { styles, themed } from './radio.styles';
import type { RadioGroupItemProps } from './radio.types';

/** One option of a RadioGroup. Tab stops once, at the selected item or the first; arrow keys move and select. */
export const RadioGroupItem = ({ value, disabled: disabledProp = false, style, styles: slots, ...rest }: RadioGroupItemProps) => {
  const group = useRadioGroup();
  const disabled = group.disabled || disabledProp;
  const { ref, itemProps } = useRovingItem(group.roving, value, disabled, ROVING_AXIS.both, rest);
  const selected = group.value === value;
  const { theme } = group;
  const feel = usePressFeel(theme, disabled);
  const lifted = useLiftStyle(feel, CIRCLE_FEEL);
  const warmed = useGlowStyle(feel.hover, { or: feel.held });
  const popped = useSpringPop(selected, theme.motion.springs.bounce);
  const look = RADIO_DESIGN[theme.design];
  const sheet = themed(theme);

  const control =
    look.indicator === RADIO_INDICATOR.check ? (
      <View aria-hidden style={sheet.checkSlot}>
        <FeelView style={popped}>
          <Text style={[styles.check, sheet.check]}>{CHECK_MARK}</Text>
        </FeelView>
      </View>
    ) : (
      <FeelView aria-hidden style={[styles.circle, sheet.circle, group.invalid && !selected ? sheet.invalid : sheet.off, lifted]}>
        <FeelView style={[styles.layer, sheet.layer, sheet.warm, warmed]} />
        {/* The disc and its dot spring in and out rather than snap. */}
        <FeelView style={[styles.layer, sheet.layer, sheet.fill, popped]}>
          <View style={sheet.dot} />
        </FeelView>
      </FeelView>
    );

  const boxed = group.variant === RADIO_VARIANT.card;
  const card = boxed && [sheet.card, group.horizontal && styles.share, selected ? sheet.cardOn : group.invalid && sheet.invalid];

  return (
    <ChoiceRow
      theme={theme}
      role="radio"
      checked={selected}
      disabled={disabled}
      controlAtEnd={look.indicator === RADIO_INDICATOR.check}
      control={control}
      onPress={() => group.select(value)}
      labelStyle={slots?.label}
      // The circle answers for a plain row; a card is the thing itself, so it rises.
      tint={boxed}
      pressFeel={boxed}
      {...rest}
      {...withFeel(feel, rest)}
      ref={ref}
      {...itemProps}
      style={[card, style]}
    />
  );
};
