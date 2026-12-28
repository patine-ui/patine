import { renderHook } from '@testing-library/react-native';

import { useCalls } from './useCalls';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('stays the same function and runs the latest', async () => {
  const first = jest.fn();
  const second = jest.fn();
  const { result, rerender } = await renderHook(({ say }: { say: jest.Mock }) => useCalls({ say }), { initialProps: { say: first } });
  const { say } = result.current;
  await rerender({ say: second });
  expect(result.current.say).toBe(say);
  say(4);
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledWith(4);
});

it('hears a call that was on its way as the component left, then lets go of it', async () => {
  const say = jest.fn();
  const { result, unmount } = await renderHook(() => useCalls({ say }));
  const kept = result.current.say;
  await unmount();
  kept();
  expect(say).toHaveBeenCalledTimes(1);
  jest.runAllTimers();
  kept();
  expect(say).toHaveBeenCalledTimes(1);
});
