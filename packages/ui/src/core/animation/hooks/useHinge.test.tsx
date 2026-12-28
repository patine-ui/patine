import { useState } from 'react';
import { Text } from 'react-native';

import { act, render, screen } from '@testing-library/react-native';
import { PointerType } from 'react-native-gesture-handler';

import { DragRoot } from '@/core/animation/drag';
import { HingeView } from '@/core/animation/hinge';
import type { Hinge, HingeOptions } from '@/core/animation/hinge.types';
import { useHinge } from './useHinge';

let mockReduced = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

type Handlers = Record<string, (e: object) => void>;

let hinge: Hinge;
let isOpen: boolean;

interface CaseProps extends Partial<HingeOptions> {
  start?: boolean;
  /** An app that says no to every change */
  refuses?: boolean;
}

const Case = ({ start = false, refuses = false, onOpenChange, ...options }: CaseProps) => {
  const [open, setOpen] = useState(start);
  isOpen = open;
  hinge = useHinge({
    height: 88,
    open,
    onOpenChange: (next, by) => {
      onOpenChange?.(next, by);
      if (!refuses) setOpen(next);
    },
    ...options,
  });
  return (
    <DragRoot>
      <HingeView hinge={hinge} cover={<Text>Cover</Text>}>
        <Text>Key</Text>
      </HingeView>
    </DragRoot>
  );
};

/** What a finger, the keyboard and a screen reader find under the cover. */
const shut = () => {
  const box = screen.getByText('Key', { includeHiddenElements: true }).parent;
  const { pointerEvents, accessibilityElementsHidden, importantForAccessibility } = box?.props ?? {};
  expect(accessibilityElementsHidden).toBe(pointerEvents === 'none');
  expect(importantForAccessibility).toBe(pointerEvents === 'none' ? 'no-hide-descendants' : 'auto');
  return pointerEvents === 'none';
};

const setup = async (props: CaseProps = {}) => {
  const calls = { onOpenChange: jest.fn(), onLatch: jest.fn(), onLand: jest.fn() };
  const view = await render(<Case {...calls} {...props} />);
  const update = (more: CaseProps = {}) => view.rerender(<Case {...calls} {...props} {...more} />);
  /** The test's Reanimated looks at its values once a render. */
  const seen = async () => {
    await update();
    await update();
  };
  const send = async (name: string, translationY: number) => {
    const handlers = hinge.gesture.handlers as unknown as Handlers;
    await act(() =>
      handlers[name]?.({
        x: 0,
        y: 80,
        absoluteX: 0,
        absoluteY: translationY,
        translationX: 0,
        translationY,
        pointerType: PointerType.TOUCH,
      })
    );
    await seen();
  };
  const grab = async (to: number) => {
    await send('onBegin', 0);
    await send('onStart', 0);
    await send('onUpdate', to);
  };
  const drag = async (to: number) => {
    await grab(to);
    await send('onFinalize', to);
  };
  const wait = async (ms: number) => {
    await act(() => jest.advanceTimersByTime(ms));
    await seen();
  };
  return {
    ...calls,
    update,
    seen,
    send,
    grab,
    drag,
    wait,
  };
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  mockReduced = false;
});

describe('useHinge', () => {
  it('keeps what is under it out of reach while it is shut and until it is let go past the latch', async () => {
    const { grab, send, onLatch, onOpenChange } = await setup();
    expect(shut()).toBe(true);
    await grab(-50);
    expect(hinge.at.get()).toBeGreaterThan(0.4);
    expect(shut()).toBe(true);
    await send('onUpdate', -80);
    expect(onLatch).toHaveBeenCalledTimes(1);
    expect(shut()).toBe(true);
    await send('onFinalize', -80);
    expect(onOpenChange.mock.calls).toEqual([[true, 'hand']]);
    expect(hinge.at.get()).toBe(1);
    expect(shut()).toBe(false);
  });

  it('falls when it is let go before the latch', async () => {
    const { drag, onLand, onLatch, onOpenChange } = await setup();
    await drag(-50);
    expect(hinge.at.get()).toBe(0);
    expect(shut()).toBe(true);
    expect(onLand).toHaveBeenCalledTimes(1);
    expect(onLatch).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('is out of reach again the moment a finger brings the cover down past the latch', async () => {
    const { grab, send, onOpenChange } = await setup({ start: true });
    expect(shut()).toBe(false);
    await grab(100);
    expect(shut()).toBe(true);
    await send('onFinalize', 100);
    expect(onOpenChange.mock.calls).toEqual([[false, 'hand']]);
  });

  it('falls by itself when its time is up', async () => {
    const { drag, wait, onOpenChange } = await setup();
    await drag(-80);
    await wait(2400);
    expect(shut()).toBe(false);
    await wait(100);
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'time');
    expect(shut()).toBe(true);
    expect(hinge.at.get()).toBe(0);
  });

  it('stops the clock while it is paused, and goes on with what was left', async () => {
    const { update, wait } = await setup({ start: true, holdFor: 1000 });
    await wait(600);
    await update({ paused: true });
    await act(() => jest.advanceTimersByTime(5000));
    expect(isOpen).toBe(true);
    await update({ paused: false });
    await act(() => jest.advanceTimersByTime(399));
    expect(isOpen).toBe(true);
    await act(() => jest.advanceTimersByTime(1));
    expect(isOpen).toBe(false);
  });

  it('never falls out of a hand, and has its whole time again after one', async () => {
    const { grab, send, wait } = await setup({ start: true, holdFor: 1000 });
    await wait(900);
    // Down past the latch and up again, still held.
    await grab(100);
    await send('onUpdate', 0);
    await wait(5000);
    expect(isOpen).toBe(true);
    await send('onFinalize', 0);
    await wait(900);
    expect(isOpen).toBe(true);
    await wait(100);
    expect(isOpen).toBe(false);
  });

  it('stays up without a time', async () => {
    const { wait } = await setup({ start: true, holdFor: null });
    await wait(60_000);
    expect(shut()).toBe(false);
  });

  it('comes back when the app says no, and nothing under it is reached', async () => {
    const { drag, wait } = await setup({ refuses: true });
    await drag(-80);
    expect(shut()).toBe(true);
    await wait(1);
    expect(hinge.at.get()).toBe(0);
  });

  it('opens and closes from code, once each', async () => {
    const { seen, onOpenChange } = await setup();
    await act(() => hinge.open());
    await seen();
    expect(shut()).toBe(false);
    await act(() => hinge.open());
    await act(() => hinge.close());
    await seen();
    expect(shut()).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([
      [true, 'code'],
      [false, 'code'],
    ]);
  });

  it('can’t be lifted while it is disabled, and shuts away what is under an open one', async () => {
    const { update, onOpenChange } = await setup({ disabled: true });
    await act(() => hinge.open());
    expect(onOpenChange).not.toHaveBeenCalled();
    await update({ disabled: false });
    await act(() => hinge.open());
    await update({ disabled: false });
    await update({ disabled: false });
    expect(shut()).toBe(false);
    await update({ disabled: true });
    expect(shut()).toBe(true);
  });

  it('is lifted the other way from a hinge at the bottom', async () => {
    const { drag } = await setup({ edge: 'bottom' });
    await drag(-80);
    expect(isOpen).toBe(false);
    await drag(80);
    expect(isOpen).toBe(true);
  });

  it('fades and slides off with reduce motion, with its time still running', async () => {
    mockReduced = true;
    const { drag, wait } = await setup();
    await drag(-80);
    expect(hinge.coverStyle).toMatchObject({ opacity: 0, transform: [{ translateY: -88 }] });
    expect(shut()).toBe(false);
    await wait(2500);
    expect(shut()).toBe(true);
  });
});
