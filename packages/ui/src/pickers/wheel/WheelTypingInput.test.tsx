import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { lightTheme, UNSEEN_INK } from '@/core/theme/theme.constants';
import { WheelTypingInput } from './components/WheelTypingInput';

describe('WheelTypingInput', () => {
  it('stays where a screen reader finds it: neither phone reads a field that is faded out', async () => {
    const nothing = () => undefined;
    await render(
      <WheelTypingInput
        value="7"
        wheelRef={{ current: null }}
        numeric
        itemHeight={40}
        theme={lightTheme}
        aria-label="Hour"
        onChangeText={nothing}
        onDone={nothing}
      />
    );
    const { opacity, color } = StyleSheet.flatten(screen.getByLabelText('Hour').props.style);
    expect(opacity).toBeGreaterThanOrEqual(0.01);
    // Not a wholly clear color either: Android would draw the words in its own.
    expect(color).toBe(UNSEEN_INK);
  });
});
