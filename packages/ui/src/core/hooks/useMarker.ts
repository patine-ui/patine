import { useEffect, useReducer, useRef, useState } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { Slot } from '@/core/animation/animation.types';
import { nearestSlot } from '@/core/animation/glide.utils';
import { useGlide } from '@/core/animation/hooks/useGlide';
import { useGlideDrag } from '@/core/animation/hooks/useGlideDrag';
import type { Marker, MarkerLayout } from '@/core/core.types';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { leftKey } from '@/core/utils/style.utils';

/** How far the marker reaches toward the item under the mouse. */
const MARKER_REACH = 4;

interface MarkerOptions {
  /** Lets a hand slide the marker along a row, and gets the item it was let go on */
  onPick?: (value: string) => void;
  /** An item it can pass but not land on */
  isDisabled?: (value: string) => boolean;
}

/**
 * The marker behind the selected item of a row or a column (tabs, segments, a tab bar): it glides to a new one, leans toward the
 * one under the mouse, and jumps into place on first layout. With `onPick` it can be slid there by hand, ticking past each item.
 */
export const useMarker = (
  selected: string | undefined,
  vertical: boolean,
  theme: Theme,
  { onPick, isDisabled }: MarkerOptions = {}
): Marker => {
  const { giveFeedback, giveTick } = useFeedback();
  const rtl = useDirection() === 'rtl';
  const left = leftKey(rtl);
  const { snap, heavy } = theme.motion.springs;
  const glide = useGlide({
    spring: snap,
    trail: heavy,
    keys: vertical ? { place: 'top', length: 'height' } : { place: left, length: 'width' },
    reach: MARKER_REACH,
  });
  const layouts = useRef(new Map<string, MarkerLayout>());
  const [placed, setPlaced] = useState(false);
  const [near, setNear] = useState<string | undefined>();
  const [letGo, release] = useReducer((n: number) => n + 1, 0);
  const slots = useSharedValue<readonly Slot[]>([]);
  const busy = useRef(false);
  const startOf = (layout: MarkerLayout) => (vertical ? layout.y : layout.x);
  const lengthOf = (layout: MarkerLayout) => (vertical ? layout.height : layout.width);

  const inOrder = (from = layouts.current) => [...from].sort(([, a], [, b]) => startOf(a) - startOf(b));
  const toSlots = (items: [string, MarkerLayout][]) =>
    items.map(([, layout]) => ({
      start: startOf(layout),
      length: lengthOf(layout),
    }));
  // Items that have gone keep their layout here until the row is laid out again, so the drag only hears of the ones that report one.
  const draggable = !!onPick && placed && !vertical;
  const drag = useGlideDrag({
    glide,
    slots,
    enabled: draggable,
    spring: snap,
    onGrab: () => {
      busy.current = true;
      setNear(selected);
      giveFeedback('lift', { volume: 0.6 });
    },
    onPass: (index) => {
      const items = inOrder();
      const count = Math.max(1, items.length - 1);
      setNear(items[index]?.[0]);
      giveTick(rtl ? 1 - index / count : index / count);
    },
    onLetGo: (centre, speed) => {
      const open = inOrder().filter(([value]) => value === selected || !isDisabled?.(value));
      const to = open[nearestSlot(toSlots(open), centre)];
      busy.current = false;
      setNear(undefined);
      if (to) glide.glideTo(startOf(to[1]), lengthOf(to[1]), speed);
      if (to && to[0] !== selected) onPick?.(to[0]);
      else giveFeedback('detent', { volume: 0.6 });
      // Runs the effect below, so an app that refuses the new item gets its marker back.
      release();
    },
  });

  const onItemLayout = (value: string, layout: MarkerLayout | null) => {
    if (layout) layouts.current.set(value, layout);
    else layouts.current.delete(value);
    slots.set(toSlots(inOrder()));
    if (!layout || value !== selected) return;
    // A hand that holds the marker keeps it; it settles here once it's let go.
    if (!busy.current) glide.jumpTo(startOf(layout), lengthOf(layout));
    setPlaced(true);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the selection moves or a hand lets go; the values it moves never change
  useEffect(() => {
    const layout = selected === undefined ? undefined : layouts.current.get(selected);
    setPlaced(!!layout);
    if (layout && !busy.current) glide.glideTo(startOf(layout), lengthOf(layout));
  }, [selected, vertical, letGo]);

  return {
    style: glide.style,
    placed,
    drag,
    draggable,
    near,
    onItemLayout,
    onItemHover: (value, over) => {
      const from = selected === undefined ? undefined : layouts.current.get(selected);
      const to = layouts.current.get(value);
      glide.reachFor(over && from && to ? Math.sign(startOf(to) - startOf(from)) : 0);
    },
  };
};
