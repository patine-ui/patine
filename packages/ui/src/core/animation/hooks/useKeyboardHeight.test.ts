import { Animated, Keyboard, NativeModules, Platform, StatusBar } from 'react-native';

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

  it('hears of a keyboard that was on its way as the view opened, and says each place once', async () => {
    const onChange = jest.fn();
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(open.endCoordinates);
    await renderHook(() => useKeyboardHeight({ view, onChange }));
    expect(onChange).toHaveBeenLastCalledWith(250);
    // It was leaving: `keyboardWillHide` went out before the view was there.
    await act(async () => on.keyboardDidHide?.());
    expect(onChange).toHaveBeenLastCalledWith(0);
    await act(async () => on.keyboardDidShow?.(open));
    await act(async () => on.keyboardWillHide?.());
    await act(async () => on.keyboardDidHide?.());
    expect(onChange.mock.calls).toEqual([[250], [0], [250], [0]]);
  });

  it('stays above the bar of shortcuts an iPad leaves up for a real keyboard, but not a small floating one', async () => {
    const onChange = jest.fn();
    await renderHook(() => useKeyboardHeight({ view, onChange }));
    await act(async () => on.keyboardWillShow?.(open));
    await act(async () => on.keyboardWillHide?.({ endCoordinates: { screenX: 0, screenY: 731, width: 390, height: 69 } }));
    expect(onChange).toHaveBeenLastCalledWith(19);
    await act(async () => on.keyboardWillHide?.({ endCoordinates: { screenX: 40, screenY: 400, width: 320, height: 250 } }));
    expect(onChange).toHaveBeenLastCalledWith(0);
    await act(async () => on.keyboardWillHide?.({ endCoordinates: { screenX: 0, screenY: 800, width: 390, height: 300 } }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('counts the status bar on Android, which leaves it out of where a view is unless the app is edge to edge', async () => {
    const info = NativeModules.DeviceInfo;
    const os = Platform.OS;
    const bar = StatusBar.currentHeight;
    Platform.OS = 'android';
    StatusBar.currentHeight = 24;
    const onChange = jest.fn();
    await renderHook(() => useKeyboardHeight({ view, onChange }));
    await act(async () => on.keyboardDidShow?.(open));
    expect(onChange).toHaveBeenLastCalledWith(274);
    NativeModules.DeviceInfo = {
      getConstants: () => ({
        ...info.getConstants(),
        isEdgeToEdge: true,
      }),
    };
    await act(async () => on.keyboardDidShow?.(open));
    expect(onChange).toHaveBeenLastCalledWith(250);
    NativeModules.DeviceInfo = info;
    Platform.OS = os;
    StatusBar.currentHeight = bar;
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
