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
    toggleAttribute: jest.fn(),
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

const setup = async (draggable = true, within?: (from: number) => readonly [number, number]) => {
  const dom = makeElement();
  const onRelease = jest.fn((_offset: number, _speed: number) => 600);
  const hook = await renderHook(
    (props: { draggable: boolean }) =>
      useScrollDrag({ enabled: true, ...props, horizontal: true, getElement: () => dom.element, within, onRelease }),
    { initialProps: { draggable } }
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
    // Ten pixels, less the four that tell a drag from a click.
    expect(element.scrollLeft).toBe(306);
    await act(async () => jest.advanceTimersByTime(16));
    await send('pointermove', { clientX: 110 });
    expect(element.scrollLeft).toBe(386);
    await send('pointerup');
    expect(onRelease).toHaveBeenCalledWith(386, expect.any(Number), 300);
    expect(onRelease.mock.calls[0]?.[1]).toBeGreaterThan(0);
    expect(result.current.isHeld()).toBe(false);
    await act(async () => jest.advanceTimersByTime(3000));
    expect(element.scrollLeft).toBe(600);
    expect(element.style.scrollSnapType).toBe('x mandatory');
  });

  it('stays inside what the drag may reach, and says it drags itself', async () => {
    const { element, send } = await setup(true, (from) => [from - 100, from + 100]);
    expect(element.toggleAttribute).toHaveBeenCalledWith('data-drags', true);
    await send('pointerdown', { clientX: 400 });
    await send('pointermove', { clientX: 390 });
    await send('pointermove', { clientX: 90 });
    expect(element.scrollLeft).toBe(400);
    await send('pointermove', { clientX: 700 });
    expect(element.scrollLeft).toBe(200);
  });

  it('keeps what the browser scrolls for a finger or a trackpad inside it too, until the swipe is over', async () => {
    const { element, send } = await setup(true, (from) => [from - 100, from + 100]);
    const scrollTo = async (offset: number) => {
      element.scrollLeft = offset;
      await send('scroll');
      return element.scrollLeft;
    };
    await send('wheel', { deltaX: 120 });
    expect(await scrollTo(380)).toBe(380);
    await send('wheel', { deltaX: 130 });
    expect(await scrollTo(510)).toBe(400);
    await act(async () => jest.advanceTimersByTime(1000));
    // Nobody swipes: what has the focus may bring any slide into view.
    expect(await scrollTo(900)).toBe(900);
    await send('pointerdown', { pointerType: 'touch' });
    await act(async () => jest.advanceTimersByTime(1000));
    expect(await scrollTo(1200)).toBe(1000);
    await send('touchend');
    await act(async () => jest.advanceTimersByTime(1000));
    expect(await scrollTo(1200)).toBe(1200);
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
    expect(onRelease).toHaveBeenCalledWith(scrollLeft, 0, scrollLeft);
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

  it('lets go when dragging is switched off under the mouse', async () => {
    const { element, send, result, rerender } = await setup();
    await send('pointerdown', { clientX: 200 });
    await send('pointermove', { clientX: 190 });
    expect(element.style.cursor).toBe('grabbing');
    await rerender({ draggable: false });
    expect(result.current.isHeld()).toBe(false);
    expect(element.style).toMatchObject({ cursor: '', userSelect: '', scrollSnapType: 'x mandatory' });
  });

  it('lets go of its listeners', async () => {
    const { listeners, unmount } = await setup();
    await unmount();
    expect(Object.keys(listeners)).toEqual([]);
  });
});
