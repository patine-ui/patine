import { act, renderHook } from '@testing-library/react-native';

import { useStall } from './useStall';

const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

describe('useStall', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is true once a value has stood still long enough, and starts over with each change', async () => {
    const { result, rerender } = await renderHook(({ value, on }: { value: number; on: boolean }) => useStall(value, on, 2500), {
      initialProps: { value: 10, on: true },
    });
    await wait(2400);
    await rerender({ value: 18, on: true });
    await wait(2400);
    expect(result.current).toBe(false);
    await wait(100);
    expect(result.current).toBe(true);
    await rerender({ value: 61, on: true });
    expect(result.current).toBe(false);
  });

  it('never is while it is not active', async () => {
    const { result } = await renderHook(() => useStall(10, false, 2500));
    await wait(10_000);
    expect(result.current).toBe(false);
  });
});
