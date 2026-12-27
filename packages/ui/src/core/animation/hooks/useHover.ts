import { useEffect, useMemo } from 'react';

import { type SharedValue, useSharedValue, withSpring } from 'react-native-reanimated';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { IS_WEB } from '@/core/core.constants';

const { snap } = SIGNATURE_SPRINGS;

export interface Hover {
  /** 0 away, 1 under a mouse: drive an animated style with it (a lift, a tint, a brighter edge) */
  hover: SharedValue<number>;
  /** Spread on the view a mouse can point at. Empty on a phone */
  hoverProps: {
    // Written out: a hook that hands these on can't name a type this file keeps to itself.
    onPointerEnter?: (event: { nativeEvent: { pointerType?: string } }) => void;
    onPointerLeave?: () => void;
  };
}

/**
 * Tells a piece a mouse is over one of its parts, without a render. Everything a mouse can press or drag answers
 * it with something small: that answer is how a pointer knows a thing is alive before clicking. A finger never
 * sets it, so nothing stays lit after a tap.
 */
export const useHover = (disabled = false): Hover => {
  const hover = useSharedValue(0);
  // Disabled under the mouse, it loses the handlers that would hear it leave.
  useEffect(() => {
    if (disabled) hover.set(withSpring(0, snap));
  }, [disabled, hover]);
  const hoverProps = useMemo<Hover['hoverProps']>(
    () =>
      IS_WEB && !disabled
        ? {
            onPointerEnter: (event) => {
              if (event.nativeEvent.pointerType !== 'touch') hover.set(withSpring(1, snap));
            },
            onPointerLeave: () => hover.set(withSpring(0, snap)),
          }
        : {},
    [hover, disabled]
  );
  return {
    hover,
    hoverProps,
  };
};
