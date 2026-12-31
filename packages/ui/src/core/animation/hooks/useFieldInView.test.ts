import { Keyboard, TextInput } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as motion from '@/core/animation/motion.utils';
import { useFieldInView, usePanelInView, usePanelRoom } from './useFieldInView';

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
    expect(scrollTo).toHaveBeenCalledWith({ y: 206, animated: true });
    await rerender({ active: false });
    expect(listeners.size).toBe(0);
  });

  it('brings an open list into view with its field, on iOS too', async () => {
    const at = () => ({
      top: 450,
      bottom: 600,
    });
    const panel = { current: { getBoundingClientRect: at } as never };
    await renderHook(() => usePanelInView(true, panel));
    keyboardShows();
    expect(scrollTo).toHaveBeenCalledWith({ y: 312, animated: true });
  });

  it('jumps there with reduce motion on', async () => {
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    await renderHook(() => useFieldInView(true));
    keyboardShows();
    expect(scrollTo).toHaveBeenCalledWith({ y: 206, animated: false });
  });
});

describe('usePanelRoom', () => {
  const on: Record<string, (event: unknown) => void> = {};
  const rect = (top: number, bottom: number) => () => ({
    top,
    bottom,
  });
  const scroller = {
    scrollTo: jest.fn(),
    getBoundingClientRect: rect(60, 800),
  };
  const field = {
    getBoundingClientRect: rect(500, 550),
    parentElement: scroller,
  };
  const panel = { current: { getBoundingClientRect: rect(560, 900) } as never };
  const keyboard = (screenY: number) => ({
    endCoordinates: {
      screenX: 0,
      screenY,
      width: 390,
      height: 800 - screenY,
    },
  });

  beforeEach(() => {
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, listener: (event: unknown) => void) => {
      on[name] = listener;
      return { remove: () => delete on[name] };
    }) as unknown as typeof Keyboard.addListener);
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(field as never);
  });
  afterEach(() => jest.restoreAllMocks());

  it('caps a list to what the keyboard leaves once its field is up, as the keyboard comes, grows and goes', async () => {
    const { result } = await renderHook(() => usePanelRoom(true, panel));
    expect(result.current.room).toBeUndefined();
    // 500 above the keyboard - 60 of page above - 32 over the field - 60 of field - 12.
    await act(async () => on.keyboardDidShow?.(keyboard(500)));
    expect(result.current.room).toBe(336);
    await act(async () => on.keyboardWillChangeFrame?.(keyboard(440)));
    expect(result.current.room).toBe(276);
    await act(async () => on.keyboardDidHide?.(keyboard(800)));
    expect(result.current.room).toBeUndefined();
  });

  it('knows of a keyboard that was up already, and keeps two rows when there is no room', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(keyboard(200).endCoordinates);
    const { result } = await renderHook(() => usePanelRoom(true, panel));
    await act(async () => result.current.measure());
    expect(result.current.room).toBe(112);
  });

  it('leaves the list alone while there is nothing open', async () => {
    await renderHook(() => usePanelRoom(false, panel));
    expect(Object.keys(on)).toHaveLength(0);
  });
});
