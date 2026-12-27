import { act, renderHook } from '@testing-library/react-native';

import { useOnScreen } from './useOnScreen';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

test('of two looks told of at once, the later one counts', async () => {
  let tell: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
  const { IntersectionObserver: Real, document: page } = globalThis as unknown as Record<string, unknown>;
  Object.assign(globalThis, {
    document: { hidden: false, addEventListener: jest.fn(), removeEventListener: jest.fn() },
    IntersectionObserver: class {
      constructor(told: typeof tell) {
        tell = told;
      }
      observe = jest.fn();
      disconnect = jest.fn();
    },
  });
  const { result, unmount } = await renderHook(() => {
    const seen = useOnScreen();
    Object.assign(seen.ref, { current: {} });
    return seen;
  });
  await act(async () => tell([{ isIntersecting: true }, { isIntersecting: false }]));
  expect(result.current.onScreen).toBe(false);
  await unmount();
  Object.assign(globalThis, { IntersectionObserver: Real, document: page });
});
