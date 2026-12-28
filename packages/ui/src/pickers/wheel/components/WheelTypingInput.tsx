import { cs } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { useTypingFocus } from '@/pickers/wheel/hooks/useTypingFocus';
import { NUMERIC_KEYBOARD_TYPE } from '@/pickers/wheel/wheel.constants';
import { styles } from '@/pickers/wheel/wheel.styles';
import type { WheelTypingInputProps } from '@/pickers/wheel/wheel.types';
import { BandRing } from './BandRing';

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
      <BandRing itemHeight={itemHeight} theme={theme} />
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
        style={[styles.hiddenInput, cs.unseenField]}
        aria-label={accessibilityLabel}
      />
    </>
  );
};
