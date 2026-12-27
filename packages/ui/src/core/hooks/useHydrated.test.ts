import { renderHook } from '@testing-library/react-native';

import { useHydrated } from './useHydrated';

test('is true in an app', async () => {
  expect((await renderHook(useHydrated)).result.current).toBe(true);
});
