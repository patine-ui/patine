import { act, renderHook } from '@testing-library/react-native';

import { useCollapsed } from './useCollapsed';

const storage = (saved?: boolean) => ({
  get: jest.fn(() => saved),
  set: jest.fn(),
});

describe('useCollapsed', () => {
  it('keeps its own state from the default', async () => {
    const onCollapsedChange = jest.fn();
    const { result } = await renderHook(() => useCollapsed({ defaultCollapsed: true, onCollapsedChange }));
    expect(result.current[0]).toBe(true);
    await act(async () => result.current[1](false));
    expect(result.current[0]).toBe(false);
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it('leaves a controlled one to the app', async () => {
    const onCollapsedChange = jest.fn();
    const { result } = await renderHook(() => useCollapsed({ collapsed: false, onCollapsedChange, persist: storage(true) }));
    expect(result.current[0]).toBe(false);
    await act(async () => result.current[1](true));
    expect(result.current[0]).toBe(false);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it('restores what was saved without calling back, and saves a change', async () => {
    const persist = storage(true);
    const onCollapsedChange = jest.fn();
    const { result } = await renderHook(() => useCollapsed({ persist, onCollapsedChange }));
    expect(result.current[0]).toBe(true);
    expect(onCollapsedChange).not.toHaveBeenCalled();
    expect(persist.set).not.toHaveBeenCalled();
    await act(async () => result.current[1](false));
    expect(persist.set).toHaveBeenCalledWith(false);
  });
});
