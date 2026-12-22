import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { usePop } from '@/core/animation/hooks/usePop';
import { ChoiceRow } from '@/core/components/ChoiceRow';
import { CHECK_MARK } from '@/core/core.constants';
import { AnimatedText, AnimatedView, View } from '@/core/primitives/View';
import { useRadioGroup } from './RadioGroupContext';
import { RADIO_DESIGN, RADIO_INDICATOR, RADIO_VARIANT } from './radio.constants';
import { styles, themed } from './radio.styles';
import type { RadioGroupItemProps } from './radio.types';

/** One option of a RadioGroup. Tab stops once, at the selected item or the first; arrow keys move and select. */
export const RadioGroupItem = ({ value, disabled: disabledProp = false, style, styles: slots, ...rest }: RadioGroupItemProps) => {
  const group = useRadioGroup();
  const disabled = group.disabled || disabledProp;
  const { ref, itemProps } = useRovingItem(group.roving, value, disabled, ROVING_AXIS.both, rest);
  const selected = group.value === value;
  const pop = usePop(selected);
  const { theme } = group;
  const look = RADIO_DESIGN[theme.design];
  const sheet = themed(theme);

  const control =
    look.indicator === RADIO_INDICATOR.check ? (
      <View aria-hidden style={sheet.checkSlot}>
        <AnimatedText style={[styles.check, sheet.check, pop]}>{CHECK_MARK}</AnimatedText>
      </View>
    ) : (
      <View aria-hidden style={[styles.circle, sheet.circle, selected ? sheet.on : group.invalid ? sheet.invalid : sheet.off]}>
        <AnimatedView style={[sheet.dot, pop]} />
      </View>
    );

  const card = group.variant === RADIO_VARIANT.card && [
    sheet.card,
    group.horizontal && styles.share,
    selected ? sheet.cardOn : group.invalid && sheet.invalid,
  ];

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
      {...rest}
      ref={ref}
      {...itemProps}
      style={[card, style]}
    />
  );
};
