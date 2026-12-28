import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';
import { makeMutable } from 'react-native-reanimated';

import { useZoom } from './useZoom';

// The finger is still 100 from the middle of the screen; the picture under it, scaled, says something else.
const touch = (pageX: number, locationX: number) => ({
  pageX,
  pageY: 400,
  locationX,
  locationY: 400,
});
const event = (...touches: ReturnType<typeof touch>[]) => ({ nativeEvent: { touches } }) as unknown as GestureResponderEvent;
const still = {
  dx: 0,
  dy: 0,
} as PanResponderGestureState;

describe('useZoom', () => {
  it('measures a pinch on the screen, not in the picture it is scaling', async () => {
    const create = jest.spyOn(PanResponder, 'create');
    const onZoomChange = jest.fn();
    const { result } = await renderHook(() =>
      useZoom({
        active: true,
        command: null,
        swipeToClose: true,
        pulled: makeMutable(0),
        spring: {
          damping: 20,
          stiffness: 200,
          mass: 1,
        },
        onZoomChange,
        onDismiss: jest.fn(),
      })
    );
    result.current.onLayout({ nativeEvent: { layout: { width: 400, height: 800 } } } as never);
    const responder = create.mock.calls[0]?.[0] as PanResponderCallbacks;
    await act(() => {
      responder.onPanResponderGrant?.(event(touch(150, 150), touch(250, 250)), still);
      responder.onPanResponderMove?.(event(touch(100, 150), touch(300, 250)), still);
      responder.onPanResponderMove?.(event(touch(100, 175), touch(300, 225)), still);
    });
    expect(result.current.scale.get()).toBe(2);
    // And the viewer around it hears once, not on every move.
    expect(onZoomChange.mock.calls).toEqual([[true]]);
  });

  it('takes the click Safari sends after a pinch for no tap', async () => {
    const create = jest.spyOn(PanResponder, 'create');
    create.mockClear();
    const { result } = await renderHook(() =>
      useZoom({
        active: true,
        command: null,
        swipeToClose: true,
        pulled: makeMutable(0),
        spring: {
          damping: 20,
          stiffness: 200,
          mass: 1,
        },
        onZoomChange: jest.fn(),
        onDismiss: jest.fn(),
      })
    );
    result.current.onLayout({ nativeEvent: { layout: { width: 400, height: 800 } } } as never);
    const responder = create.mock.calls[0]?.[0] as PanResponderCallbacks;
    await act(() => {
      responder.onPanResponderGrant?.(event(touch(150, 150), touch(250, 250)), still);
      responder.onPanResponderMove?.(event(touch(100, 150), touch(300, 250)), still);
      responder.onPanResponderRelease?.(event(), still);
      result.current.onPress({ nativeEvent: { pointerType: 'mouse' } } as unknown as GestureResponderEvent);
    });
    expect(result.current.scale.get()).toBe(2);
  });
});
