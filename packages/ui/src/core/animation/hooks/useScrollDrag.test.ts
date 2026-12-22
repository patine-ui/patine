import { act, renderHook } from '@testing-library/react-native';

import type { ScrollElement, ScrollPointerEvent } from '@/core/animation/animation.types';
import { useScrollDrag } from './useScrollDrag';

/** A scroll view's element, as far as the hook knows it. */
const makeElement = () => {
  const listeners: Record<string, (event: ScrollPointerEvent) => void> = {};
  const element = {
    scrollLeft: 300,
    scrollTop: 0,
    style: { scrollSnapType: 'x mandatory' } as Record<string, string>,
    setPointerCapture: jest.fn(),
    addEventListener: (type: string, listener: (event: ScrollPointerEvent) => void) => {
      listeners[type] = listener;
    },
    removeEventListener: (type: string) => {
      delete listeners[type];
    },
  } satisfies ScrollElement;
  const send = async (type: string, event: Partial<ScrollPointerEvent> = {}) => {
    const full = { pointerType: 'mouse', button: 0, buttons: 1, clientX: 0, clientY: 0, target: element, ...event };
    const sent = { ...full, preventDefault: jest.fn(), stopPropagation: jest.fn() } as unknown as ScrollPointerEvent;
    await act(() => listeners[type]?.(sent));
    return sent;
  };
  return {
    element,
    listeners,
    send,
  };
};

const setup = async (draggable = true) => {
  const dom = makeElement();
  const onRelease = jest.fn((_offset: number, _speed: number) => 600);
  const hook = await renderHook(() =>
    useScrollDrag({ enabled: true, draggable, horizontal: true, getElement: () => dom.element, onRelease })
  );
  return {
    ...dom,
    ...hook,
    onRelease,
  };
};

describe('useScrollDrag', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('follows the mouse without snapping, then springs to where it is sent and snaps again', async () => {
    const { element, send, result, onRelease } = await setup();
    await send('pointerdown', { clientX: 200 });
    await send('pointermove', { clientX: 190 });
    expect(result.current.isHeld()).toBe(true);
    expect(element.style.scrollSnapType).toBe('none');
    await act(async () => jest.advanceTimersByTime(16));
    await send('pointermove', { clientX: 110 });
    expect(element.scrollLeft).toBe(380);
    await send('pointerup');
    expect(onRelease).toHaveBeenCalledWith(380, expect.any(Number));
    expect(onRelease.mock.calls[0]?.[1]).toBeGreaterThan(0);
    expect(result.current.isHeld()).toBe(false);
    await act(async () => jest.advanceTimersByTime(3000));
    expect(element.scrollLeft).toBe(600);
    expect(element.style.scrollSnapType).toBe('x mandatory');
  });

  it('leaves a click alone, and stops the one that ends a drag', async () => {
    const { send, onRelease } = await setup();
    await send('pointerdown');
    await send('pointerup');
    expect((await send('click')).preventDefault).not.toHaveBeenCalled();
    expect(onRelease).not.toHaveBeenCalled();
    await send('pointerdown');
    await send('pointermove', { clientX: 20 });
    await send('pointerup');
    expect((await send('click')).preventDefault).toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(1));
    expect((await send('click')).preventDefault).not.toHaveBeenCalled();
  });

  it('is caught by a press half way through a glide', async () => {
    const { element, send, result, onRelease } = await setup();
    await act(() => result.current.glideTo(900));
    await act(async () => jest.advanceTimersByTime(80));
    await send('pointerdown');
    const { scrollLeft } = element;
    expect(scrollLeft).toBeGreaterThan(300);
    expect(scrollLeft).toBeLessThan(900);
    await act(async () => jest.advanceTimersByTime(500));
    expect(element.scrollLeft).toBe(scrollLeft);
    await send('pointerup');
    expect(onRelease).toHaveBeenCalledWith(scrollLeft, 0);
  });

  it('lets a jump through once its glide is stopped', async () => {
    const { element, result } = await setup();
    await act(() => result.current.glideTo(900));
    await act(async () => jest.advanceTimersByTime(80));
    await act(() => result.current.stop());
    element.scrollLeft = 0;
    await act(async () => jest.advanceTimersByTime(500));
    expect(element.scrollLeft).toBe(0);
    expect(element.style.scrollSnapType).toBe('x mandatory');
  });

  it('leaves fingers, sliders inside it and a fixed one to themselves', async () => {
    const { element, send, onRelease } = await setup();
    const slider = { style: { touchAction: 'pan-y' }, parentElement: element };
    for (const event of [{ pointerType: 'touch' }, { target: slider }]) {
      await send('pointerdown', event);
      await send('pointermove', { ...event, clientX: 90 });
      await send('pointerup', event);
    }
    const fixed = await setup(false);
    await fixed.send('pointerdown');
    await fixed.send('pointermove', { clientX: 90 });
    await fixed.send('pointerup');
    expect(onRelease).not.toHaveBeenCalled();
    expect(fixed.onRelease).not.toHaveBeenCalled();
    expect(element.scrollLeft).toBe(300);
  });

  it('lets go of its listeners', async () => {
    const { listeners, unmount } = await setup();
    await unmount();
    expect(Object.keys(listeners)).toEqual([]);
  });
});
