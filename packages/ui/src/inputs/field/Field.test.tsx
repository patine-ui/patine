import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '@/core/primitives/Text';
import { NumberField } from './NumberField';
import { Stepper } from './Stepper';

describe('Stepper', () => {
  it('steps up and down within the range, and dims the end it reached', async () => {
    const onValueChange = jest.fn();
    await render(<Stepper defaultValue={1} min={1} max={2} onValueChange={onValueChange} aria-label="Guests" />);
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Increase' }));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    expect(screen.getByLabelText('2', { includeHiddenElements: true })).toBeTruthy();
  });

  it('answers screen-reader adjust actions', async () => {
    const onValueChange = jest.fn();
    await render(<Stepper value={5} onValueChange={onValueChange} aria-label="Quantity" />);
    const control = screen.getByRole('slider', { name: 'Quantity' });
    expect(control.props['aria-valuetext']).toEqual('5');
    await fireEvent(control, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it('carries its number and limits, and is a spin button wherever that can be stepped', async () => {
    await render(<Stepper defaultValue={3} min={1} max={6} formatValue={(v) => `${v} guests`} aria-label="Guests" />);
    expect(screen.getByLabelText('Guests').props).toMatchObject({
      'aria-valuenow': 3,
      'aria-valuemin': 1,
      'aria-valuemax': 6,
      'aria-valuetext': '3 guests',
    });
    jest.isolateModules(() => {
      const { Platform } = require('react-native');
      jest.spyOn(Platform, 'select').mockImplementation((by) => (by as { default?: unknown }).default);
      expect(require('./field.constants').STEPPER_ROLE).toBe('spinbutton');
    });
  });

  it('goes to its ends with Home and End, and steps with the arrows', async () => {
    const onValueChange = jest.fn();
    await render(<Stepper defaultValue={3} min={1} max={6} onValueChange={onValueChange} aria-label="Guests" />);
    for (const key of ['End', 'ArrowDown', 'Home', 'PageUp', 'PageDown']) {
      const event = { nativeEvent: { key }, preventDefault: jest.fn(), stopPropagation: jest.fn() };
      await fireEvent(screen.getByLabelText('Guests'), 'keyDown', event);
    }
    expect(onValueChange.mock.calls).toEqual([[6], [5], [1], [6], [1]]);
  });

  it('turns the − into its last step, and says what that does', async () => {
    const onValueChange = jest.fn();
    const lastStep = { icon: <Text>bin</Text>, label: 'Remove Coffee mug' };
    await render(<Stepper defaultValue={2} min={0} lastStep={lastStep} onValueChange={onValueChange} aria-label="Coffee mugs" />);
    expect(screen.queryByText('bin')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Decrease' }));
    expect(screen.getByText('bin')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Decrease' })).toBeNull();
    expect(screen.getByLabelText('Coffee mugs').props.accessibilityActions).toContainEqual({
      name: 'decrement',
      label: 'Remove Coffee mug',
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Remove Coffee mug' }));
    expect(onValueChange.mock.calls).toEqual([[1], [0]]);
    // At the end there is no step left to name.
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeDisabled();
  });

  it('stops a held − before its last step', async () => {
    jest.useFakeTimers();
    const onValueChange = jest.fn();
    const lastStep = { icon: <Text>bin</Text>, label: 'Remove' };
    await render(<Stepper defaultValue={4} min={0} lastStep={lastStep} onValueChange={onValueChange} />);
    await fireEvent(screen.getByRole('button', { name: 'Decrease' }), 'longPress');
    for (let tick = 0; tick < 10; tick++) await act(() => jest.advanceTimersByTime(100));
    expect(onValueChange.mock.calls).toEqual([[3], [2], [1]]);
    jest.useRealTimers();
  });

  it('hides the value with showValue={false}', async () => {
    await render(<Stepper defaultValue={3} showValue={false} />);
    expect(screen.queryByLabelText('3', { includeHiddenElements: true })).toBeNull();
  });
});

describe('NumberField', () => {
  it('reads typed text on blur, kept within the range', async () => {
    const onValueChange = jest.fn();
    await render(<NumberField label="Age" max={120} onValueChange={onValueChange} />);
    const input = screen.getByLabelText('Age');
    await fireEvent(input, 'focus');
    await fireEvent.changeText(input, '150');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent(input, 'blur');
    expect(onValueChange).toHaveBeenCalledWith(120);
    expect(screen.getByLabelText('Age').props.value).toBe('120');
  });

  it('steps with the buttons and clears to null', async () => {
    const onValueChange = jest.fn();
    await render(<NumberField label="Seats" defaultValue={2} step={2} onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Increase' }));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    const input = screen.getByLabelText('Seats');
    await fireEvent(input, 'focus');
    await fireEvent.changeText(input, '');
    await fireEvent(input, 'submitEditing');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('puts back the last value when the text is not a number, and formats it when not editing', async () => {
    await render(<NumberField label="Price" defaultValue={5} formatValue={(v) => `USD ${v}`} />);
    expect(screen.getByLabelText('Price').props.value).toBe('USD 5');
    await fireEvent(screen.getByLabelText('Price'), 'focus');
    expect(screen.getByLabelText('Price').props.value).toBe('5');
    await fireEvent.changeText(screen.getByLabelText('Price'), 'abc');
    await fireEvent(screen.getByLabelText('Price'), 'blur');
    expect(screen.getByLabelText('Price').props.value).toBe('USD 5');
  });

  it('steps with the arrow keys', async () => {
    const onValueChange = jest.fn();
    await render(<NumberField label="Qty" defaultValue={1} onValueChange={onValueChange} />);
    await fireEvent(screen.getByLabelText('Qty'), 'keyPress', { nativeEvent: { key: 'ArrowUp' }, preventDefault: () => {} });
    expect(onValueChange).toHaveBeenCalledWith(2);
  });

  it('has a spin button’s other keys: a page, and the ends it has', async () => {
    const onValueChange = jest.fn();
    await render(
      <NumberField label="Qty" defaultValue={5} min={1} max={30} onValueChange={onValueChange} formatValue={(v) => `${v} pcs`} />
    );
    const press = (key: string, shiftKey = false) =>
      fireEvent(screen.getByLabelText('Qty'), 'keyPress', { nativeEvent: { key, shiftKey }, preventDefault: () => {} });
    for (const key of ['PageUp', 'PageDown', 'End', 'Home']) await press(key);
    await press('End', true);
    expect(onValueChange.mock.calls).toEqual([[15], [5], [30], [1]]);
    expect(screen.getByLabelText('Qty').props['aria-valuetext']).toBe('1 pcs');
  });

  it('leaves Home and End to the caret with no ends to go to', async () => {
    const preventDefault = jest.fn();
    await render(<NumberField label="Qty" defaultValue={5} />);
    await fireEvent(screen.getByLabelText('Qty'), 'keyPress', { nativeEvent: { key: 'End' }, preventDefault });
    expect(preventDefault).not.toHaveBeenCalled();
  });

  it('reports each keystroke with onValueChanging, and commits with onValueChange only on blur', async () => {
    const onValueChange = jest.fn();
    const onValueChanging = jest.fn();
    await render(<NumberField label="Qty" max={50} onValueChange={onValueChange} onValueChanging={onValueChanging} />);
    const qty = screen.getByLabelText('Qty');
    await fireEvent(qty, 'focus');
    await fireEvent.changeText(qty, '1');
    await fireEvent.changeText(qty, '12');
    await fireEvent.changeText(qty, '120');
    await fireEvent.changeText(qty, '');
    expect(onValueChanging.mock.calls).toEqual([[1], [12], [50], [null]]);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
