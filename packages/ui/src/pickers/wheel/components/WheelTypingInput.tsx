import { Input } from '@/core/primitives/Input';
import { View } from '@/core/primitives/View';
import { useTypingFocus } from '@/pickers/wheel/hooks/useTypingFocus';
import { NUMERIC_KEYBOARD_TYPE } from '@/pickers/wheel/wheel.constants';
import { styles, themed } from '@/pickers/wheel/wheel.styles';
import type { WheelTypingInputProps } from '@/pickers/wheel/wheel.types';
import { getItemHeight } from '@/pickers/wheel/wheel.utils';

export const WheelTypingInput = ({
  value,
  wheelRef,
  numeric,
  itemHeight,
  theme,
  'aria-label': accessibilityLabel,
  onChangeText,
  onDone,
}: WheelTypingInputProps) => {
  const onLeave = useTypingFocus(wheelRef);
  return (
    <>
      <View pointerEvents="none" style={styles.centerOverlay}>
        <View style={[styles.typingRing, getItemHeight(itemHeight), themed(theme).typingRing]} />
      </View>
      <Input
        theme={theme}
        autoFocus
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onDone}
        onBlur={() => {
          onLeave();
          onDone();
        }}
        keyboardType={numeric ? NUMERIC_KEYBOARD_TYPE : 'default'}
        returnKeyType="done"
        autoCorrect={false}
        autoCapitalize="none"
        caretHidden
        style={styles.hiddenInput}
        aria-label={accessibilityLabel}
      />
    </>
  );
};
