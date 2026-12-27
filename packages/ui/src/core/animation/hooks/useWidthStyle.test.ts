import { renderHook } from '@testing-library/react-native';

import { useWidthStyle } from './useWidthStyle';

describe('useWidthStyle', () => {
  it('starts at its width, and cuts to a new one when asked', async () => {
    const { result, rerender } = await renderHook(({ width }: { width: number }) => useWidthStyle(width, { duration: 240, cut: true }), {
      initialProps: { width: 264 },
    });
    expect(result.current).toEqual({ width: 264 });
    await rerender({ width: 64 });
    await rerender({ width: 64 });
    expect(result.current).toEqual({ width: 64 });
  });
});
