import { Keyboard, TextInput } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import * as motion from '@/core/animation/motion.utils';
import { useFieldInView } from './useFieldInView';

describe('useFieldInView', () => {
  const listeners = new Set<() => void>();
  const scrollTo = jest.fn();
  const field = {
    getBoundingClientRect: () => ({
      top: 400,
      bottom: 450,
    }),
    parentElement: {
      scrollTop: 0,
      scrollTo,
      getBoundingClientRect: () => ({
        top: 0,
        bottom: 300,
      }),
    },
  };
  beforeEach(() => {
    listeners.clear();
    scrollTo.mockClear();
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((_: string, listener: () => void) => {
      listeners.add(listener);
      return { remove: () => listeners.delete(listener) };
    }) as unknown as typeof Keyboard.addListener);
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(field as never);
  });
  afterEach(() => jest.restoreAllMocks());
  const keyboardShows = () => {
    for (const listener of listeners) listener();
  };

  it('scrolls to the focused field when the keyboard is up, only while active', async () => {
    const { rerender } = await renderHook(({ active }: { active: boolean }) => useFieldInView(active), { initialProps: { active: true } });
    keyboardShows();
    expect(scrollTo).toHaveBeenCalledWith({ y: 182, animated: true });
    await rerender({ active: false });
    expect(listeners.size).toBe(0);
  });

  it('jumps there with reduce motion on', async () => {
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    await renderHook(() => useFieldInView(true));
    keyboardShows();
    expect(scrollTo).toHaveBeenCalledWith({ y: 182, animated: false });
  });
});
