import { Animated, Keyboard } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { useKeyboardHeight } from './useKeyboardHeight';

type Listener = (event?: unknown) => void;
const read = (value: unknown) => (value as { __getValue: () => number }).__getValue();

describe('useKeyboardHeight', () => {
  const on: Record<string, Listener> = {};
  // The view ends 50pt above the window's foot (800), as over a tab bar.
  const view = { current: { measureInWindow: (cb: (...box: number[]) => void) => cb(0, 100, 390, 650) } } as never;
  const open = { endCoordinates: { screenX: 0, screenY: 500, width: 390, height: 300 } };

  beforeEach(() => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(undefined);
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, listener: Listener) => {
      on[name] = listener;
      return { remove: jest.fn() };
    }) as never);
  });
  afterEach(() => jest.restoreAllMocks());

  it('says how much of the view the keyboard covers, not how tall the keyboard is', async () => {
    const onChange = jest.fn();
    await renderHook(() => useKeyboardHeight({ view, onChange }));
    await act(async () => on.keyboardWillShow?.(open));
    expect(onChange).toHaveBeenLastCalledWith(250);
    await act(async () => on.keyboardWillHide?.());
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('follows the app’s own value, once the keyboard is past what sits under the view', async () => {
    const height = new Animated.Value(0);
    const { result } = await renderHook(() => useKeyboardHeight({ view, onChange: () => {}, height }));
    await act(async () => on.keyboardWillShow?.(open));
    height.setValue(-30);
    expect(read(result.current)).toBe(0);
    height.setValue(-300);
    expect(read(result.current)).toBe(250);
  });
});
