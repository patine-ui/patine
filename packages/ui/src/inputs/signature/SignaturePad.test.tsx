import { StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { SignaturePad } from './SignaturePad';

// The pad reads the raw touches, which Gesture Handler's own test helper doesn't send.
const draw = ([down, ...moves]: [number, number][]) => {
  const { handlers } = getByGestureTestId('pen') as unknown as { handlers: Record<string, (...args: unknown[]) => void> };
  const touch = ([x, y]: number[]) => ({
    allTouches: [{ x, y }],
    numberOfTouches: 1,
  });
  handlers.onTouchesDown?.(touch(down as number[]), { begin: jest.fn(), activate: jest.fn() });
  for (const move of moves) handlers.onTouchesMove?.(touch(move));
  handlers.onFinalize?.();
};

describe('SignaturePad', () => {
  afterEach(() => jest.restoreAllMocks());

  it('commits a stroke when the pen lifts, and clears from its button and the screen-reader action', async () => {
    const onValueChange = jest.fn();
    const onBegin = jest.fn();
    await render(<SignaturePad onValueChange={onValueChange} onBegin={onBegin} />);
    const pad = screen.getByLabelText('Signature');
    expect(pad.props['aria-valuetext']).toBe('Empty');
    expect(screen.getByText('Sign here')).toBeTruthy();
    await act(() =>
      draw([
        [10, 20],
        [40, 20],
        [40.5, 20],
      ])
    );
    expect(onBegin).toHaveBeenCalled();
    expect(onValueChange).toHaveBeenLastCalledWith([
      [
        { x: 10, y: 20 },
        { x: 40, y: 20 },
      ],
    ]);
    expect(screen.getByLabelText('Signature').props['aria-valuetext']).toBe('Signed');
    await fireEvent(screen.getByLabelText('Signature'), 'accessibilityAction', { nativeEvent: { actionName: 'clear' } });
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it('shows a controlled value without reporting it, and draws nothing when disabled', async () => {
    const onValueChange = jest.fn();
    await render(<SignaturePad disabled value={[[{ x: 1, y: 1 }]]} onValueChange={onValueChange} />);
    expect(screen.queryByText('Sign here')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    expect(getByGestureTestId('pen').config.enabled).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('clears from the Clear button', async () => {
    const onValueChange = jest.fn();
    await render(<SignaturePad defaultValue={[[{ x: 1, y: 1 }]]} onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange).toHaveBeenCalledWith([]);
    expect(screen.getByText('Sign here')).toBeTruthy();
  });

  it('keeps its buttons off the drawing: a row of their own that is there from the start', async () => {
    await render(<SignaturePad testID="pad" />);
    const drawing = screen.getByTestId('pad-canvas').parent;
    for (const name of ['Undo', 'Clear']) {
      const button = screen.getByRole('button', { name });
      expect(button).toBeDisabled();
      for (let at = button.parent; at; at = at.parent) {
        expect(at).not.toBe(drawing);
        expect(StyleSheet.flatten(at.props.style)?.position).not.toBe('absolute');
      }
    }
  });

  it('keeps the row, and stops it, when it is disabled after signing', async () => {
    const signed = [[{ x: 1, y: 1 }]];
    const { rerender } = await render(<SignaturePad value={signed} />);
    await rerender(<SignaturePad value={signed} disabled />);
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
  });

  it('takes back the last stroke only', async () => {
    const onValueChange = jest.fn();
    const first = [{ x: 1, y: 1 }];
    await render(<SignaturePad defaultValue={[first, [{ x: 9, y: 9 }]]} onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(onValueChange).toHaveBeenLastCalledWith([first]);
    await fireEvent(screen.getByLabelText('Signature'), 'accessibilityAction', { nativeEvent: { actionName: 'undo' } });
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });
});
