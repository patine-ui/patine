import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react-native';

import { announce } from '@/core/a11y/a11y.utils';
import { useCarry } from '@/core/animation/hooks/useCarry';
import { useDragClick } from '@/core/animation/hooks/useDragClick';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import type { Theme } from '@/core/theme/theme.types';
import { holdCursor } from '@/core/utils/holdCursor';
import { toLayoutScale } from '@/core/utils/touch.utils';
import type { RowKeyboard, SortableLabels, SortableListProps } from '@/display/sortable/sortable.types';
import { formatPosition, moveItem } from '@/display/sortable/sortable.utils';

type Params<T> = Pick<SortableListProps<T>, 'data' | 'keyExtractor' | 'onReorder' | 'onDragStart' | 'disabled' | 'canDrag'> & {
  theme: Theme;
  labels: SortableLabels;
  /** The room above the first row, and between two */
  room: { start: number; gap: number };
};

interface PageEvent {
  key?: string;
  preventDefault: () => void;
}
interface PageTarget {
  addEventListener: (type: string, listener: (event: PageEvent) => void, options?: { passive?: boolean; capture?: boolean }) => void;
  removeEventListener: (type: string, listener: (event: PageEvent) => void, options?: { capture?: boolean }) => void;
  getBoundingClientRect: () => { top: number };
}
const page = IS_WEB ? (globalThis as unknown as PageTarget & { document?: { documentElement: object } }) : undefined;

/** What a SortableList knows: which rows can move, the one in the air, the one the keyboard has, and what each move says and sounds like. */
export const useSortable = <T>({
  data,
  keyExtractor,
  onReorder,
  onDragStart,
  disabled = false,
  canDrag,
  theme,
  labels,
  room,
}: Params<T>) => {
  const { giveFeedback, giveTick } = useFeedback();
  const keys = data.map(keyExtractor);
  const locked = data.map((item) => disabled || canDrag?.(item) === false);
  const rootRef = useRef<HostRef>(null);
  const [active, setActive] = useState<string | null>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [fits, setFits] = useState(false);
  const size = useRef({ content: 0, viewport: 0 });
  const flying = useRef(false);
  const click = useDragClick(rootRef, IS_WEB);

  const tick = (to: number) => giveTick(1 - to / Math.max(1, data.length - 1));
  const say = (template: string, index: number) => announce(formatPosition(template, index + 1, data.length));
  const list = useCarry({
    keys,
    locked,
    ...room,
    springs: theme.motion.springs,
    grabbed,
    onLift: (index) => {
      flying.current = true;
      setActive(keys[index] ?? null);
      click.hold();
      giveFeedback('lift');
      onDragStart?.(index);
    },
    onPass: tick,
    onReturn: () => giveFeedback('stay'),
    onLand: (from, to, back) => {
      flying.current = false;
      setActive(null);
      if (back) return;
      giveFeedback('drop');
      if (to === from) return;
      onReorder(moveItem(data, from, to), { from, to });
      say(labels.moved, to);
    },
    onHold: (on) => {
      holdCursor(page?.document?.documentElement, on);
      if (!on) click.release();
    },
  });

  /** A key or a screen reader's action: the row goes there in one go, and the others travel round it. */
  const move = (from: number, to: number, template = labels.moved) => {
    if (locked[from] || to < 0 || to >= data.length) return;
    list.travel(from, to);
    onReorder(moveItem(data, from, to), { from, to });
    if (template === labels.moved) tick(to);
    say(template, to);
  };

  const nodes = useRef(new Map<string, () => { focus?: () => void } | null>()).current;
  const home = useRef(0);
  const put = () => {
    const index = grabbed === null ? -1 : keys.indexOf(grabbed);
    setGrabbed(null);
    if (index < 0) return;
    giveFeedback('drop');
    say(labels.dropped, index);
  };
  const putBack = (index: number) => {
    setGrabbed(null);
    giveFeedback('stay');
    if (index === home.current) say(labels.cancelled, index);
    else move(index, home.current, labels.cancelled);
  };
  const focus = (index: number) =>
    nodes
      .get(keys[index] ?? '')?.()
      ?.focus?.();
  /** Whether the key meant something to the row. */
  const press = (key: string, id: string, index: number) => {
    const holding = grabbed === id;
    const step = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
    if (key === ' ' || key === 'Enter') {
      if (holding) put();
      else {
        home.current = index;
        setGrabbed(id);
        giveFeedback('lift');
        say(labels.lifted, index);
      }
    } else if (key === 'Escape' && holding) putBack(index);
    else if (step && holding) move(index, index + step);
    else if (step) {
      let next = index + step;
      while (locked[next]) next += step;
      focus(next);
    } else return false;
    return true;
  };
  // Handed down once, so a row's effects don't run again on every render.
  const latest = useRef({ move, put, press, focus });
  latest.current = { move, put, press, focus };
  const [keyboard] = useState<RowKeyboard>(() => ({
    move: (from, to) => latest.current.move(from, to),
    put: () => latest.current.put(),
    press: (...key) => latest.current.press(...key),
    focus: (index) => latest.current.focus(index),
    join: (id, node) => {
      nodes.set(id, node);
      return () => nodes.delete(id);
    },
  }));

  const { cancel } = list;
  const cancelNow = useRef(cancel);
  cancelNow.current = cancel;
  useEffect(() => {
    const root = rootRef.current as unknown as PageTarget | null;
    if (!page || !root?.addEventListener) return;
    const onKey = (e: PageEvent) => {
      if (e.key === 'Escape' && flying.current && cancelNow.current()) e.preventDefault();
    };
    // A finger that has picked a row up would scroll the page with it: `touch-action` can't change under a touch.
    const onTouch = (e: PageEvent) => {
      if (flying.current) e.preventDefault();
    };
    page.addEventListener('keydown', onKey, { capture: true });
    root.addEventListener('touchmove', onTouch, { passive: false });
    return () => {
      page.removeEventListener('keydown', onKey, { capture: true });
      root.removeEventListener('touchmove', onTouch);
      // Gone with a row in the hand: the page would keep it closed.
      holdCursor(page.document?.documentElement, false);
    };
  }, []);

  const onPointerMove = (e: PointerEvent) => {
    if (e.nativeEvent.pointerType === 'touch') return;
    const shown = list.scrollRef() as unknown as PageTarget | null;
    if (!shown?.getBoundingClientRect) return;
    list.onPoint((e.nativeEvent.clientY - shown.getBoundingClientRect().top) * toLayoutScale(shown));
  };

  return {
    ...list,
    keys,
    locked,
    active,
    grabbed,
    /** Everything shows at once, so nothing has to be clipped: not a lifted row's shadow, nor its lean over the edge. */
    fits,
    keyboard,
    rootRef,
    pointerProps: IS_WEB ? { onPointerMove, onPointerLeave: () => list.onPoint(null) } : null,
    onRoom: (next: { content?: number; viewport?: number }) => {
      size.current = { ...size.current, ...next };
      list.onRoom(next);
      const { content, viewport } = size.current;
      setFits(viewport > 0 && content > 0 && content <= viewport + 1);
    },
  };
};
