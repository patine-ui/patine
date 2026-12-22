import { useEffect, useRef, useState } from 'react';
import type { KeyDownEvent, LayoutChangeEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { catchValue, spring, useAnimatedValue } from '@/core/animation';
import { IS_WEB } from '@/core/core.constants';
import { useDrag } from '@/core/hooks/useDrag';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { SWIPE_LOOK, SWIPE_SIDE } from '@/display/swipeable/swipeable.constants';
import type { SwipeAction, SwipeableRowProps, SwipeSide } from '@/display/swipeable/swipeable.types';
import { clampOffset, isFullSwipe, openOffset, rawOffset, releaseSwipe } from '@/display/swipeable/swipeable.utils';

interface OpenRow {
  close: () => void;
}

// ponytail: one open row app-wide, as iOS has it; a group context if two lists on one screen need their own.
let openRow: OpenRow | null = null;

const NO_ACTIONS: readonly SwipeAction[] = [];

type Params = Pick<SwipeableRowProps, 'leadingActions' | 'trailingActions' | 'fullSwipe' | 'disabled' | 'onOpenChange'> & { theme: Theme };

/**
 * A row's swipe: it follows the finger up to its actions and resists past them, opens or closes on release, runs the
 * outermost action on a long swipe, and closes any other open row as it opens. Arrow keys open it on the web.
 */
export const useSwipeable = ({
  leadingActions = NO_ACTIONS,
  trailingActions = NO_ACTIONS,
  fullSwipe = false,
  disabled = false,
  onOpenChange,
  theme,
}: Params) => {
  const look = SWIPE_LOOK;
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState<SwipeSide | null>(null);
  const [revealed, setRevealed] = useState<SwipeSide | null>(null);
  const [armed, setArmed] = useState(false);
  const x = useAnimatedValue(0);
  const offset = useRef({ base: 0, current: 0, held: false }).current;
  const bounds = {
    leading: leadingActions.length * look.actionWidth,
    trailing: trailingActions.length * look.actionWidth,
    width,
    full: fullSwipe,
    resistance: look.resistance,
  };
  const { snap } = theme.motion.springs;
  // Everything here counts toward the row's end; a finger and the drawing count toward the right.
  const toEnd = useDirection() === 'rtl' ? -1 : 1;

  const self = useRef<OpenRow>({ close: () => {} }).current;
  const settle = (side: SwipeSide | null, velocity?: number) => {
    offset.current = openOffset(side, bounds);
    // A spring taking over from another keeps its release velocity, which is long spent.
    x.stopAnimation();
    // Clamped as it closes: past 0 it would show the empty side.
    spring(x, offset.current, { shape: snap, velocity, clamp: !side }).start(({ finished }) => {
      if (finished && !side) setRevealed(null);
    });
    setArmed(false);
    if (side) {
      setRevealed(side);
      if (openRow && openRow !== self) openRow.close();
      openRow = self;
    } else if (openRow === self) openRow = null;
    if (side !== open) {
      setOpen(side);
      onOpenChange?.(side);
    }
  };
  self.close = () => settle(null);
  useEffect(
    () => () => {
      if (openRow === self) openRow = null;
    },
    [self]
  );

  const run = (action: SwipeAction) => {
    settle(null);
    action.onPress();
  };

  // The edge action takes the whole row: slide it out, run the action, then come back in case the row stays.
  const runFull = (side: SwipeSide, velocity: number) => {
    const action = (side === SWIPE_SIDE.leading ? leadingActions : trailingActions)[0];
    if (!action) return settle(null);
    offset.current = side === SWIPE_SIDE.leading ? width : -width;
    spring(x, offset.current, { shape: snap, velocity, clamp: true }).start(({ finished }) => {
      if (!finished) return;
      action.onPress();
      settle(null);
    });
  };

  const drag = useDrag({
    onStart: () => {
      // Caught mid-flight, it carries on from where it is. The native driver answers a moment later; until then it holds still.
      offset.base = offset.current;
      offset.held = false;
      catchValue(x, (at) => {
        offset.base = rawOffset(at, bounds);
        offset.held = true;
      });
      if (openRow && openRow !== self) openRow.close();
    },
    onMove: ({ dx }) => {
      if (!offset.held) return;
      const next = clampOffset(offset.base + dx * toEnd, bounds);
      offset.current = next;
      x.setValue(next);
      const side = next > 0 ? SWIPE_SIDE.leading : next < 0 ? SWIPE_SIDE.trailing : revealed;
      if (side !== revealed) setRevealed(side);
      const full = isFullSwipe(next, bounds);
      if (full !== armed) setArmed(full);
    },
    onEnd: ({ dx, vx }) => {
      const raw = offset.base + dx * toEnd;
      const speed = vx * toEnd;
      if (offset.held) offset.current = clampOffset(raw, bounds);
      const release = releaseSwipe(offset.current, speed, bounds);
      if (release.kind === 'full') runFull(release.side, speed);
      // How far the row itself would go in the next ms: less than the finger past its actions, nothing where it's pinned.
      else settle(release.kind === 'open' ? release.side : null, clampOffset(raw + speed, bounds) - clampOffset(raw, bounds));
    },
    onCancel: () => settle(open),
  });

  const onKeyDown = (e: KeyDownEvent) => {
    if (e.target !== e.currentTarget) return;
    const { key } = e.nativeEvent;
    const [toLeading, toTrailing] = toEnd === 1 ? [KEY.right, KEY.left] : [KEY.left, KEY.right];
    const side =
      key === toTrailing && trailingActions.length
        ? SWIPE_SIDE.trailing
        : key === toLeading && leadingActions.length
          ? SWIPE_SIDE.leading
          : key === 'Escape' && open
            ? null
            : undefined;
    if (side === undefined) return;
    e.preventDefault();
    settle(side === open ? null : side);
  };

  return {
    x,
    toEnd,
    open,
    revealed,
    armed,
    look,
    run,
    close: () => settle(null),
    panHandlers: disabled ? {} : drag,
    keys: IS_WEB && !disabled ? { focusable: true, onKeyDown } : {},
    onLayout: (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width),
  };
};
