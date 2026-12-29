import { act, renderHook } from '@testing-library/react-native';

import { WHEEL_IDLE_MS, WHEEL_THRESHOLD } from '@/overlays/sheet/sheet.constants';
import type { WheelEventLike } from '@/overlays/sheet/sheet.types';
import { useSheetWheel } from './useSheetWheel';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const setup = async () => {
  const onStep = jest.fn();
  let listener: (e: WheelEventLike) => void = () => {};
  const root = {
    parentElement: null,
    scrollTop: 0,
    scrollHeight: 300,
    clientHeight: 300,
    addEventListener: (_: string, next: typeof listener) => {
      listener = next;
    },
    removeEventListener: () => {},
  };
  const body = { parentElement: root, scrollTop: 0, scrollHeight: 400, clientHeight: 300 };
  await renderHook(() => useSheetWheel({ current: root } as never, true, onStep));
  const wheel = (deltaY: number) => act(() => listener({ target: body, deltaY, preventDefault: jest.fn() } as never));
  return {
    onStep,
    body,
    wheel,
  };
};

describe('useSheetWheel', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    Object.assign(globalThis, { getComputedStyle: () => ({ overflowY: 'auto' }) });
  });
  afterEach(() => {
    jest.useRealTimers();
    Reflect.deleteProperty(globalThis, 'getComputedStyle');
  });

  it('leaves the sheet alone for the rest of a flick that scrolled the content to its end', async () => {
    const { onStep, body, wheel } = await setup();
    await wheel(WHEEL_THRESHOLD);
    body.scrollTop = 100;
    await wheel(WHEEL_THRESHOLD * 2);
    expect(onStep).not.toHaveBeenCalled();
  });

  it('does not close a list wheeled past its end, however often', async () => {
    const { onStep, body, wheel } = await setup();
    body.scrollTop = 100;
    await wheel(WHEEL_THRESHOLD);
    await act(() => jest.advanceTimersByTime(WHEEL_IDLE_MS));
    await wheel(WHEEL_THRESHOLD);
    expect(onStep).not.toHaveBeenCalled();
  });

  it('closes a sheet with nothing to scroll', async () => {
    const { onStep, body, wheel } = await setup();
    body.scrollHeight = 300;
    await wheel(WHEEL_THRESHOLD);
    expect(onStep).toHaveBeenCalledWith(WHEEL_THRESHOLD);
  });

  it('moves the sheet with a flick up from the top of the content', async () => {
    const { onStep, wheel } = await setup();
    await wheel(-WHEEL_THRESHOLD);
    expect(onStep).toHaveBeenCalledWith(-WHEEL_THRESHOLD);
  });
});
