import { fireEvent, render, screen } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { ClearButton } from './ClearButton';

const button = (shown: boolean, onPress = jest.fn()) => <ClearButton shown={shown} label="Clear" onPress={onPress} theme={lightTheme} />;

describe('ClearButton', () => {
  it('is there only while there is something to clear', async () => {
    const onPress = jest.fn();
    await render(button(false, onPress));
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    await screen.rerender(button(true, onPress));
    await fireEvent.press(screen.getByRole('button', { name: 'Clear' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    await screen.rerender(button(false, onPress));
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });
});
