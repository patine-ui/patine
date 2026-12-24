import type { KeyDownEvent } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { useImageViewer } from './useImageViewer';

const press = (key: string) =>
  ({
    nativeEvent: { key },
    preventDefault: jest.fn(),
  }) as unknown as KeyDownEvent;

describe('useImageViewer', () => {
  it('zooms from the keyboard, each press a command of its own', async () => {
    const { result } = await renderHook(() => useImageViewer({ open: true, onOpenChange: jest.fn(), theme: lightTheme }));
    await act(() => result.current.onKeyDown(press('+')));
    const first = result.current.command;
    await act(() => result.current.onKeyDown(press('+')));
    expect(result.current.command).toEqual({ scale: first?.scale, id: 2 });
    await act(() => result.current.onKeyDown(press('0')));
    expect(result.current.command).toEqual({ scale: 1, id: 3 });
  });

  it('leaves other keys alone', async () => {
    const { result } = await renderHook(() => useImageViewer({ open: true, onOpenChange: jest.fn(), theme: lightTheme }));
    const e = press('ArrowLeft');
    await act(() => result.current.onKeyDown(e));
    expect(e.preventDefault).not.toHaveBeenCalled();
    expect(result.current.command).toBeNull();
  });

  it('asks to close once it is open, and not when it is already on its way out', async () => {
    const onOpenChange = jest.fn();
    const { result, rerender } = await renderHook(
      ({ open }: { open: boolean }) => useImageViewer({ open, onOpenChange, theme: lightTheme }),
      {
        initialProps: { open: true },
      }
    );
    await act(() => result.current.close());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await rerender({ open: false });
    await act(() => result.current.close());
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});
