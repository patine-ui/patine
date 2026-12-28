import type { LayoutChangeEvent } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useUnfold } from './useUnfold';

const layout = (height: number) => ({ nativeEvent: { layout: { height } } }) as LayoutChangeEvent;
const settle = () => act(async () => jest.runAllTimers());
const setup = (open: boolean) =>
  renderHook((props: { open: boolean }) => useUnfold(props.open, SIGNATURE_SPRINGS.heavy), { initialProps: { open } });

describe('useUnfold', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is as tall as its content when open at first, before anything is measured', async () => {
    const { result } = await setup(true);
    expect(result.current.mounted).toBe(true);
    expect(result.current.style).toEqual({ height: 'auto', overflow: 'scroll' });
  });

  it('opens only once its content is measured, and unmounts after it has shut', async () => {
    const { result, rerender } = await setup(false);
    expect(result.current.mounted).toBe(false);
    await rerender({ open: true });
    await settle();
    expect(result.current.mounted).toBe(true);
    expect(result.current.style.height).toBe(0);
    await act(() => result.current.onContentLayout(layout(80)));
    await settle();
    await rerender({ open: true });
    expect(result.current.style.height).toBe('auto');
    await rerender({ open: false });
    expect(result.current.mounted).toBe(true);
    await settle();
    expect(result.current.mounted).toBe(false);
  });

  it('says when it has opened all the way, and nothing as it shuts', async () => {
    const onOpened = jest.fn();
    const { result, rerender } = await renderHook((props: { open: boolean }) => useUnfold(props.open, SIGNATURE_SPRINGS.heavy, onOpened), {
      initialProps: { open: false },
    });
    await rerender({ open: true });
    await settle();
    expect(onOpened).not.toHaveBeenCalled();
    await act(() => result.current.onContentLayout(layout(80)));
    await settle();
    expect(onOpened).toHaveBeenCalledTimes(1);
    await rerender({ open: false });
    await settle();
    expect(onOpened).toHaveBeenCalledTimes(1);
  });

  it('stays when it’s opened again on its way shut', async () => {
    const { result, rerender } = await setup(true);
    await act(() => result.current.onContentLayout(layout(80)));
    await rerender({ open: false });
    // Shutting has begun, and hasn't landed.
    await act(async () => jest.advanceTimersByTime(33));
    await rerender({ open: true });
    await settle();
    expect(result.current.mounted).toBe(true);
  });
});
