import { act, renderHook } from '@testing-library/react-native';
import { PointerType } from 'react-native-gesture-handler';

import type { PeelOptions } from '@/core/animation/peel.types';
import { usePeel } from './usePeel';

let mockStill = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockStill }));
// Arrives at once, so what is tested is where it was sent.
jest.mock('@/core/animation/feel.utils', () => ({
  ...jest.requireActual('@/core/animation/feel.utils'),
  settle: (value: { set: (to: number) => void }, to: number) => value.set(to),
  onJS: (fn: unknown) => fn,
  onUI: (fn: unknown) => fn,
}));

interface Move {
  absoluteX: number;
  absoluteY: number;
  translationX: number;
  translationY: number;
  pointerType: PointerType;
}
type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: Move) => void>;

const SHEET: PeelOptions = { width: 300, height: 400, corner: 'bottom-end', rtl: false, open: false, reveal: 150, rest: 20 };

const setup = async (options: Partial<PeelOptions> = {}) => {
  const calls = { onOpenChange: jest.fn(), onCross: jest.fn(), onLift: jest.fn() };
  const hook = await renderHook((props: PeelOptions) => usePeel(props), { initialProps: { ...SHEET, ...calls, ...options } });
  let time = 1000;
  jest.spyOn(Date, 'now').mockImplementation(() => time);
  const send = (name: keyof Handlers, x: number, y: number, passed = 0, pointerType = PointerType.TOUCH) =>
    act(() => {
      time += passed;
      (hook.result.current.gesture.handlers as unknown as Handlers)[name]({
        absoluteX: x,
        absoluteY: y,
        translationX: x,
        translationY: y,
        pointerType,
      });
    });
  const corner = async () => {
    await hook.rerender({ ...SHEET, ...calls, ...options });
    const { x, y } = hook.result.current;
    return [Math.round(x.get()), Math.round(y.get())];
  };
  const take = async () => {
    await send('onBegin', 0, 0);
    await send('onStart', 0, 0);
  };
  return {
    ...calls,
    ...hook,
    send,
    corner,
    take,
  };
};

describe('usePeel', () => {
  afterEach(() => {
    mockStill = false;
    jest.restoreAllMocks();
  });

  it('keeps the corner under the finger, there and back', async () => {
    const { corner, onLift, send, take } = await setup();
    expect(await corner()).toEqual([280, 380]);
    await take();
    expect(onLift).toHaveBeenCalledTimes(1);
    await send('onUpdate', -100, -90, 100);
    expect(await corner()).toEqual([180, 290]);
    await send('onUpdate', -40, -20, 100);
    expect(await corner()).toEqual([240, 360]);
  });

  it('has the first hop of a quick finger, less the points a drag starts after', async () => {
    const { corner, send } = await setup();
    await send('onBegin', 0, 0);
    await send('onStart', -104, -94);
    expect(await corner()).toEqual([180, 290]);
    await send('onUpdate', -124, -94, 16);
    expect(await corner()).toEqual([160, 290]);
  });

  it('mirrors from right to left', async () => {
    const { corner, send, take } = await setup({ rtl: true });
    await take();
    await send('onUpdate', 100, -90, 100);
    expect(await corner()).toEqual([120, 290]);
  });

  it('opens when let go past the line, and says when it crosses it', async () => {
    const { onCross, onOpenChange, send, take } = await setup();
    await take();
    await send('onUpdate', -20, -200, 1000);
    expect(onCross.mock.calls).toEqual([[true]]);
    await send('onFinalize', -20, -200);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('goes back when let go before the line, unless it is flicked', async () => {
    const { corner, onOpenChange, send, take } = await setup();
    await take();
    await send('onUpdate', -40, -40, 1000);
    await send('onFinalize', -40, -40);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(await corner()).toEqual([280, 380]);
    await take();
    await send('onUpdate', -40, -40, 16);
    await send('onFinalize', -40, -40);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('goes back when the app leaves `open` as it was', async () => {
    const { corner, onOpenChange, send, take } = await setup();
    await take();
    await send('onUpdate', -20, -250, 1000);
    await send('onFinalize', -20, -250);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(await corner()).toEqual([280, 380]);
  });

  it('leaves Enter and Space, and a tap, to the button in the corner', async () => {
    const { onLift, onOpenChange, send } = await setup();
    await send('onBegin', 0, 0, 0, PointerType.KEY);
    await send('onFinalize', 0, 0, 0, PointerType.KEY);
    await send('onBegin', 0, 0);
    await send('onFinalize', 0, 0);
    expect(onLift).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('only goes up and down with no lean', async () => {
    const { corner, result, send, take } = await setup({ lean: 0 });
    await take();
    await send('onUpdate', -100, -90, 100);
    expect(await corner()).toEqual([300, 290]);
    expect(result.current.foldAngle.get()).toBeCloseTo(0);
  });

  it('folds nothing with reduce motion, and still opens for a drag', async () => {
    mockStill = true;
    const { corner, onOpenChange, send, take } = await setup();
    await take();
    await send('onUpdate', -20, -250, 1000);
    expect(await corner()).toEqual([280, 380]);
    await send('onFinalize', -20, -250);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('asks to open or close, and not while disabled', async () => {
    const shut = await setup();
    await act(() => shut.result.current.toggle());
    expect(shut.onOpenChange).toHaveBeenCalledWith(true);
    const off = await setup({ disabled: true });
    await act(() => off.result.current.toggle());
    expect(off.onOpenChange).not.toHaveBeenCalled();
  });

  it('gives an open corner a little way back toward flat, and returns it', async () => {
    const { corner, result, send } = await setup({ open: true });
    const open = await corner();
    const [x = 0, y = 0] = open;
    await act(() => result.current.lift(10));
    const [toX = 0, toY = 0] = await corner();
    expect(Math.abs(Math.hypot(toX - x, toY - y) - 10)).toBeLessThan(1);
    await act(() => result.current.lift());
    expect(await corner()).toEqual(open);
    await send('onBegin', 0, 0);
    await act(() => result.current.lift(10));
    expect(await corner()).toEqual(open);
  });
});
