import { createRef } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { useReturnFocus } from './hooks/useReturnFocus';
import { focusReader, justPressed, rememberPress } from './readerFocus';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_ANDROID: true,
}));

const send = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
const trigger = { name: 'trigger' };

beforeEach(() => {
  jest.useFakeTimers();
  send.mockClear();
});
afterEach(() => jest.useRealTimers());

const frame = () => act(async () => jest.advanceTimersByTime(20));

describe('focusReader', () => {
  it('waits for the next frame, when what is drawn has caught up', async () => {
    focusReader(trigger);
    expect(send).not.toHaveBeenCalled();
    await frame();
    expect(send).toHaveBeenCalledWith(trigger, 'focus');
  });

  it('is called off', async () => {
    focusReader(trigger)();
    await frame();
    expect(send).not.toHaveBeenCalled();
  });
});

describe('justPressed', () => {
  it('knows a press for a second', () => {
    rememberPress(trigger);
    expect(justPressed()).toBe(trigger);
    jest.advanceTimersByTime(1000);
    expect(justPressed()).toBeNull();
  });
});

describe('useReturnFocus on Android', () => {
  const show = (open: boolean) =>
    renderHook(({ open: is }: { open: boolean }) => useReturnFocus(is), {
      initialProps: { open },
    });

  it('goes back to what was pressed, once closed', async () => {
    const { rerender } = await show(false);
    rememberPress(trigger);
    await rerender({ open: true });
    rememberPress({ name: 'close' });
    await frame();
    expect(send).not.toHaveBeenCalled();
    await rerender({ open: false });
    await frame();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(trigger, 'focus');
  });

  it('leaves the reader alone when no press opened it', async () => {
    rememberPress(trigger);
    jest.advanceTimersByTime(5000);
    const { rerender } = await show(true);
    await rerender({ open: false });
    await frame();
    expect(send).not.toHaveBeenCalled();
  });

  it('sends nothing once the screen is gone', async () => {
    rememberPress(trigger);
    const { rerender, unmount } = await show(true);
    await rerender({ open: false });
    await unmount();
    await frame();
    expect(send).not.toHaveBeenCalled();
  });

  it('goes where it is told to, over what was pressed, and only once it was open', async () => {
    const menu = { name: 'menu' } as unknown as HostInstance;
    const returnTo = createRef<HostInstance>();
    returnTo.current = menu;
    const { rerender } = await renderHook(({ open }: { open: boolean }) => useReturnFocus(open, returnTo), {
      initialProps: { open: false },
    });
    await frame();
    expect(send).not.toHaveBeenCalled();
    rememberPress(trigger);
    await rerender({ open: true });
    await rerender({ open: false });
    await frame();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(menu, 'focus');
  });

  it('goes back to what was pressed when the place it is told of is gone', async () => {
    const { rerender } = await renderHook(({ open }: { open: boolean }) => useReturnFocus(open, createRef()), {
      initialProps: { open: false },
    });
    rememberPress(trigger);
    await rerender({ open: true });
    await rerender({ open: false });
    await frame();
    expect(send).toHaveBeenCalledWith(trigger, 'focus');
  });
});
