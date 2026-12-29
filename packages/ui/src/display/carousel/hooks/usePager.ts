import { Children, useEffect, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  useWindowDimensions,
} from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { keyboardProps } from '@/core/a11y/keyboard.utils';
import type { ScrollElement } from '@/core/animation/animation.types';
import { usePagePosition } from '@/core/animation/hooks/usePagePosition';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useScrollDrag } from '@/core/animation/hooks/useScrollDrag';
import { useScrollPosition } from '@/core/animation/hooks/useScrollPosition';
import { IS_WEB } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useDirection } from '@/core/theme/ThemeProvider';
import { flipScrollX } from '@/core/utils/scroll.utils';
import { clamp } from '@/core/utils/track.utils';
import { CAROUSEL_ALIGN, ORIENTATION, SETTLE_MS } from '@/display/carousel/carousel.constants';
import type { CarouselProps } from '@/display/carousel/carousel.types';
import {
  copiesFor,
  edgePadding,
  indexAtOffset,
  nearestVirtual,
  reachOf,
  recenter,
  resolveItemSize,
  restIndex,
  slidesInView,
  stepIndex,
  toReal,
} from '@/display/carousel/carousel.utils';
import { useAutoplay } from './useAutoplay';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;
type Params = Pick<
  CarouselProps,
  'children' | 'value' | 'defaultValue' | 'onValueChange' | 'orientation' | 'itemWidth' | 'align' | 'loop' | 'autoplay' | 'scrollEnabled'
> & { gap: number };

/**
 * A paging scroll view's state: which slide is shown, the scroll position the dots follow, and going to a slide by a
 * swipe, an arrow, a dot, a key or autoplay. A loop renders three copies and quietly jumps back to the middle one.
 */
export const usePager = ({
  children,
  value,
  defaultValue = 0,
  onValueChange,
  orientation = ORIENTATION.horizontal,
  itemWidth = '100%',
  align = CAROUSEL_ALIGN.center,
  loop = false,
  autoplay = false,
  scrollEnabled = true,
  gap,
}: Params) => {
  const horizontal = orientation === ORIENTATION.horizontal;
  const slides = Children.toArray(children);
  const count = slides.length;
  const copies = copiesFor(count, loop);
  const total = count * copies;
  const rtl = useDirection() === 'rtl' && horizontal;
  const reduced = useReducedMotion();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [size, setSize] = useState(0);
  const screen = useWindowDimensions();
  // Hidden until measured, but never zero wide: iOS keeps a photo at the size it was first laid out at.
  const item = resolveItemSize(itemWidth, size || (IS_WEB ? 0 : horizontal ? screen.width : screen.height));
  // None until measured: a step of only the gap would put the first scroll, and the slide it settles on, in the wrong place.
  const step = size > 0 ? item + gap : 0;
  const most = slidesInView(size, step, gap);
  const center = align === CAROUSEL_ALIGN.center;
  const lead = edgePadding(size, item, center);
  const trail = center ? lead : Math.max(0, size - item);

  const [stored, setStored] = useControllableState(value, defaultValue);
  const index = clamp(stored, 0, Math.max(0, count - 1));
  // The latest index, for timers and scroll events between renders.
  const indexRef = useRef(index);
  indexRef.current = index;
  // The rendered slide being scrolled to or resting in view.
  const target = useRef(copies === 1 ? index : index + count);

  /** The distance from the first slide as the scroll view's own offset, and back. */
  const flip = (offset: number) => (rtl ? flipScrollX(offset, (total - 1) * step) : offset);

  const drag = useScrollDrag({
    enabled: IS_WEB,
    draggable: scrollEnabled && count > 1,
    horizontal,
    getElement: () => scrollRef.current?.getScrollableNode() as unknown as ScrollElement | null | undefined,
    within: (from) => {
      const [first, last] = reachOf(flip(from), step, total, most);
      const ends = [flip(first * step), flip(last * step)];
      return [Math.min(...ends), Math.max(...ends)];
    },
    onRelease: (offset, speed, from) => {
      const virtual = restIndex(flip(offset), rtl ? -speed : speed, step, reachOf(flip(from), step, total, most));
      target.current = virtual;
      settleSoon(virtual * step);
      return flip(virtual * step);
    },
  });

  const scrollToVirtual = (virtual: number, animated: boolean) => {
    target.current = virtual;
    const offset = flip(virtual * step);
    if (IS_WEB && animated) {
      drag.glideTo(offset);
      return;
    }
    // A glide still landing would pull the jump back.
    drag.stop();
    scrollRef.current?.scrollTo(horizontal ? { x: offset, animated } : { y: offset, animated });
  };

  /** A change the user made (or autoplay): store it and tell the app. A slide makes no sound of its own. */
  const select = (next: number) => {
    if (next === indexRef.current) return;
    indexRef.current = next;
    setStored(next);
    onValueChange?.(next);
  };

  const goTo = (next: number) => {
    if (count < 2 || step <= 0) return;
    scrollToVirtual(nearestVirtual(next, target.current, count, copies), !reduced);
    select(next);
  };

  const go = (delta: number) => {
    const next = stepIndex(indexRef.current, delta, count, loop);
    if (next === indexRef.current || step <= 0) return;
    if (copies === 1) return goTo(next);
    // Presses faster than the scroll settles can run off the copies: jump back to the middle one first.
    let from = target.current;
    if (from + delta < 0 || from + delta >= total) {
      from = toReal(from, count) + count;
      scrollToVirtual(from, false);
    }
    scrollToVirtual(from + delta, !reduced);
    select(next);
  };

  const settle = (offset: number) => {
    if (step <= 0 || count === 0) return;
    const virtual = indexAtOffset(offset, step, total);
    const middle = recenter(virtual, count, copies);
    if (middle === null) target.current = virtual;
    else scrollToVirtual(middle, false);
    select(toReal(virtual, count));
  };
  const settleRef = useRef(settle);
  settleRef.current = settle;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Settles once no scroll has moved it on for a moment, and never under a mouse that is holding it still. */
  const settleSoon = (offset: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!drag.isHeld()) settleRef.current(offset);
    }, SETTLE_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const offsetOf = (e: ScrollEvent) => flip(horizontal ? e.nativeEvent.contentOffset.x : e.nativeEvent.contentOffset.y);
  const { position, onScroll } = useScrollPosition(horizontal, rtl, flip(target.current * step), (offset) => settleSoon(flip(offset)));

  /** Puts the current slide in place, and the dots with it: already there means no scroll event, and right to left the first slide isn't at 0. */
  const place = () => {
    if (step <= 0) return;
    position.set(flip(target.current * step));
    scrollToVirtual(target.current, false);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: the app changed direction, or the slides were measured, and the same slide has another offset.
  useEffect(place, [rtl, step]);

  // `value` changed by the app: scroll there without telling it back.
  // biome-ignore lint/correctness/useExhaustiveDependencies: scrollToVirtual reads the latest step through this render.
  useEffect(() => {
    if (step <= 0 || toReal(target.current, count) === index) return;
    scrollToVirtual(nearestVirtual(index, target.current, count, copies), !reduced);
  }, [index, step, count, copies]);

  const autoplayState = useAutoplay(autoplay, index, count, () =>
    loop ? go(1) : goTo(indexRef.current === count - 1 ? 0 : indexRef.current + 1)
  );

  const page = usePagePosition(position, { count, total, step, start: flip(0), sign: rtl ? -1 : 1 });
  const [prevKey, nextKey] = horizontal ? (rtl ? [KEY.right, KEY.left] : [KEY.left, KEY.right]) : [KEY.up, KEY.down];

  return {
    slides,
    count,
    copies,
    oneByOne: most === 1,
    index,
    horizontal,
    item,
    step,
    lead,
    trail,
    scrollRef,
    canGoBack: loop || index > 0,
    canGoForward: loop || index < count - 1,
    go,
    goTo,
    autoplay: autoplayState,
    /** The real slide, fractional mid-swipe; null until measured or with a single slide. */
    position: total > 1 && step > 0 ? page : null,
    keys: IS_WEB
      ? keyboardProps({
          [prevKey]: () => go(-1),
          [nextKey]: () => go(1),
          [KEY.home]: () => goTo(0),
          [KEY.end]: () => goTo(count - 1),
        })
      : {},
    scrollProps: {
      onScroll,
      scrollEventThrottle: 16,
      onMomentumScrollEnd: (e: ScrollEvent) => {
        clearTimeout(timer.current);
        settle(offsetOf(e));
      },
      // Re-measured: a rotation, a new item width.
      onContentSizeChange: place,
      onLayout: (e: LayoutChangeEvent) => setSize(horizontal ? e.nativeEvent.layout.width : e.nativeEvent.layout.height),
      // iOS counts this prop from the row's start and Android from the left, so right to left `onContentSizeChange` places it.
      contentOffset: rtl ? undefined : horizontal ? { x: target.current * step, y: 0 } : { x: 0, y: target.current * step },
    },
  };
};
