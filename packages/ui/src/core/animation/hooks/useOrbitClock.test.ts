import { act, renderHook } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';

import { useOrbitClock } from './useOrbitClock';

let mockReduced = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

const repeat = jest.spyOn(Reanimated, 'withRepeat');
const cancel = jest.spyOn(Reanimated, 'cancelAnimation');

const clockFor = (active: boolean) => renderHook(({ on }: { on: boolean }) => useOrbitClock(on), { initialProps: { on: active } });

describe('useOrbitClock', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReduced = false;
    repeat.mockClear();
    cancel.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it('is one clock for all of them, started by the first and stopped after the last', async () => {
    const first = await clockFor(true);
    const second = await clockFor(true);
    expect(second.result.current).toBe(first.result.current);
    expect(repeat).toHaveBeenCalledTimes(1);
    await first.rerender({ on: false });
    await act(async () => jest.runAllTimers());
    expect(cancel).not.toHaveBeenCalled();
    await second.unmount();
    expect(cancel).not.toHaveBeenCalled();
    await act(async () => jest.runAllTimers());
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('never starts with reduced motion', async () => {
    mockReduced = true;
    await clockFor(true);
    expect(repeat).not.toHaveBeenCalled();
  });
});
