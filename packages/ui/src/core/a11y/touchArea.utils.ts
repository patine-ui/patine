import { MIN_TOUCH_TARGET } from './a11y.constants';

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// The few parts of the DOM this needs, so apps with or without its types can compile the source.
export interface AreaNode {
  getBoundingClientRect(): Box;
  contains(other: unknown): boolean;
  click(): void;
}
interface TouchPoint {
  clientX: number;
  clientY: number;
}
interface TapEvent {
  target: unknown;
  timeStamp: number;
  defaultPrevented: boolean;
  touches: ArrayLike<TouchPoint>;
  changedTouches: ArrayLike<TouchPoint>;
  preventDefault(): void;
}
interface PageLike {
  addEventListener(type: string, listener: (event: TapEvent) => void, options: { passive: boolean }): void;
  elementFromPoint(x: number, y: number): unknown;
}

/** What answers a tap by itself. A tap on one of these is its own, unless the small control is inside it. */
const CONTROLS = 'a[href], button, input, select, textarea, label, summary, [tabindex], [contenteditable="true"]';
/** A finger that moves further, or stays longer, isn't tapping. */
const TAP = { move: 10, ms: 500 };

/** How far a point is from a control, within the 44pt around its middle; undefined outside them, or with nothing drawn. */
export const reachOf = ({ left, top, right, bottom }: Box, x: number, y: number) => {
  const [width, height] = [right - left, bottom - top];
  if (width <= 0 || height <= 0) return undefined;
  const offX = Math.max(left - x, x - right, 0);
  const offY = Math.max(top - y, y - bottom, 0);
  if (offX > Math.max(0, (MIN_TOUCH_TARGET - width) / 2) || offY > Math.max(0, (MIN_TOUCH_TARGET - height) / 2)) return undefined;
  return Math.hypot(offX, offY);
};

const areas = new Set<AreaNode>();

/** The small control a tap beside it was meant for: the nearest within reach that nothing covers. */
export const areaAt = (page: Pick<PageLike, 'elementFromPoint'>, nodes: Iterable<AreaNode>, target: unknown, x: number, y: number) => {
  const own = (target as { closest?: (selector: string) => AreaNode | null } | null)?.closest?.(CONTROLS);
  let best: { node: AreaNode; reach: number } | undefined;
  for (const node of nodes) {
    // On the control itself: the browser presses it.
    if (node.contains(target)) return undefined;
    if (own && !own.contains(node)) continue;
    const box = node.getBoundingClientRect();
    const reach = reachOf(box, x, y);
    if (reach === undefined || (best && best.reach <= reach)) continue;
    if (node.contains(page.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2))) best = { node, reach };
  }
  return best?.node;
};

let listening = false;

const listen = (page: PageLike) => {
  if (listening) return;
  listening = true;
  let start: { x: number; y: number; at: number; target: unknown } | undefined;
  page.addEventListener(
    'touchstart',
    ({ touches, target, timeStamp }) => {
      const touch = touches[0];
      start = touch && touches.length === 1 ? { x: touch.clientX, y: touch.clientY, at: timeStamp, target } : undefined;
    },
    { passive: true }
  );
  page.addEventListener(
    'touchend',
    (event) => {
      const [from, end] = [start, event.changedTouches[0]];
      start = undefined;
      if (!from || !end || event.defaultPrevented || event.timeStamp - from.at > TAP.ms) return;
      if (Math.hypot(end.clientX - from.x, end.clientY - from.y) > TAP.move) return;
      const node = areaAt(page, areas, from.target, from.x, from.y);
      if (!node) return;
      // Or the browser would click what is under the finger as well.
      event.preventDefault();
      node.click();
    },
    { passive: false }
  );
};

/**
 * Gives a control on the web the 44pt a finger needs. It adds no box, which would lie over a close neighbour or make the page
 * scroll: a tap that lands on no control goes to the small one beside it. Returns what takes it off.
 */
export const addTouchArea = (node: AreaNode) => {
  const page: PageLike | undefined = Reflect.get(globalThis, 'document');
  if (!page) return undefined;
  listen(page);
  areas.add(node);
  return () => {
    areas.delete(node);
  };
};
