import { renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { useLanding } from './useLanding';

const spring = lightTheme.motion.springs.bounce;

it('lands from small and leaves the same way, and is simply there when it mounts settled', async () => {
  const { result, rerender } = await renderHook(({ on }: { on: boolean }) => useLanding(on, { spring, delay: 300 }), {
    initialProps: { on: false },
  });
  const away = { opacity: 0, transform: [{ scale: 0.4 }] };
  const landed = { opacity: 1, transform: [{ scale: 1 }] };
  expect(result.current).toEqual(away);
  await rerender({ on: true });
  await rerender({ on: true });
  expect(result.current).toEqual(landed);
  await rerender({ on: false });
  await rerender({ on: false });
  expect(result.current).toEqual(away);
  expect((await renderHook(() => useLanding(true, { spring, settled: true }))).result.current).toEqual(landed);
});
