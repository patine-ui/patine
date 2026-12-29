import { Text } from 'react-native';

import { act, render, renderHook, screen } from '@testing-library/react-native';
import { PointerType } from 'react-native-gesture-handler';

import { FlipView } from '@/core/animation/flip';
import type { FlipOptions } from '@/core/animation/flip.types';
import { useFlip } from './useFlip';
import * as motion from './useReducedMotion';

type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: object) => void>;

const setup = async (more: Partial<FlipOptions> = {}) => {
  const calls = { onLand: jest.fn(), onLetGo: jest.fn(), onTap: jest.fn() };
  const hook = await renderHook((props: Partial<FlipOptions>) => useFlip({ count: 5, index: 4, ...calls, ...more, ...props }), {
    initialProps: {},
  });
  let time = 1000;
  jest.spyOn(Date, 'now').mockImplementation(() => time);
  const send = async (name: keyof Handlers, translationY: number, passed = 0) => {
    const handlers = hook.result.current.gesture.handlers as unknown as Handlers;
    await act(() => {
      time += passed;
      handlers[name]({ x: 0, y: 30, absoluteX: 0, absoluteY: translationY, translationX: 0, translationY, pointerType: PointerType.TOUCH });
    });
  };
  return {
    ...calls,
    send,
    at: () => hook.result.current.at.get(),
    flip: () => hook.result.current,
    update: hook.rerender,
  };
};

afterEach(() => jest.restoreAllMocks());

describe('useFlip', () => {
  it('goes to a new face by itself, and says it landed there', async () => {
    const { at, flip, onLand, onLetGo, update } = await setup();
    expect(at()).toBe(4);
    await update({ count: 6, index: 5 });
    await update({ count: 6, index: 5 });
    expect(at()).toBe(5);
    expect(flip().lower).toBe(5);
    expect(onLand).toHaveBeenCalledWith(5, 'self');
    expect(onLetGo).not.toHaveBeenCalled();
  });

  it('has the flap under the finger at every angle, and rests on the nearest face', async () => {
    const { at, onLand, onLetGo, send, update } = await setup();
    await send('onBegin', 0);
    await send('onStart', -6);
    await send('onUpdate', -6 - 14, 100);
    expect(at()).toBeCloseTo(3.75);
    await send('onUpdate', -6 - 14 - 56 * 1.5, 1000);
    expect(at()).toBeCloseTo(2.25);
    await update({});
    expect(onLand).toHaveBeenLastCalledWith(3, 'hand');
    await send('onFinalize', -110, 500);
    expect(at()).toBe(2);
    expect(onLetGo).toHaveBeenCalledWith(2);
  });

  it('is not moved from under a finger, nor from where a hand left it by a face added at the end', async () => {
    const { at, send, update } = await setup();
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', -28, 1000);
    await update({ count: 6, index: 5 });
    expect(at()).toBeCloseTo(3.5);
    await send('onUpdate', -56, 1000);
    await send('onFinalize', -56, 500);
    expect(at()).toBe(3);
    await update({ count: 7, index: 5 });
    expect(at()).toBe(3);
    await update({ count: 7, index: 6 });
    expect(at()).toBe(6);
  });

  it('only gives a little past its ends', async () => {
    const { at, onLetGo, send } = await setup();
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', 300, 100);
    expect(at()).toBeGreaterThan(4.09);
    expect(at()).toBeLessThan(4.1);
    await send('onFinalize', 300, 500);
    expect(at()).toBe(4);
    expect(onLetGo).toHaveBeenCalledWith(4);
  });

  it('is pressed, and goes on to where it was going', async () => {
    const { at, flip, onLetGo, onTap, send } = await setup();
    await act(() => flip().flipTo(1));
    expect(at()).toBe(1);
    await send('onBegin', 0);
    await send('onFinalize', 0);
    expect(onTap).toHaveBeenCalledTimes(1);
    expect(onLetGo).not.toHaveBeenCalled();
    expect(at()).toBe(1);
  });

  it('steps a whole face at a time with reduced motion', async () => {
    jest.spyOn(motion, 'useReducedMotion').mockReturnValue(true);
    const { at, onLetGo, send } = await setup();
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', -20, 100);
    expect(at()).toBe(4);
    await send('onUpdate', -40, 100);
    expect(at()).toBe(3);
    await send('onFinalize', -40);
    expect(onLetGo).toHaveBeenCalledWith(3);
  });

  it('stands on the new last face when the one it stood on is gone', async () => {
    const { at, update } = await setup();
    await update({ count: 2, index: 1 });
    expect(at()).toBe(1);
  });
});

const Board = (props: Partial<FlipOptions>) => {
  const flip = useFlip({ count: 3, index: 2, ...props });
  return <FlipView flip={flip} height={64} renderFace={(index) => <Text>{`face ${index}`}</Text>} />;
};

describe('FlipView', () => {
  const faces = () => screen.queryAllByText(/face/, { includeHiddenElements: true }).map((each) => each.children[0]);

  it('draws the face it is on and the next, each in two halves, and nothing past an end', async () => {
    await render(<Board index={1} />);
    expect(faces()).toEqual(['face 2', 'face 1', 'face 1', 'face 2']);
    await screen.rerender(<Board count={0} index={-1} />);
    await screen.rerender(<Board count={0} index={-1} />);
    expect(faces()).toEqual([]);
  });

  it('takes no touch itself: a browser drops a drag that began on a face that is gone', async () => {
    await render(<Board />);
    expect(screen.root).toHaveStyle({ pointerEvents: 'none' });
  });

  it('puts one whole face over the other with reduced motion', async () => {
    jest.spyOn(motion, 'useReducedMotion').mockReturnValue(true);
    await render(<Board index={0} />);
    expect(faces()).toEqual(['face 0']);
    await screen.rerender(<Board index={1} />);
    await screen.rerender(<Board index={1} />);
    expect(faces()).toEqual(['face 0', 'face 1']);
    // Back again it is a face that comes, not the one that lay under.
    const under = screen.getByText('face 0', { includeHiddenElements: true });
    await screen.rerender(<Board index={0} />);
    await screen.rerender(<Board index={0} />);
    expect(faces()).toEqual(['face 1', 'face 0']);
    expect(screen.getByText('face 0', { includeHiddenElements: true })).not.toBe(under);
  });
});
