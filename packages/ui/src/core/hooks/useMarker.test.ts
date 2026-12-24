import { act, renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { useMarker } from './useMarker';

const box = (x: number) => ({
  x,
  y: 0,
  width: 80,
  height: 36,
});

describe('useMarker', () => {
  it('jumps under the selected item once it is laid out, and hides while the selected item has no layout', async () => {
    const { result, rerender } = await renderHook(({ selected }: { selected: string }) => useMarker(selected, false, lightTheme), {
      initialProps: { selected: 'a' },
    });
    expect(result.current.placed).toBe(false);
    await act(() => {
      result.current.onItemLayout('b', box(80));
      result.current.onItemLayout('a', box(0));
    });
    expect(result.current.placed).toBe(true);
    expect(result.current.style).toMatchObject({ left: expect.anything(), width: expect.anything() });
    expect(JSON.stringify((result.current.style as { width: unknown }).width)).toBe('80');

    await rerender({ selected: 'missing' });
    expect(result.current.placed).toBe(false);
  });

  it('runs along the column when vertical', async () => {
    const { result } = await renderHook(() => useMarker('a', true, lightTheme));
    await act(() => result.current.onItemLayout('a', { x: 0, y: 40, width: 120, height: 44 }));
    expect(JSON.stringify((result.current.style as { top: unknown }).top)).toBe('40');
    expect(JSON.stringify((result.current.style as { height: unknown }).height)).toBe('44');
  });

  it('stays in the hand that holds it when the selected item is laid out again', async () => {
    const { result, rerender } = await renderHook(() => useMarker('a', false, lightTheme, { onPick: jest.fn() }));
    const left = async () => {
      await rerender(undefined);
      return JSON.stringify((result.current.style as { left: unknown }).left);
    };
    await act(() => {
      result.current.onItemLayout('a', box(0));
      result.current.onItemLayout('b', box(80));
    });
    const send = (name: string, translationX: number) =>
      act(() => {
        const { handlers } = result.current.drag.gesture as unknown as { handlers: Record<string, (e: object) => void> };
        handlers[name]?.({ x: 10, y: 5, translationX, translationY: 0 });
      });
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', 40);
    const held = await left();
    await act(() => result.current.onItemLayout('a', box(0)));
    expect(await left()).toBe(held);
    expect(held).not.toBe('0');
  });
});
