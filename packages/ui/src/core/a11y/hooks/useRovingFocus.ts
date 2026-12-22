import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { KEY, ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { findNextEnabled } from '@/core/a11y/a11y.utils';
import { inDocumentOrder, keyboardProps } from '@/core/a11y/keyboard.utils';
import { IS_WEB } from '@/core/core.constants';
import type { RovingAxis, RovingEntry, RovingGroup, RovingItem, RovingItemOwnProps } from '@/core/core.types';
import { useDirection } from '@/core/theme/ThemeProvider';

/**
 * One Tab stop for a group of choices, arrow keys inside it: radios, tabs, segments, toggles. Tab stops at the item with
 * focus, else the `selected` one, else the first enabled. `onMove` runs when an arrow key moves to an item, for groups that
 * select as they go.
 */
export const useRovingGroup = (selected: string | undefined, onMove?: (value: string) => void): RovingGroup => {
  const items = useRef<RovingEntry[]>([]);
  const [focused, setFocused] = useState<string>();
  const [resting, setResting] = useState(selected);
  const [, setRemoved] = useState(0);

  // Stable, since each item registers in a layout effect that depends on it.
  const register = useCallback((entry: RovingEntry) => {
    items.current.push(entry);
    return () => {
      items.current = items.current.filter((item) => item !== entry);
      // An item can go without its group rendering, and Tab may have stopped at it.
      if (IS_WEB) setRemoved((count) => count + 1);
    };
  }, []);

  // Every render: which items there are and which are disabled is known only once they have registered.
  useLayoutEffect(() => {
    if (!IS_WEB) return;
    const enabled = inDocumentOrder(items.current).filter((item) => !item.disabled);
    // An item with focus that's removed, disabled or renamed never blurs.
    if (focused !== undefined && !enabled.some((item) => item.value === focused)) setFocused(undefined);
    setResting((enabled.find((item) => item.value === selected) ?? enabled[0])?.value);
  });

  const goTo = (from: string | undefined, next: RovingEntry | undefined) => {
    if (!next || next.value === from) return;
    onMove?.(next.value);
    next.ref.current?.focus();
  };

  return {
    stop: focused ?? resting,
    setFocused,
    register,
    move: (from, step) => {
      const ordered = inDocumentOrder(items.current);
      goTo(
        from,
        findNextEnabled(
          ordered,
          ordered.findIndex((item) => item.value === from),
          step
        )
      );
    },
    moveToEdge: (last) => {
      const ordered = inDocumentOrder(items.current);
      goTo(undefined, last ? findNextEnabled(ordered, ordered.length, -1) : findNextEnabled(ordered, -1, 1));
    },
  };
};

/**
 * One item of a `useRovingGroup`: the ref and the props to spread on its Touchable, after the item's own props. Pass those
 * as `own` when an app can set them, so its ref and its focus and key handlers run too.
 */
export const useRovingItem = (
  group: RovingGroup,
  value: string,
  disabled: boolean,
  axis: RovingAxis = ROVING_AXIS.both,
  own: RovingItemOwnProps = {}
): RovingItem => {
  const ref = useRef<HostInstance>(null);
  // One entry for the item's life, kept current, so it keeps its place in the order when it's disabled or renamed.
  const entry = useRef<RovingEntry>({ value, disabled, ref }).current;
  entry.value = value;
  entry.disabled = disabled;
  useLayoutEffect(() => group.register(entry), [group.register, entry]);

  const rtl = useDirection() === 'rtl';
  const back = () => group.move(value, -1);
  const forward = () => group.move(value, 1);
  const keys = keyboardProps({
    ...(axis !== ROVING_AXIS.vertical && { [KEY.left]: rtl ? forward : back, [KEY.right]: rtl ? back : forward }),
    ...(axis !== ROVING_AXIS.horizontal && { [KEY.up]: back, [KEY.down]: forward }),
    [KEY.home]: () => group.moveToEdge(false),
    [KEY.end]: () => group.moveToEdge(true),
  });

  const { ref: ownRef } = own;
  const setRef = useCallback(
    (node: HostInstance | null) => {
      ref.current = node;
      if (typeof ownRef === 'function') ownRef(node);
      else if (ownRef) ownRef.current = node;
    },
    [ownRef]
  );

  return {
    ref: setRef,
    itemProps: {
      onKeyDown: (e) => {
        own.onKeyDown?.(e);
        keys.onKeyDown(e);
      },
      // Android moves keyboard focus between neighbours itself, so there every item takes it.
      focusable: !disabled && (!IS_WEB || group.stop === value),
      onFocus: (e) => {
        own.onFocus?.(e);
        group.setFocused(value);
      },
      onBlur: (e) => {
        own.onBlur?.(e);
        group.setFocused(undefined);
      },
    },
  };
};
