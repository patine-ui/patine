import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ColorPicker } from './ColorPicker';

const action = (actionName: string) => ({ nativeEvent: { actionName } });

describe('ColorPicker', () => {
  it('picks one of your swatches', async () => {
    const onValueChange = jest.fn();
    await render(<ColorPicker defaultValue="#2196F3" onValueChange={onValueChange} />);
    expect(screen.getByLabelText('Blue').props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('Teal'));
    expect(onValueChange).toHaveBeenLastCalledWith('#009688');
    expect(screen.getByLabelText('Teal').props.accessibilityState).toMatchObject({ selected: true });
  });

  describe('any colour', () => {
    it('steps the square, keeps the hue through grey, and takes a typed hex code', async () => {
      const onValueChange = jest.fn();
      await render(<ColorPicker defaultValue="#FF0000" onValueChange={onValueChange} testID="color" />);
      await fireEvent(screen.getByTestId('color-hue'), 'accessibilityAction', action('increment'));
      for (let i = 0; i < 40; i++) await fireEvent(screen.getByTestId('color-pad'), 'accessibilityAction', action('decrement'));
      expect(onValueChange).toHaveBeenLastCalledWith('#FFFFFF');
      expect(screen.getByTestId('color-hue').props['aria-valuetext']).toEqual('10°');
      await fireEvent.changeText(screen.getByTestId('color-hex'), 'f80');
      await fireEvent(screen.getByTestId('color-hex'), 'blur');
      expect(onValueChange).toHaveBeenLastCalledWith('#FF8800');
    });

    it('copies the hex code with onCopy, and says so', async () => {
      jest.useFakeTimers();
      const onCopy = jest.fn();
      await render(<ColorPicker value="#E4572E" onCopy={onCopy} testID="color" />);
      await fireEvent.press(screen.getByLabelText('Copy'));
      expect(onCopy).toHaveBeenCalledWith('#E4572E');
      expect(screen.getByLabelText('Copied')).toBeTruthy();
      await act(() => jest.advanceTimersByTime(2000));
      expect(screen.getByLabelText('Copy')).toBeTruthy();
      jest.useRealTimers();
    });

    it('says nothing when the copy was refused', async () => {
      await render(<ColorPicker value="#E4572E" onCopy={() => Promise.reject(new Error('denied'))} testID="color" />);
      await fireEvent.press(screen.getByLabelText('Copy'));
      expect(screen.queryByLabelText('Copied')).toBeNull();
    });

    it('has no copy button on native without onCopy', async () => {
      await render(<ColorPicker value="#E4572E" />);
      expect(screen.queryByLabelText('Copy')).toBeNull();
    });
  });

  it('adds opacity with showAlpha, as two more hex digits', async () => {
    const onValueChange = jest.fn();
    await render(<ColorPicker defaultValue="#FF0000" onValueChange={onValueChange} showAlpha testID="color" />);
    expect(screen.getByTestId('color-opacity').props['aria-valuetext']).toEqual('100%');
    await fireEvent(screen.getByTestId('color-opacity'), 'accessibilityAction', action('decrement'));
    expect(onValueChange.mock.lastCall?.[0]).toMatch(/^#FF0000[0-9A-F]{2}$/);
  });

  it('keeps the colour opaque without showAlpha', async () => {
    await render(<ColorPicker value="#FF000080" testID="color" />);
    expect(screen.getByTestId('color-hex').props.value).toBe('#FF0000');
  });

  it('shows only your swatches without showCustom', async () => {
    await render(<ColorPicker colors={['#111111', '#222222']} showCustom={false} testID="color" />);
    expect(screen.getByLabelText('#111111')).toBeTruthy();
    expect(screen.queryByTestId('color-pad')).toBeNull();
    expect(screen.queryByTestId('color-hex')).toBeNull();
  });
});
