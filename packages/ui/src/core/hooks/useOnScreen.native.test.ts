import { act, renderHook } from '@testing-library/react-native';

import { LOOK_MS, useOnScreen } from './useOnScreen';

test('on a phone, a piece that was scrolled away is not on screen, and is again when it is back', async () => {
  jest.useFakeTimers();
  let y = 100;
  const measureInWindow = jest.fn((tell: (...at: number[]) => void) => tell(0, y, 300, 200));
  const { result, unmount } = await renderHook(() => {
    const seen = useOnScreen();
    Object.assign(seen.ref, { current: { measureInWindow } });
    return seen;
  });
  expect(result.current.onScreen).toBe(true);
  y = -201;
  await act(async () => jest.advanceTimersByTime(LOOK_MS));
  expect(result.current.onScreen).toBe(false);
  y = -100;
  await act(async () => jest.advanceTimersByTime(LOOK_MS));
  expect(result.current.onScreen).toBe(true);
  await unmount();
  measureInWindow.mockClear();
  await act(async () => jest.advanceTimersByTime(LOOK_MS * 4));
  expect(measureInWindow).not.toHaveBeenCalled();
  jest.useRealTimers();
});
