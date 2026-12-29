import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { animatedEvent } from '@/core/animation/animated';
import { USE_NATIVE_DRIVER } from '@/core/animation/animation.constants';
import type { ScrollElement } from '@/core/animation/animation.types';
import { useAnimatedValue } from '@/core/animation/hooks/useAnimatedValue';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useScrollDrag } from '@/core/animation/hooks/useScrollDrag';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { clamp } from '@/core/utils/track.utils';
import { createActiveRow } from '@/pickers/wheel/activeRow';
import { FLING_MS, SETTLE_DELAY, SETTLE_KIND } from '@/pickers/wheel/wheel.constants';
import type { WheelItem } from '@/pickers/wheel/wheel.types';
import {
  alignToLap,
  firstEnabled,
  getLoopLayout,
  getSettleResult,
  offsetToIndex,
  stepEnabled,
  wrapIndex,
} from '@/pickers/wheel/wheel.utils';

interface UseWheelScrollParams<T> {
  items: WheelItem<T>[];
  itemHeight: number;
  loop: boolean;
  value: T | undefined;
  defaultValue: T | undefined;
  isEqual: (a: T, b: T) => boolean;
  onValueChange?: (value: T, index: number) => void;
  onValueChanging?: (value: T, index: number) => void;
  onDragStart?: () => void;
  /** Each row that passes under the band */
  onTick?: () => void;
  scrollEnabled: boolean;
}

/**
 * Drives a snapping wheel list. The scroll position lives in a ref so scroll events never re-render;
 * only the row under the band is, and the rows listen to `activeRow` themselves, so a tick doesn't draw the list again. A loop wheel renders several copies and silently
 * jumps back to the middle copy once it settles near an edge.
 */
export const useWheelScroll = <T>({
  items,
  itemHeight: h,
  loop,
  value,
  defaultValue,
  isEqual,
  onValueChange,
  onValueChanging,
  onDragStart,
  onTick,
  scrollEnabled,
}: UseWheelScrollParams<T>) => {
  const { giveTick } = useFeedback();
  const count = items.length;
  const layout = getLoopLayout(count, loop);

  const indexOfValue = useCallback(
    (v: T | undefined) => (v === undefined ? -1 : items.findIndex((it) => isEqual(it.value, v))),
    [items, isEqual]
  );

  const initialLogical = Math.max(0, indexOfValue(value !== undefined ? value : defaultValue));
  const initialDataIndex = (loop ? layout.middle : 0) + firstEnabled(items, initialLogical);

  const listRef = useRef<FlatList<number>>(null);
  const scrollY = useAnimatedValue(initialDataIndex * h);
  const [activeRow] = useState(() => createActiveRow(initialDataIndex));
  const active = useSyncExternalStore(activeRow.subscribe, activeRow.get, activeRow.get);
  const setActive = activeRow.set;
  const st = useRef({
    tick: initialDataIndex,
    committed: initialDataIndex % Math.max(count, 1),
    y: initialDataIndex * h,
    dragging: false,
    momentum: false,
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
    mounted: false,
    // Where an animated scroll is going, so a second key press steps on from there rather than from the row passing by.
    heading: null as number | null,
    // Placed, or on its way to a value the app set: nobody's hand is on it, so it makes no sound.
    byCode: true,
    settleSoon: () => {},
  }).current;

  const callbacks = useRef({ onValueChange, onValueChanging, onDragStart, onTick });
  callbacks.current = { onValueChange, onValueChanging, onDragStart, onTick };

  const reduced = useReducedMotion();

  // On the web the mouse drags it and lets go at speed, as a finger does, and every step there springs.
  const drag = useScrollDrag({
    enabled: IS_WEB,
    draggable: scrollEnabled && count > 1,
    horizontal: false,
    getElement: () => listRef.current?.getScrollableNode() as ScrollElement | null | undefined,
    onRelease: (offset, speed) => {
      const target = firstEnabled(items, wrapIndex(offsetToIndex(offset + speed * FLING_MS, h, layout.total), Math.max(count, 1)));
      const dataIndex = alignToLap(offsetToIndex(offset + speed * FLING_MS, h, layout.total), target, count, loop);
      st.heading = dataIndex;
      st.byCode = false;
      return dataIndex * h;
    },
  });

  const scrollToData = useCallback(
    (dataIndex: number, animated: boolean) => {
      if (animated) st.byCode = false;
      if (IS_WEB && animated && !reduced) drag.glideTo(dataIndex * h);
      else {
        // A glide still landing would pull the jump back.
        drag.stop();
        listRef.current?.scrollToOffset({ offset: dataIndex * h, animated: animated && !reduced });
        // A list that is there already says nothing, and nothing would settle it.
        if (animated) st.settleSoon();
      }
      st.heading = animated ? dataIndex : null;
      if (!animated) {
        st.y = dataIndex * h;
        scrollY.setValue(st.y);
        st.tick = dataIndex;
        setActive(dataIndex);
      }
    },
    [drag, h, reduced, scrollY, setActive, st]
  );

  const scrollToLogical = useCallback(
    (logicalIndex: number, animated: boolean) => scrollToData(alignToLap(st.tick, logicalIndex, count, loop), animated),
    [count, loop, scrollToData, st]
  );

  const settle = useCallback(() => {
    if (count === 0 || st.dragging || st.momentum || drag.isHeld()) return;
    // A busy page can stall the browser's smooth scroll long enough to look settled on a row it was only passing. A busy phone loses the last
    // scroll event, and the rows stay drawn for a place that the list has left.
    if (st.heading !== null) {
      const row = clamp(st.heading, 0, layout.total - 1);
      if (st.y !== row * h) scrollToData(row, false);
    }
    const result = getSettleResult({ y: st.y, itemHeight: h, items, committed: st.committed, loop, layout });
    if (result.kind === SETTLE_KIND.snap) {
      scrollToData(result.dataIndex, true);
      return;
    }
    st.heading = null;
    st.byCode = false;
    // The row's tick has already sounded as it passed: a second sound here would arrive late.
    if (result.changed) {
      st.committed = result.logicalIndex;
      const item = items[result.logicalIndex];
      if (item) callbacks.current.onValueChange?.(item.value, result.logicalIndex);
    }
    if (result.recenterTo !== null) scrollToData(result.recenterTo, false);
  }, [count, drag, h, items, layout, loop, scrollToData, st]);

  const scheduleSettle = useCallback(
    (delay: number) => {
      if (st.timer) clearTimeout(st.timer);
      st.timer = setTimeout(settle, delay);
    },
    [settle, st]
  );

  st.settleSoon = () => scheduleSettle(SETTLE_DELAY.scrollNative);

  useEffect(
    () => () => {
      if (st.timer) clearTimeout(st.timer);
    },
    [st]
  );

  const onScroll = useMemo(
    () =>
      animatedEvent([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: USE_NATIVE_DRIVER,
        listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
          const y = e.nativeEvent.contentOffset.y;
          st.y = y;
          const dataIndex = offsetToIndex(y, h, layout.total);
          if (dataIndex !== st.tick) {
            st.tick = dataIndex;
            setActive(dataIndex);
            callbacks.current.onTick?.();
            const logicalIndex = wrapIndex(dataIndex, count);
            // Higher the further along, as a dial; a wheel that goes round has no end to climb to.
            if (!st.byCode || drag.isHeld()) giveTick(loop ? undefined : logicalIndex / Math.max(1, count - 1));
            const item = items[logicalIndex];
            if (item && !item.disabled) callbacks.current.onValueChanging?.(item.value, logicalIndex);
          }
          scheduleSettle(USE_NATIVE_DRIVER ? SETTLE_DELAY.scrollNative : SETTLE_DELAY.scrollWeb);
        },
      }),
    [count, drag, h, items, layout.total, loop, scheduleSettle, scrollY, setActive, st, giveTick]
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new value or new items should move the wheel, not a re-render mid-drag.
  useEffect(() => {
    if (value === undefined || count === 0) return;
    const logicalIndex = indexOfValue(value);
    const gliding = st.heading !== null;
    // Only the list is a new one: a wheel on its way to a pressed row goes on.
    if (gliding && logicalIndex === st.committed) return;
    // By where it is going, not the row passing by: left to glide on, it would land on the old value and report it as chosen.
    const there = logicalIndex === wrapIndex(st.heading ?? st.tick, count);
    // A fling is a hand's; a glide of our own, which some platforms call momentum too, gives way.
    if (logicalIndex < 0 || there || st.dragging || (st.momentum && !gliding)) {
      if (logicalIndex >= 0) st.committed = logicalIndex;
      return;
    }
    st.committed = logicalIndex;
    scrollToLogical(logicalIndex, st.mounted);
    st.byCode = true;
  }, [value, items]);

  // contentOffset is not honoured on every platform, so position once the list has a size.
  const onLayout = useCallback(() => {
    if (st.mounted) return;
    st.mounted = true;
    requestAnimationFrame(() => listRef.current?.scrollToOffset({ offset: initialDataIndex * h, animated: false }));
  }, [h, initialDataIndex, st]);

  const move = useCallback(
    (delta: number) => {
      const from = st.heading ?? st.tick;
      const target = stepEnabled(items, from, delta, loop);
      if (target === from) return;
      scrollToData(target, true);
    },
    [items, loop, scrollToData, st]
  );

  const toLogical = useCallback((dataIndex: number) => wrapIndex(dataIndex, count), [count]);

  const data = useMemo(() => Array.from({ length: layout.total }, (_, i) => i), [layout.total]);

  /** Where the list says it came to rest, which the last scroll event may have missed. */
  const restAt = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent> | undefined) => {
      const y = e?.nativeEvent?.contentOffset?.y;
      if (y === undefined || y === st.y) return;
      st.y = y;
      scrollY.setValue(y);
      const row = offsetToIndex(y, h, layout.total);
      st.tick = row;
      setActive(row);
    },
    [h, layout.total, scrollY, setActive, st]
  );

  const takeOver = useCallback(() => {
    st.heading = null;
    st.byCode = false;
  }, [st]);

  const scrollHandlers = useMemo(
    () => ({
      onScroll,
      // The web has no drag events: a mouse wheel or a finger takes over from an animated scroll here.
      ...(IS_WEB && { onWheel: takeOver, onTouchStart: takeOver }),
      onScrollBeginDrag: () => {
        st.dragging = true;
        takeOver();
        callbacks.current.onDragStart?.();
      },
      onScrollEndDrag: () => {
        st.dragging = false;
        scheduleSettle(SETTLE_DELAY.dragEnd);
      },
      onMomentumScrollBegin: () => {
        st.momentum = true;
      },
      onMomentumScrollEnd: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        st.momentum = false;
        restAt(e);
        scheduleSettle(SETTLE_DELAY.momentumEnd);
      },
    }),
    [onScroll, restAt, scheduleSettle, st, takeOver]
  );

  return {
    listRef,
    scrollY,
    data,
    active,
    activeItem: items[wrapIndex(active, Math.max(count, 1))],
    initialDataIndex,
    activeRow,
    toLogical,
    scrollToData,
    scrollToLogical,
    move,
    onLayout,
    scrollHandlers,
  };
};
