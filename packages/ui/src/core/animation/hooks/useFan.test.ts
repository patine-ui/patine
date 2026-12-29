import { act, renderHook } from '@testing-library/react-native';
import { PointerType } from 'react-native-gesture-handler';

import type { FanOptions } from '@/core/animation/fan.types';
import { useFan, useFanItem } from './useFan';

let mockStill = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockStill }));

type Name = 'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize';
type Handlers = Record<Name, (e: object, success?: boolean) => void>;

const PIVOT = { x: 100, y: 200 };

const setup = async (own: Partial<FanOptions> = {}) => {
  const calls = {
    onOpenChange: jest.fn(),
    onHold: jest.fn(),
    onSlip: jest.fn(),
    onReturn: jest.fn(),
    onPull: jest.fn(),
    onTap: jest.fn(),
  };
  const options: FanOptions = { count: 4, open: false, pivot: PIVOT, rtl: false, ...calls, ...own };
  const { result, rerender } = await renderHook(
    (props: FanOptions) => {
      const fan = useFan(props);
      return {
        fan,
        style: useFanItem(fan, 1),
      };
    },
    { initialProps: options }
  );
  let time = 1000;
  jest.spyOn(Date, 'now').mockImplementation(() => time);
  /** The finger, from where it came down: `from` is measured from the pivot. */
  const send = (name: Name, x = 0, y = 0, { passed = 0, from = [0, -60], success = true, pointerType = PointerType.TOUCH } = {}) =>
    act(() => {
      time += passed;
      const [startX = 0, startY = 0] = from;
      const handlers = result.current.fan.gesture.handlers as unknown as Handlers;
      const e = {
        x: PIVOT.x + startX + x,
        y: PIVOT.y + startY + y,
        absoluteX: x,
        absoluteY: y,
        translationX: x,
        translationY: y,
        pointerType,
      };
      handlers[name](e, success);
    });
  return {
    ...calls,
    result,
    send,
    rerender: (next: Partial<FanOptions>) => rerender({ ...options, ...next }),
  };
};

/** Straight up from the pivot is the first item's part of an open fan, 12 degrees off. */
const pullOut = async (send: Awaited<ReturnType<typeof setup>>['send'], points: number) => {
  await send('onBegin');
  await send('onStart', 0, -6);
  await send('onUpdate', 0, -6 - points, { passed: 16 });
};

describe('useFan', () => {
  beforeEach(() => {
    mockStill = false;
  });
  afterEach(() => jest.restoreAllMocks());

  it('has the first hop of a quick finger, less the points a drag starts after', async () => {
    const slow = await setup();
    await slow.send('onBegin');
    await slow.send('onStart', 6, 0);
    await slow.send('onUpdate', 45, 0, { passed: 16 });
    const turned = slow.result.current.style;
    const quick = await setup();
    await quick.send('onBegin');
    await quick.send('onStart', 45, 0);
    expect(quick.result.current.fan.open.get()).toBeGreaterThan(0);
    expect(quick.result.current.fan.open.get()).toBe(slow.result.current.fan.open.get());
    expect(quick.result.current.style).toEqual(turned);
  });

  it('opens under a sideways finger, and lands by the half', async () => {
    const { onHold, onOpenChange, result, send } = await setup();
    await send('onBegin');
    expect(onHold).toHaveBeenLastCalledWith(true);
    await send('onStart', 6);
    await send('onUpdate', 66, 0, { passed: 1000 });
    expect(result.current.fan.open.get()).toBeCloseTo(0.5);
    await send('onUpdate', 90, 0, { passed: 1000 });
    await send('onFinalize', 90, 0, { passed: 200 });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(onHold).toHaveBeenLastCalledWith(false);
    // The app kept it shut, so it goes back.
    expect(result.current.fan.open.get()).toBe(0);
  });

  it('opens the other way right to left', async () => {
    const { result, send } = await setup({ rtl: true });
    await send('onBegin');
    await send('onStart', -6);
    await send('onUpdate', -66, 0, { passed: 1000 });
    expect(result.current.fan.open.get()).toBeCloseTo(0.5);
  });

  it('gives less than the finger until it slips, then is under it, and is gone once let go', async () => {
    const { onPull, onReturn, onSlip, result, send } = await setup({ open: true });
    await pullOut(send, 20);
    const { fan } = result.current;
    const along = 20 * Math.cos((12 * Math.PI) / 180);
    expect(fan.pulled.get()).toBe(0);
    expect(fan.strain.get()).toBeCloseTo(along / 48);
    expect(Math.hypot(fan.pullX.get(), fan.pullY.get())).toBeCloseTo(along * 0.45);
    expect(onSlip).not.toHaveBeenCalled();
    await send('onUpdate', 0, -66, { passed: 16 });
    expect(onSlip).toHaveBeenCalledWith(0);
    await send('onUpdate', 30, -66, { passed: 16 });
    expect(fan.pullX.get()).toBeCloseTo(30);
    expect(fan.pullY.get()).toBeCloseTo(-60);
    await send('onFinalize', 30, -66);
    expect(onPull).toHaveBeenCalledWith(0);
    expect(onReturn).not.toHaveBeenCalled();
    expect(fan.pulled.get()).toBe(-1);
    expect(fan.gone.get()).toBe(0);
  });

  it('goes back under the hold when let go before it slips, or when the system takes the finger', async () => {
    const { onPull, onReturn, result, send } = await setup({ open: true });
    await pullOut(send, 30);
    await send('onFinalize', 0, -36);
    expect(onReturn).toHaveBeenCalledTimes(1);
    expect(result.current.fan.strain.get()).toBe(0);
    await pullOut(send, 80);
    await send('onFinalize', 0, -86, { success: false });
    expect(onReturn).toHaveBeenCalledTimes(2);
    expect(onPull).not.toHaveBeenCalled();
    expect(result.current.fan.pullY.get()).toBe(0);
  });

  it('pulls nothing out of a shut fan, nor what is not to be pulled', async () => {
    const shut = await setup();
    await pullOut(shut.send, 80);
    expect(shut.onSlip).not.toHaveBeenCalled();
    const fixed = await setup({ open: true, pullable: 0 });
    await pullOut(fixed.send, 80);
    expect(fixed.onSlip).not.toHaveBeenCalled();
  });

  it('knows a tap from a drag, and leaves the keys to the buttons', async () => {
    const { onHold, onTap, send } = await setup({ open: true });
    await send('onBegin', 0, 0, { pointerType: PointerType.KEY });
    await send('onFinalize', 0, 0, { pointerType: PointerType.KEY });
    expect(onHold).not.toHaveBeenCalled();
    await send('onBegin', 0, 0, { from: [60, -40] });
    await send('onFinalize');
    expect(onTap).toHaveBeenCalledWith(3);
    await send('onBegin');
    await send('onFinalize', 0, 30);
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it('turns its items about the pivot, and stands them in a row with reduced motion', async () => {
    const { rerender, result } = await setup({ rests: [0, 3, 0, 0], hangs: [0, 8, 0, 0] });
    expect(result.current.style).toMatchObject({
      transformOrigin: '100px 200px',
      transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '11deg' }],
    });
    await rerender({ open: true });
    await rerender({ open: true });
    expect(result.current.style.transform).toContainEqual({ rotate: '18deg' });
    mockStill = true;
    const row = await setup({ open: true, rtl: true });
    expect(row.result.current.style.transform).toEqual([{ translateX: -44 }, { translateY: 0 }, { rotate: '0deg' }]);
  });

  it('lets one go for a button, and is the same fan until something in it changes', async () => {
    const { onPull, rerender, result } = await setup({ open: true });
    const { fan } = result.current;
    await act(() => fan.drop(2));
    expect(onPull).toHaveBeenCalledWith(2);
    expect(fan.pulled.get()).toBe(-1);
    await rerender({ open: true });
    expect(result.current.fan).toBe(fan);
  });

  it('parts a little for a mouse, only while shut', async () => {
    const { rerender, result } = await setup();
    await act(() => result.current.fan.peek(4));
    expect(result.current.fan.open.get()).toBeCloseTo(4 / 66);
    await rerender({ open: true });
    await act(() => result.current.fan.peek(0));
    expect(result.current.fan.open.get()).toBe(1);
  });
});
