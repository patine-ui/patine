import type { LayoutChangeEvent } from 'react-native';

import { act, renderHook, waitFor } from '@testing-library/react-native';

import * as utils from '@/core/animation/animation.utils';
import { useCollapse } from './useCollapse';

const layout = (height: number) => ({ nativeEvent: { layout: { height } } }) as LayoutChangeEvent;

describe('useCollapse', () => {
  afterEach(() => jest.restoreAllMocks());

  it('clips so that iOS and Android still lay the content out at its own height', async () => {
    const { result } = await renderHook(() => useCollapse(true, 20));
    expect(result.current.style.overflow).toBe('scroll');
  });

  it('mounts on open but grows only once the content is measured, then unmounts after closing', async () => {
    const timing = jest.spyOn(utils, 'timing');
    const { result, rerender } = await renderHook(({ open }: { open: boolean }) => useCollapse(open, 20), {
      initialProps: { open: false },
    });
    expect(result.current.mounted).toBe(false);
    await rerender({ open: true });
    expect(result.current.mounted).toBe(true);
    expect(timing).not.toHaveBeenCalled();
    await act(() => result.current.onContentLayout(layout(80)));
    await waitFor(() => expect(timing).toHaveBeenLastCalledWith(expect.anything(), 1, expect.objectContaining({ native: false })));
    await rerender({ open: false });
    // Closing also starts after a paint, so a slow frame doesn't eat the start of it.
    await waitFor(() => expect(timing).toHaveBeenLastCalledWith(expect.anything(), 0, expect.anything()));
    await waitFor(() => expect(result.current.mounted).toBe(false));
  });
});
