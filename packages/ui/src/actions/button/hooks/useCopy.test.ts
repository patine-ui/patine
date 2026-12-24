import { act, renderHook } from '@testing-library/react-native';

import { useCopy } from './useCopy';

describe('useCopy', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('says so for its time from the last press', async () => {
    const onCopy = jest.fn();
    const { result } = await renderHook(() => useCopy({ value: 'key', onCopy, timeout: 1000 }));
    await act(() => result.current.copy());
    expect(onCopy).toHaveBeenCalledWith('key');
    await act(() => jest.advanceTimersByTime(800));
    await act(() => result.current.copy());
    await act(() => jest.advanceTimersByTime(800));
    expect(result.current.copied).toBe(true);
    await act(() => jest.advanceTimersByTime(200));
    expect(result.current.copied).toBe(false);
  });

  it('says nothing when the copy fails', async () => {
    const { result } = await renderHook(() => useCopy({ value: 'key', onCopy: () => Promise.reject(new Error('denied')), timeout: 1000 }));
    await expect(result.current.copy()).rejects.toThrow('denied');
    expect(result.current.copied).toBe(false);
  });
});
