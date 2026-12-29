import { act, renderHook } from '@testing-library/react-native';
import { PointerType } from 'react-native-gesture-handler';

import { REST_MS } from '@/core/core.constants';
import { useDragGesture } from './useDragGesture';

type Handlers = Record<
  'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize',
  (
    e: { x: number; y: number; absoluteX: number; absoluteY: number; translationX: number; translationY: number; pointerType: PointerType },
    success?: boolean
  ) => void
>;

const setup = async (scaleOf?: () => number) => {
  const calls = { onGrab: jest.fn(), onLift: jest.fn(), onMove: jest.fn(), onTap: jest.fn(), onRelease: jest.fn() };
  const { result } = await renderHook(() => useDragGesture({ axis: 'y', enabled: true, slop: 4, scaleOf, ...calls }));
  const handlers = result.current.handlers as unknown as Handlers;
  let time = 1000;
  jest.spyOn(Date, 'now').mockImplementation(() => time);
  const send = (name: keyof Handlers, translationY: number, passed = 0, pointerType = PointerType.TOUCH, absoluteY = translationY) =>
    act(() => {
      time += passed;
      handlers[name]({ x: 0, y: 30, absoluteX: 0, absoluteY, translationX: 0, translationY, pointerType }, true);
    });
  return {
    ...calls,
    send,
  };
};

describe('useDragGesture', () => {
  afterEach(() => jest.restoreAllMocks());

  it('moves from where it was picked up, and lets go at the finger’s speed', async () => {
    const { onGrab, onLift, onMove, onRelease, send } = await setup();
    await send('onBegin', 0);
    expect(onGrab).toHaveBeenCalledTimes(1);
    expect(onLift).not.toHaveBeenCalled();
    await send('onStart', 5);
    expect(onLift).toHaveBeenCalledTimes(1);
    await send('onUpdate', 25, 10);
    expect(onMove).toHaveBeenLastCalledWith(21, expect.any(Number));
    await send('onFinalize', 25);
    // Half of a single move's 2 px/ms.
    expect(onRelease).toHaveBeenCalledWith(21, 1, true, false);
  });

  it('goes the whole way of a flick that is far past the slop when it starts', async () => {
    const { onMove, onRelease, send } = await setup();
    await send('onBegin', 0);
    await send('onStart', -44);
    expect(onMove).toHaveBeenLastCalledWith(-40, expect.any(Number));
    await send('onFinalize', -44);
    expect(onRelease.mock.calls[0]?.[0]).toBe(-40);
  });

  it('goes the whole way though the translation is counted from the start of the drag', async () => {
    const { onMove, onRelease, send } = await setup();
    await send('onBegin', 0, 0, PointerType.TOUCH, 100);
    await send('onStart', 0, 10, PointerType.TOUCH, 145);
    expect(onMove).toHaveBeenLastCalledWith(41, expect.any(Number));
    await send('onUpdate', 20, 10, PointerType.TOUCH, 165);
    expect(onMove).toHaveBeenLastCalledWith(61, expect.any(Number));
    await send('onFinalize', 55, 5, PointerType.TOUCH, 200);
    expect(onRelease.mock.calls[0]?.[0]).toBe(96);
  });

  it('has no speed after a rest', async () => {
    const { onRelease, send } = await setup();
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', 20, 10);
    await send('onFinalize', 20, REST_MS + 1);
    expect(onRelease).toHaveBeenCalledWith(20, 0, true, false);
  });

  it('says when it was only a touch', async () => {
    const { onGrab, onRelease, onTap, send } = await setup();
    await send('onBegin', 0);
    await send('onFinalize', 0);
    expect(onGrab).toHaveBeenCalledWith(30, expect.objectContaining({ y: 30 }));
    expect(onTap).toHaveBeenCalledTimes(1);
    expect(onRelease).toHaveBeenCalledWith(0, 0, false, false);
  });

  it('is not a tap when something else took the finger', async () => {
    const { onRelease, onTap, send } = await setup();
    await send('onBegin', 0);
    await send('onFinalize', 40);
    expect(onTap).not.toHaveBeenCalled();
    expect(onRelease).toHaveBeenCalledWith(0, 0, false, false);
  });

  it('leaves Enter and Space to the button inside', async () => {
    const { onGrab, onRelease, send } = await setup();
    await send('onBegin', 0, 0, PointerType.KEY);
    await send('onFinalize', 0, 0, PointerType.KEY);
    expect(onGrab).not.toHaveBeenCalled();
    expect(onRelease).not.toHaveBeenCalled();
  });

  it('measures in layout pixels inside a scaled view', async () => {
    const { onMove, send } = await setup(() => 2);
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', 20, 10);
    expect(onMove).toHaveBeenLastCalledWith(40, expect.any(Number));
  });

  it('gives up at once a finger that is somebody else’s', async () => {
    const calls = { onGrab: jest.fn(), onMove: jest.fn(), onRelease: jest.fn() };
    const isTaken = (x: number) => x < 24;
    const { result } = await renderHook(() => useDragGesture({ axis: 'x', enabled: true, slop: 4, isTaken, ...calls }));
    const { onTouchesDown } = result.current.handlers as unknown as {
      onTouchesDown: (e: { allTouches: { absoluteX: number }[] }, manager: Record<'begin' | 'fail', () => void>) => void;
    };
    const manager = { begin: jest.fn(), fail: jest.fn() };
    onTouchesDown({ allTouches: [{ absoluteX: 100 }] }, manager);
    expect(manager.fail).not.toHaveBeenCalled();
    onTouchesDown({ allTouches: [{ absoluteX: 3 }] }, manager);
    expect(manager.fail).toHaveBeenCalledTimes(1);
  });
});
