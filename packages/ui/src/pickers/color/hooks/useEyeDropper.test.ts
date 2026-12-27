import type { GestureResponderEvent } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { getEyeDropper } from '@/pickers/color/color.utils';
import { useEyeDropper } from './useEyeDropper';

jest.mock('@/pickers/color/color.utils', () => ({ getEyeDropper: jest.fn() }));

const press = (nativeEvent: object) => ({ nativeEvent }) as unknown as GestureResponderEvent;

describe('useEyeDropper', () => {
  const open = jest.fn(async () => '#E4572E');
  const onPick = jest.fn();
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getEyeDropper).mockReturnValue(open);
  });

  it("opens from a person's press, by mouse or by key", async () => {
    const { result } = await renderHook(() => useEyeDropper(onPick));
    await result.current?.(press({ type: 'click', isTrusted: true }));
    await result.current?.(press({ type: 'keyup', key: 'Enter', isTrusted: true }));
    expect(open).toHaveBeenCalledTimes(2);
    expect(onPick).toHaveBeenLastCalledWith('#E4572E');
  });

  it('stays shut when a script presses', async () => {
    const { result } = await renderHook(() => useEyeDropper(onPick));
    await result.current?.(press({ type: 'click', isTrusted: false }));
    await result.current?.(press({}));
    expect(open).not.toHaveBeenCalled();
    expect(onPick).not.toHaveBeenCalled();
  });

  it('is null where the browser has none', async () => {
    jest.mocked(getEyeDropper).mockReturnValue(null);
    const { result } = await renderHook(() => useEyeDropper(onPick));
    expect(result.current).toBeNull();
  });
});
