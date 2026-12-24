import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { ACTION_HIT_SLOP } from '@/inputs/textfield/textfield.constants';
import { styles, themed } from '@/inputs/textfield/textfield.styles';
import type { FieldButtonProps } from '@/inputs/textfield/textfield.types';

/** A word to press inside the field: the password's Show or Hide. Its touch area reaches 44pt. */
export const FieldButton = ({ label, spokenLabel, onPress, theme, style }: FieldButtonProps) => (
  <Touchable theme={theme} hitSlop={ACTION_HIT_SLOP} onPress={onPress} role="button" aria-label={spokenLabel} style={themed(theme).button}>
    <Text size="sm" weight="medium" color="primaryText" style={[styles.action, style]}>
      {label}
    </Text>
  </Touchable>
);
