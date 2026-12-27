import { renderHook } from '@testing-library/react-native';

import * as feel from '@/core/animation/feel.utils';
import { useEaseTo } from './useEaseTo';

it('starts at its target, and eases to each new one', async () => {
  const ease = jest.spyOn(feel, 'easeTo');
  const { result, rerender } = await renderHook(({ to }: { to: number }) => useEaseTo(to, 160), { initialProps: { to: 1 } });
  expect(result.current.get()).toBe(1);
  expect(ease).not.toHaveBeenCalled();
  await rerender({ to: 0 });
  expect(ease).toHaveBeenLastCalledWith(result.current, 0, { duration: 160, delay: 0 });
  expect(result.current.get()).toBe(0);
});

it('eases to its first target too when it starts elsewhere', async () => {
  const { result } = await renderHook(() => useEaseTo(1, 160, 40, 0));
  expect(result.current.get()).toBe(1);
  expect(feel.easeTo).toHaveBeenLastCalledWith(result.current, 1, { duration: 160, delay: 40 });
});
