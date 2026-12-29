import { useCallback, useEffect, useMemo, useRef } from 'react';

import type { ScrollDrag, ScrollDragOptions, ScrollElement, ScrollPointerEvent, WheelSwipe } from '@/core/animation/animation.types';
import { spring } from '@/core/animation/animation.utils';
import { goOn, isNewSwipe } from '@/core/animation/wheel.utils';
import { REST_MS } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { beyond, clamp } from '@/core/utils/track.utils';
import { useAnimatedValue } from './useAnimatedValue';

/** How far the mouse goes before it's a drag and not a click, in pixels. */
const SLOP = 4;
/** How much of each move's speed counts, as in `useDragGesture`. */
const SPEED_BLEND = 0.5;
/** A finger's or a trackpad's swipe is over once nothing has moved for this long. */
const SWIPE_OVER_MS = 200;
/** On the element while the mouse drags it by this hook, so a page that lets the mouse scroll everything leaves it alone. */
const DRAGS = 'data-drags';

/** Whether something between the pressed element and the scroll view drags along this axis itself, such as a slider. */
const isTaken = (target: unknown, root: ScrollElement, horizontal: boolean) => {
  let element = target as ScrollElement | null | undefined;
  while (element && element !== root) {
    const touch = element.style?.touchAction;
    if (touch === 'none' || touch === (horizontal ? 'pan-y' : 'pan-x')) return true;
    element = element.parentElement;
  }
  return false;
};

/**
 * A scroll view on the web that the mouse can drag as a finger does, and that springs to a stop: let go it carries on at the
 * mouse's speed to where `onRelease` says, and a press half way catches it. CSS snapping is off while this moves it.
 */
export const useScrollDrag = ({ enabled, draggable, horizontal, getElement, within, onRelease }: ScrollDragOptions): ScrollDrag => {
  const at = useAnimatedValue(0);
  const latest = useRef({ getElement, within, onRelease });
  latest.current = { getElement, within, onRelease };
  const held = useRef(false);
  const gliding = useRef(false);
  /** What the browser scrolls for a finger or a trackpad stays in here, until something else moves it. */
  const bounds = useRef<readonly [least: number, most: number] | null>(null);
  /** The element whose snapping is off, and what its own style said. */
  const loose = useRef<{ element: ScrollElement; snap: string } | null>(null);
  const key = horizontal ? 'scrollLeft' : 'scrollTop';

  const loosen = useCallback((element: ScrollElement) => {
    if (loose.current) return;
    loose.current = { element, snap: element.style.scrollSnapType ?? '' };
    element.style.scrollSnapType = 'none';
  }, []);
  const fasten = useCallback(() => {
    if (loose.current) loose.current.element.style.scrollSnapType = loose.current.snap;
    loose.current = null;
  }, []);
  /** Stops a glide where it is; true when there was one. */
  const stop = useCallback(() => {
    const was = gliding.current;
    gliding.current = false;
    bounds.current = null;
    at.stopAnimation();
    return was;
  }, [at]);

  const glide = useCallback(
    (to: number, velocity: number) => {
      const element = latest.current.getElement();
      if (!element) return;
      stop();
      loosen(element);
      at.setValue(element[key]);
      gliding.current = true;
      spring(at, to, { velocity, native: false }).start(({ finished }) => {
        if (!finished) return;
        gliding.current = false;
        fasten();
      });
    },
    [at, fasten, key, loosen, stop]
  );

  useEffect(() => {
    if (!enabled) return;
    const listener = at.addListener(({ value }) => {
      const element = latest.current.getElement();
      if (element && gliding.current) element[key] = value;
    });
    return () => {
      at.removeListener(listener);
      stop();
      fasten();
    };
  }, [at, enabled, fasten, key, stop]);

  useEffect(() => {
    const element = enabled ? latest.current.getElement() : null;
    if (!element?.addEventListener) return;
    element.toggleAttribute(DRAGS, draggable);
    const from = { mouse: 0, scroll: 0, scale: 1, least: Number.NEGATIVE_INFINITY, most: Number.POSITIVE_INFINITY };
    const last = { mouse: 0, time: 0, speed: 0 };
    let down = false;
    let caught = false;
    let moved = false;
    let touching = false;
    let swipe: WheelSwipe | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const place = (e: ScrollPointerEvent) => (horizontal ? e.clientX : e.clientY);

    const release = () => {
      if (!down) return;
      down = false;
      held.current = false;
      element.style.cursor = '';
      element.style.userSelect = '';
      if (!moved && !caught) return;
      const speed = Date.now() - last.time > REST_MS ? 0 : last.speed;
      glide(latest.current.onRelease(element[key], speed, from.scroll), speed);
      // The click this mouse-up makes comes first, and `onClick` has to see the drag.
      setTimeout(() => {
        moved = false;
      }, 0);
    };
    const onDown = (e: ScrollPointerEvent) => {
      const was = stop();
      if (e.pointerType !== 'mouse') {
        fasten();
        touching = e.pointerType === 'touch';
        hold();
        return;
      }
      if (!draggable || e.button !== 0 || isTaken(e.target, element, horizontal)) {
        if (was) glide(latest.current.onRelease(element[key], 0, element[key]), 0);
        return;
      }
      down = true;
      caught = was;
      moved = false;
      held.current = was;
      Object.assign(from, { mouse: place(e), scroll: element[key], scale: toLayoutScale(element) });
      const range = latest.current.within?.(from.scroll);
      if (range) [from.least, from.most] = range;
      Object.assign(last, { mouse: place(e), time: Date.now(), speed: 0 });
    };
    const onMove = (e: ScrollPointerEvent) => {
      if (!down) return;
      // Let go outside, before the drag began.
      if (e.buttons === 0) {
        release();
        return;
      }
      const gone = place(e) - from.mouse;
      if (!moved) {
        if (Math.abs(gone) < SLOP) return;
        const ahead = beyond(gone, SLOP);
        moved = true;
        held.current = true;
        // Less the slop, so nothing jumps by it, and no more than that: a quick mouse is well past it by now.
        from.mouse += gone - ahead;
        last.mouse = place(e);
        element.setPointerCapture(e.pointerId);
        loosen(element);
        element.style.cursor = 'grabbing';
        element.style.userSelect = 'none';
        element[key] = clamp(from.scroll - ahead * from.scale, from.least, from.most);
        return;
      }
      element[key] = clamp(from.scroll - gone * from.scale, from.least, from.most);
      const now = Date.now();
      if (now > last.time) {
        last.speed += ((-(place(e) - last.mouse) * from.scale) / (now - last.time) - last.speed) * SPEED_BLEND;
        last.time = now;
        last.mouse = place(e);
      }
    };
    /** A drag that ends on a button or a link in a slide isn't a press of it. */
    const onClick = (e: ScrollPointerEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
    };
    /** The browser's own dragging of pictures and links. */
    const onDragStart = (e: ScrollPointerEvent) => {
      if (draggable) e.preventDefault();
    };
    const forget = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!touching) bounds.current = null;
      }, SWIPE_OVER_MS);
    };
    /** From here on a finger or a trackpad scrolls it, no further than `within` says. */
    const hold = () => {
      bounds.current = latest.current.within?.(element[key]) ?? null;
      forget();
    };
    const onTouchEnd = () => {
      touching = false;
      forget();
    };
    const onWheel = (e: ScrollPointerEvent) => {
      const by = Math.abs((horizontal ? e.deltaX : e.deltaY) ?? 0);
      const begins = isNewSwipe(swipe, by, Date.now());
      swipe = goOn(swipe, by, Date.now());
      const kept = bounds.current;
      if (stop()) fasten();
      if (begins) hold();
      // Moved on by something else in the middle of a swipe, which has no more to say.
      else if (latest.current.within) bounds.current = kept ?? [element[key], element[key]];
      forget();
    };
    const onScroll = () => {
      if (!bounds.current || gliding.current || down) return;
      const inside = clamp(element[key], ...bounds.current);
      // An element rounds its offset: less than a pixel out is where it was put.
      if (Math.abs(inside - element[key]) >= 1) element[key] = inside;
      forget();
    };

    const listeners = [
      ['pointerdown', onDown, false],
      ['pointermove', onMove, false],
      ['pointerup', release, false],
      ['pointercancel', release, false],
      ['dragstart', onDragStart, false],
      ['wheel', onWheel, false],
      ['scroll', onScroll, false],
      ['touchend', onTouchEnd, false],
      ['touchcancel', onTouchEnd, false],
      ['click', onClick, true],
    ] as const;
    for (const [type, listener, capture] of listeners) element.addEventListener(type, listener, capture);
    return () => {
      clearTimeout(timer);
      // Switched off with the mouse still down: nothing else would let go of it.
      if (down) {
        held.current = false;
        element.style.cursor = '';
        element.style.userSelect = '';
        fasten();
      }
      element.toggleAttribute(DRAGS, false);
      for (const [type, listener, capture] of listeners) element.removeEventListener(type, listener, capture);
    };
  }, [draggable, enabled, fasten, glide, horizontal, key, loosen, stop]);

  return useMemo(
    () => ({
      isHeld: () => held.current,
      glideTo: (offset: number) => glide(offset, 0),
      stop: () => {
        if (stop()) fasten();
      },
    }),
    [fasten, glide, stop]
  );
};
