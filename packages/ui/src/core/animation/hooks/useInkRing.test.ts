import { renderHook } from '@testing-library/react-native';

import type { InkRingState } from '@/core/animation/animation.types';
import { inkHead, inkLength } from '@/core/animation/ink.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { halfTurn, useInkRing } from './useInkRing';

const { springs } = lightTheme.motion;

const ringAt = (state: InkRingState, at?: number, settled?: boolean) =>
  renderHook(
    (props: { state: InkRingState; at?: number }) => useInkRing(props.state, { ...props, size: 72, stroke: 4, springs, settled }),
    {
      initialProps: { state, at },
    }
  );

type Ring = Awaited<ReturnType<typeof ringAt>>['result'];
const tailOf = ({ current: { ink } }: Ring) => inkHead(ink) - inkLength(ink);
const lengthOf = ({ current: { ink } }: Ring) => inkLength(ink);

// An empty half isn't drawn: its end would show as a hair along the ring's middle.
it.each([
  [0, 0, '-135deg', 0, '45deg'],
  [0.25, 1, '-45deg', 0, '45deg'],
  [0.75, 1, '45deg', 1, '135deg'],
  [1, 1, '45deg', 1, '225deg'],
])('at %d of a ring its halves show and turn: %d to %s, %d to %s', (at, rightShown, right, leftShown, left) => {
  expect(halfTurn(-135, at)).toEqual({ opacity: rightShown, transform: [{ rotate: right }] });
  expect(halfTurn(45, at - 0.5)).toEqual({ opacity: leftShown, transform: [{ rotate: left }] });
});

describe('useInkRing', () => {
  it('closes with its tail where it was', async () => {
    const { result, rerender } = await ringAt('orbit');
    const tail = tailOf(result);
    await rerender({ state: 'closed' });
    expect(lengthOf(result)).toBeCloseTo(1);
    expect(tailOf(result)).toBeCloseTo(tail);
  });

  it('drains with its head where it was, then lets it fall', async () => {
    const { result, rerender } = await ringAt('orbit');
    const head = inkHead(result.current.ink);
    await rerender({ state: 'drained' });
    expect(lengthOf(result)).toBeCloseTo(0);
    expect(inkHead(result.current.ink)).toBeCloseTo(head);
    expect(result.current.drop.get()).toBe(1);
  });

  it('goes on to the next whole turn to measure an amount, never back', async () => {
    const { result, rerender } = await ringAt('orbit');
    result.current.ink.clock.set(0.6);
    const tail = tailOf(result);
    await rerender({ state: 'value', at: 0.4 });
    expect(tailOf(result)).toBeGreaterThanOrEqual(tail);
    expect(tailOf(result)).toBeCloseTo(Math.round(tailOf(result)));
    expect(lengthOf(result)).toBeCloseTo(0.4);
    const start = tailOf(result);
    await rerender({ state: 'value', at: 0.9 });
    expect(tailOf(result)).toBeCloseTo(start);
    expect(lengthOf(result)).toBeCloseTo(0.9);
  });

  it('starts from a dot again after it fell, and mounts closed when it already is', async () => {
    const { result, rerender } = await ringAt('orbit');
    await rerender({ state: 'drained' });
    await rerender({ state: 'orbit' });
    result.current.ink.clock.set(0);
    expect(result.current.drop.get()).toBe(0);
    expect(lengthOf(result)).toBeCloseTo(0.12);
    const settled = await ringAt('closed', undefined, true);
    expect(lengthOf(settled.result)).toBe(1);
    expect(settled.result.current.rotor).toMatchObject({ opacity: 1 });
  });
});
