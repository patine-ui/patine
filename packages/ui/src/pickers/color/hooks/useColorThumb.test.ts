import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation/feel.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { useColorThumb } from './useColorThumb';

jest.mock('@/core/animation/feel.utils', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation/feel.utils'),
}));

const at = (locationX: number, locationY: number) => ({ nativeEvent: { locationX, locationY } }) as unknown as GestureResponderEvent;
const moved = (dx: number, dy: number) =>
  ({
    dx,
    dy,
  }) as PanResponderGestureState;

describe('useColorThumb', () => {
  afterEach(() => jest.restoreAllMocks());

  it('stays under the finger while dragged, and springs when sent', async () => {
    const create = jest.spyOn(PanResponder, 'create');
    const onMove = jest.fn();
    const { result, rerender } = await renderHook(({ x }: { x: number }) => useColorThumb({ x, y: 0, onMove, theme: lightTheme }), {
      initialProps: { x: 0 },
    });
    const responder = create.mock.calls[0]?.[0] as PanResponderCallbacks;
    const spring = jest.spyOn(animation, 'springTo');
    await act(() => result.current.trackProps.onLayout({ nativeEvent: { layout: { width: 100, height: 100 } } } as never));
    await act(() => {
      responder.onPanResponderGrant?.(at(20, 0), moved(0, 0));
      responder.onPanResponderMove?.(at(20, 0), moved(30, 10));
    });
    expect(onMove).toHaveBeenLastCalledWith(0.5, 0.1);
    await rerender({ x: 0.5 });
    // Its press grows it on a spring; its place has none.
    expect(spring).not.toHaveBeenCalledWith(expect.anything(), 0.5, expect.anything());
    await act(() => responder.onPanResponderRelease?.(at(50, 10), moved(30, 10)));
    await rerender({ x: 0.9 });
    expect(spring).toHaveBeenCalledWith(expect.anything(), 0.9, lightTheme.motion.springs.snap);
  });
});
