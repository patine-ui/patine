import { useEffect, useMemo, useRef, useState } from 'react';
import type { AccessibilityActionEvent, KeyDownEvent, PointerEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { useDragClick } from '@/core/animation/hooks/useDragClick';
import { useSwipeRow } from '@/core/animation/hooks/useSwipeRow';
import type { SwipeWay } from '@/core/animation/swipe.types';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { holdCursor } from '@/core/utils/holdCursor';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { SWIPE_LOOK } from '@/display/swipeable/swipeable.constants';
import type { SwipeAction, SwipeableRowProps } from '@/display/swipeable/swipeable.types';
import { insideOf, nearestSide, nextAction, sideOf } from '@/display/swipeable/swipeable.utils';

interface OpenRow {
  close: () => void;
}

// ponytail: one open row app-wide, as iOS has it; a group context if two lists on one screen need their own.
let openRow: OpenRow | null = null;

const NO_ACTIONS: readonly SwipeAction[] = [];

type Params = Pick<SwipeableRowProps, 'leadingActions' | 'trailingActions' | 'fullSwipe' | 'disabled' | 'quiet' | 'onOpenChange'> & {
  theme: Theme;
};
type Focusable = { focus?: (options?: { preventScroll: boolean }) => void } | null;

const focusOn = (node: unknown) => (node as Focusable)?.focus?.({ preventScroll: true });
const root = IS_WEB ? (globalThis as { document?: { documentElement: object } }).document?.documentElement : undefined;

/** 1 for the right arrow, -1 for the left. */
const stepOf = (e: KeyDownEvent) => (e.nativeEvent.key === KEY.left ? -1 : e.nativeEvent.key === KEY.right ? 1 : 0);

/** Whether a key pressed inside the row is the row's to answer: it, a button or a link in it, not a field or a slider that has its own use for arrows. */
const leavesArrows = (e: KeyDownEvent) => {
  const target = e.target as unknown as { getAttribute?: (name: string) => string | null; tagName?: string };
  return (
    e.target === e.currentTarget || target.tagName === 'A' || target.tagName === 'BUTTON' || target.getAttribute?.('role') === 'button'
  );
};

/** What a SwipeableRow knows: the side that is open, what each side holds, and what a hand, a mouse, a key or a screen reader does to it. */
export const useSwipeable = ({
  leadingActions = NO_ACTIONS,
  trailingActions = NO_ACTIONS,
  fullSwipe = false,
  disabled = false,
  quiet = false,
  onOpenChange,
  theme,
}: Params) => {
  const { giveFeedback } = useFeedback();
  const rtl = useDirection() === 'rtl';
  const [left, right] = rtl ? [trailingActions, leadingActions] : [leadingActions, trailingActions];
  const at = (way: SwipeWay) => (way > 0 ? left : right);
  const [open, setOpen] = useState<SwipeWay | 0>(0);
  /** The side a mouse can press open. */
  const [tab, setTab] = useState<SwipeWay | 0>(0);
  const rootRef = useRef<HostRef>(null);
  const frontRef = useRef<HostRef>(null);
  /** A link or a button inside takes the Tab key, and hands the row its arrows: the row is no stop of its own. */
  const [inner, setInner] = useState(false);
  useEffect(() => {
    if (IS_WEB) setInner(!!insideOf(frontRef.current));
  });
  const nodes = useRef(new Map<string, unknown>()).current;
  const click = useDragClick(rootRef, IS_WEB);
  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(rootRef.current) : undefined), []);
  const self = useRef<OpenRow>({ close: () => undefined }).current;

  const alone = () => {
    if (openRow && openRow !== self) openRow.close();
  };
  const row = useSwipeRow({
    enabled: !disabled && left.length + right.length > 0,
    left: left.length,
    right: right.length,
    full: fullSwipe,
    slot: SWIPE_LOOK.actionWidth,
    springs: theme.motion.springs,
    scaleOf,
    rtl,
    onHold: (on) => {
      if (!on) {
        holdCursor(root, false);
        click.release();
      }
    },
    onLift: () => {
      holdCursor(root, true);
      click.hold();
      setTab(0);
      alone();
    },
    onArm: (armed) => giveFeedback(armed ? 'pop' : 'tick'),
    onRest: (way) => {
      if (way) {
        alone();
        openRow = self;
      } else if (openRow === self) openRow = null;
      setTab(0);
      if (way === open) return;
      setOpen(way);
      giveFeedback(way ? 'detent' : 'tick', { volume: 0.6 });
      onOpenChange?.(sideOf(way, rtl));
    },
    onLeave: (way) => giveFeedback(at(way)[0]?.variant === 'destructive' ? 'delete' : 'dismiss'),
    onGone: (way) => {
      at(way)[0]?.onPress();
      // In case the row stays.
      row.go(0);
    },
  });
  self.close = () => row.go(0);
  // Turned off under a mouse, it would keep leaning to its side: nothing tells it any more that the mouse has left.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when it is turned off
  useEffect(() => {
    if (!disabled) return;
    row.onPoint(null);
    setTab(0);
    if (open) row.go(0);
  }, [disabled]);
  useEffect(
    () => () => {
      if (openRow === self) openRow = null;
      // Gone from under a hand that held it: the page would keep it closed.
      holdCursor(root, false);
    },
    [self]
  );

  const run = (action: SwipeAction) => {
    row.go(0);
    action.onPress();
  };

  /** Which action takes the focus once the side it is on has opened. */
  const wanted = useRef<string | null>(null);
  useEffect(() => {
    if (!open || wanted.current === null) return;
    focusOn(nodes.get(wanted.current));
    wanted.current = null;
  }, [open, nodes]);
  const innermost = (way: SwipeWay) => `${way}${at(way).length - 1}`;
  const reveal = (way: SwipeWay) => {
    wanted.current = innermost(way);
    row.go(way);
  };
  const close = () => {
    row.go(0);
    focusOn(insideOf(frontRef.current) ?? frontRef.current);
  };
  const onKeyDown = (e: KeyDownEvent) => {
    const way = stepOf(e);
    if (!way || !leavesArrows(e)) return;
    if (open === -way) close();
    else if (at(way).length) {
      if (open === way) focusOn(nodes.get(innermost(way)));
      else reveal(way);
    } else return;
    e.preventDefault();
  };
  const onActionKey = (e: KeyDownEvent, way: SwipeWay, index: number) => {
    const step = stepOf(e);
    if (!step) return;
    e.preventDefault();
    const next = nextAction(index, at(way).length, step, way);
    if (next === null) close();
    else focusOn(nodes.get(`${way}${next}`));
  };
  const onEscape = (e: KeyDownEvent) => {
    if (e.nativeEvent.key !== KEY.escape || !open) return;
    // A sheet round the list would close with it.
    e.stopPropagation();
    close();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.nativeEvent.pointerType === 'touch') return;
    const shown = rootRef.current as unknown as { getBoundingClientRect?: () => { left: number; width: number } } | null;
    const box = shown?.getBoundingClientRect?.();
    if (!box) return;
    const place = nearestSide(
      (e.nativeEvent.clientX - box.left) * toLayoutScale(shown),
      box.width * toLayoutScale(shown),
      left.length,
      right.length
    );
    row.onPoint(place);
    setTab(place.close && !open ? place.way : 0);
  };
  const actions = [...leadingActions, ...trailingActions];
  const on = !disabled && actions.length > 0;

  return {
    row,
    rtl,
    open,
    tab,
    sides: [
      { way: 1 as const, actions: left },
      { way: -1 as const, actions: right },
    ],
    rootRef,
    frontRef,
    run,
    reveal,
    close: () => row.go(0),
    onActionKey,
    join: (way: SwipeWay, index: number) => (node: unknown) => {
      nodes.set(`${way}${index}`, node);
    },
    rootProps:
      IS_WEB && on
        ? {
            ...(quiet
              ? null
              : {
                  onPointerMove,
                  onPointerLeave: () => {
                    row.onPoint(null);
                    setTab(0);
                  },
                }),
            onKeyDown: onEscape,
          }
        : null,
    frontProps: !on
      ? null
      : IS_WEB
        ? { role: 'group' as const, tabIndex: inner ? (-1 as const) : (0 as const), onKeyDown }
        : {
            accessibilityActions: actions.map(({ label }) => ({
              name: label,
              label,
            })),
            onAccessibilityAction: (e: AccessibilityActionEvent) => {
              const action = actions.find(({ label }) => label === e.nativeEvent.actionName);
              if (action) run(action);
            },
          },
  };
};
