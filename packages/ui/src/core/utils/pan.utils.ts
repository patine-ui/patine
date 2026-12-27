import type { PanResponderCallbacks, PanResponderInstance } from 'react-native';
import { PanResponder } from 'react-native';

import { REST_MS } from '@/core/core.constants';

/**
 * `PanResponder.create`, letting go with no speed after the finger has held still. React Native keeps the last move's `vx`
 * and `vy` however long it then rests, so a drag, a pause and a release would count as a flick. Any drag that reads the speed
 * uses this one.
 */
export const createPanResponder = (callbacks: PanResponderCallbacks): PanResponderInstance => {
  let movedAt = 0;
  return PanResponder.create({
    ...callbacks,
    onPanResponderGrant: (e, g) => {
      movedAt = Date.now();
      return callbacks.onPanResponderGrant?.(e, g);
    },
    onPanResponderMove: (e, g) => {
      movedAt = Date.now();
      return callbacks.onPanResponderMove?.(e, g);
    },
    onPanResponderRelease: (e, g) => {
      const rested = Date.now() - movedAt > REST_MS;
      return callbacks.onPanResponderRelease?.(e, rested ? { ...g, vx: 0, vy: 0 } : g);
    },
  });
};
