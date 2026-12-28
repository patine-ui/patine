import { type LayoutChangeEvent, StyleSheet } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import * as animation from '@/core/animation/feel.utils';
import type { SheetResizeOptions } from '@/overlays/sheet/sheet.types';
import { useSheetResize } from './useSheetResize';

jest.mock('@/core/animation/feel.utils', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation/feel.utils'),
}));

const setup = async (overrides: Partial<SheetResizeOptions> = {}, opening = 1) => {
  const onClose = jest.fn();
  const hook = await renderHook(() => {
    const progress = useSharedValue(opening);
    const resize = useSheetResize({
      active: true,
      progress,
      spring: SIGNATURE_SPRINGS.heavy,
      draggable: true,
      expandable: true,
      swipeToClose: true,
      expandedHeight: 760,
      onClose,
      ...overrides,
    });
    return resize;
  });
  await act(() => hook.result.current.onLayout({ nativeEvent: { layout: { height: 400 } } } as LayoutChangeEvent));
  const frame = async () => {
    await hook.rerender(undefined);
    return StyleSheet.flatten(hook.result.current.frameStyle) as { marginBottom: number; transform: [{ translateY: number }] };
  };
  return {
    ...hook,
    onClose,
    frame,
    translate: async () => (await frame()).transform[0].translateY,
  };
};

type Hook = Awaited<ReturnType<typeof setup>>;
type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: { translationY: number }) => void>;
const handlersOf = ({ result }: Hook) => result.current.gesture.handlers as unknown as Handlers;

/** Moves the finger slowly in small steps, so the release has no flick velocity. */
const dragTo = async (hook: Hook, dy: number, stepMs = 1000) => {
  const now = jest.spyOn(Date, 'now');
  let time = 1000;
  now.mockImplementation(() => time);
  await act(() => {
    const { onBegin, onStart, onUpdate, onFinalize } = handlersOf(hook);
    onBegin({ translationY: 0 });
    onStart({ translationY: 0 });
    for (let i = 1; i <= 20; i++) {
      time += stepMs;
      onUpdate({ translationY: (dy * i) / 20 });
    }
    onFinalize({ translationY: dy });
  });
  now.mockRestore();
};

describe('useSheetResize', () => {
  afterEach(() => jest.restoreAllMocks());

  it('grows with an upward drag and stays expanded past halfway, hanging below the window so its top stays put', async () => {
    const hook = await setup();
    await dragTo(hook, -300);
    expect(hook.result.current.expanded).toBe(true);
    expect(await hook.frame()).toMatchObject({ marginBottom: -360, transform: [{ translateY: -360 }] });
    expect(hook.onClose).not.toHaveBeenCalled();
  });

  it('collapses once dragged back down', async () => {
    const hook = await setup();
    await dragTo(hook, -300);
    await dragTo(hook, 300);
    await act(() => new Promise((resolve) => setTimeout(() => resolve(undefined), 5)));
    expect(hook.result.current.expanded).toBe(false);
    expect(await hook.translate()).toBe(0);
    expect(hook.onClose).not.toHaveBeenCalled();
  });

  it('follows the finger from where the drag was picked up, capped at the expanded height', async () => {
    const hook = await setup();
    const { onBegin, onStart, onUpdate } = handlersOf(hook);
    await act(() => {
      onBegin({ translationY: 0 });
      onStart({ translationY: -10 });
      onUpdate({ translationY: -200 });
    });
    expect(await hook.translate()).toBe(-190);
    await act(() => onUpdate({ translationY: -900 }));
    expect(await hook.translate()).toBe(-360);
  });

  it('caught while it opens, carries on from where it is', async () => {
    const hook = await setup({}, 0.75);
    expect(await hook.translate()).toBe(100);
    await act(() => {
      const { onBegin, onStart, onUpdate } = handlersOf(hook);
      onBegin({ translationY: 0 });
      onStart({ translationY: 0 });
      onUpdate({ translationY: -20 });
    });
    expect(await hook.translate()).toBe(80);
  });

  it('lets go at the finger’s speed, and with none after a rest', async () => {
    const settle = jest.spyOn(animation, 'settle');
    const hook = await setup();
    // 1 px/ms, upwards.
    await dragTo(hook, -100, 5);
    expect(settle).toHaveBeenLastCalledWith(
      expect.anything(),
      -360,
      expect.anything(),
      expect.objectContaining({ velocity: expect.closeTo(-1) })
    );
    await dragTo(hook, 100, 1000);
    expect(settle.mock.lastCall?.[3]?.velocity).toBeCloseTo(0.005);
  });

  it('closes when dragged down past the dismiss distance, once', async () => {
    const hook = await setup();
    await dragTo(hook, 200);
    expect(hook.onClose).toHaveBeenCalledTimes(1);
  });

  it('stays open when it was pulled down, brought back up and held before letting go', async () => {
    const hook = await setup();
    const { onBegin, onStart, onUpdate, onFinalize } = handlersOf(hook);
    const now = jest.spyOn(Date, 'now').mockReturnValue(1000);
    await act(() => {
      onBegin({ translationY: 0 });
      onStart({ translationY: 0 });
      now.mockReturnValue(1200);
      onUpdate({ translationY: 300 });
      now.mockReturnValue(1400);
      onUpdate({ translationY: 220 });
      now.mockReturnValue(2400);
      onFinalize({ translationY: 220 });
    });
    expect(hook.onClose).not.toHaveBeenCalled();
    expect(await hook.translate()).toBe(0);
  });

  it('comes back when it’s kept open all the same', async () => {
    const hook = await setup();
    await dragTo(hook, 200);
    expect(await hook.translate()).toBe(0);
  });

  it("can't be pulled down without swipe to close", async () => {
    const hook = await setup({ swipeToClose: false, expandable: false });
    await act(() => {
      const { onBegin, onStart, onUpdate } = handlersOf(hook);
      onBegin({ translationY: 0 });
      onStart({ translationY: 0 });
      onUpdate({ translationY: 200 });
    });
    expect(await hook.translate()).toBe(0);
  });

  it('ignores drags when not draggable', async () => {
    const { result } = await setup({ draggable: false });
    expect(result.current.gesture.config.enabled).toBe(false);
  });
});
