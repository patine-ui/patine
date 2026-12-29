import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState, PanResponderInstance } from 'react-native';
import { PanResponder } from 'react-native';

import { REST_MS, SWIPE } from '@/core/core.constants';
import { beyond } from './track.utils';

type ShouldSet = (e: GestureResponderEvent, g: PanResponderGestureState) => boolean;

const NOWHERE = { dx: 0, dy: 0 };

/**
 * `PanResponder.create` for a drag that stays under the finger, whatever its speed. React Native counts `dx` and `dy` from the event that
 * claimed the drag, and a quick finger is far along by then: here they count from where it came down, less the first `slop` points, so
 * nothing jumps by them. It lets go with no speed after the finger has held still: React Native keeps the last move's `vx` and `vy`
 * however long it then rests, so a drag, a pause and a release would count as a flick. Any drag that reads them uses this one.
 */
export const createPanResponder = (callbacks: PanResponderCallbacks, slop: number = SWIPE.activateDistance): PanResponderInstance => {
  let movedAt = 0;
  /** What the finger went before the move that asked for the drag was over, and what of it the drag starts with */
  let asked = NOWHERE;
  let ahead = NOWHERE;
  const claims =
    (ask: ShouldSet): ShouldSet =>
    (e, g) => {
      const claimed = ask(e, g);
      // Two fingers are told of by the point between them, which goes where neither did.
      if (claimed) asked = g.numberActiveTouches > 1 ? NOWHERE : { dx: beyond(g.dx, slop), dy: beyond(g.dy, slop) };
      return claimed;
    };
  const whole = (g: PanResponderGestureState): PanResponderGestureState =>
    ahead.dx || ahead.dy ? { ...g, dx: g.dx + ahead.dx, dy: g.dy + ahead.dy } : g;
  const { onMoveShouldSetPanResponder: onMove, onMoveShouldSetPanResponderCapture: onMoveCapture } = callbacks;
  return PanResponder.create({
    ...callbacks,
    onStartShouldSetPanResponderCapture: (e, g) => {
      asked = NOWHERE;
      return callbacks.onStartShouldSetPanResponderCapture?.(e, g) ?? false;
    },
    onMoveShouldSetPanResponder: onMove && claims(onMove),
    onMoveShouldSetPanResponderCapture: onMoveCapture && claims(onMoveCapture),
    onPanResponderGrant: (e, g) => {
      movedAt = Date.now();
      ahead = NOWHERE;
      callbacks.onPanResponderGrant?.(e, g);
      ahead = asked;
      // It may rest right here, with no other move to come.
      if (ahead.dx || ahead.dy) callbacks.onPanResponderMove?.(e, whole(g));
    },
    onPanResponderMove: (e, g) => {
      movedAt = Date.now();
      return callbacks.onPanResponderMove?.(e, whole(g));
    },
    onPanResponderRelease: (e, g) => {
      const rested = Date.now() - movedAt > REST_MS;
      return callbacks.onPanResponderRelease?.(e, rested ? { ...whole(g), vx: 0, vy: 0 } : whole(g));
    },
  });
};
