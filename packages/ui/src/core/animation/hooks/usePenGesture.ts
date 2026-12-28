import { useMemo } from 'react';

import { Gesture } from 'react-native-gesture-handler';

import { onJS } from '@/core/animation/feel.utils';
import { useCalls } from './useCalls';

export interface PenGestureOptions {
  enabled: boolean;
  /** Where the pen landed, in its view's points */
  onDown: (x: number, y: number) => void;
  /** Where it is now, in the same points */
  onMove: (x: number, y: number) => void;
  onUp: () => void;
}

/**
 * A pen's gesture, for a `DragArea`: it has the finger from the moment it lands, so no scroll view or sheet around it
 * moves while it draws.
 */
export const usePenGesture = ({ enabled, ...events }: PenGestureOptions) => {
  const { onDown, onMove, onUp } = useCalls(events);
  return useMemo(() => {
    return (
      Gesture.Pan()
        .withTestId('pen')
        .enabled(enabled)
        .maxPointers(1)
        .manualActivation(true)
        .onTouchesDown((e, manager) => {
          'worklet';
          manager.begin();
          manager.activate();
          const touch = e.allTouches[0];
          if (touch && e.numberOfTouches === 1) onJS(onDown)(touch.x, touch.y);
        })
        // The raw touches, not the pan's own events: on Android those can report where the finger is by then, not where it landed.
        .onTouchesMove((e) => {
          'worklet';
          const touch = e.allTouches[0];
          if (touch) onJS(onMove)(touch.x, touch.y);
        })
        .onFinalize(() => {
          'worklet';
          onJS(onUp)();
        })
    );
  }, [enabled, onDown, onMove, onUp]);
};
