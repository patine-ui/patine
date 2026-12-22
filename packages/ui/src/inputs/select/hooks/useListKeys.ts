import { type RefObject, useLayoutEffect, useState } from 'react';
import type { FlatList, KeyDownEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { KEEP_FOCUS, optionElement, optionId } from '@/core/a11y/listbox.utils';
import { IS_WEB } from '@/core/core.constants';
import { stepRow } from '@/inputs/select/listNav';
import type { ListKeysOptions, ListNav } from '@/inputs/select/select.types';

/**
 * The keys of a list on the web, where it's one Tab stop: its search field when it has one, else the list itself. Up and down
 * move the highlight and Enter picks the row under it; typing highlights the first match.
 */
export const useListKeys = (
  nav: ListNav,
  list: RefObject<FlatList | null>,
  { count, query, hasField, multiple, label, canPick, isMatch, isChosen, keyOf, isKey, pick }: ListKeysOptions
) => {
  const [moved, setMoved] = useState<{ query: string; index: number; key: unknown } | null>(null);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();

  const first = () => stepRow(-1, 1, count, canPick);
  // A new search starts over, and so does clearing it.
  if (moved && moved.query !== query) setMoved(null);
  /** Where the highlighted row is now: options can come and go above it. */
  const find = ({ index, key }: { index: number; key: unknown }) => {
    if (isKey(index, key)) return index;
    for (let i = 0; i < count; i++) if (isKey(i, key)) return i;
    return -1;
  };
  const found = moved?.query === query ? find(moved) : -1;
  const movedTo = found < 0 && query ? stepRow(-1, 1, count, (i) => canPick(i) && isMatch(i)) : found;
  const active = IS_WEB && movedTo >= 0 && movedTo < count && canPick(movedTo) ? movedTo : -1;

  const goTo = (index: number) => {
    setMoved({ query, index, key: keyOf(index) });
    // The first option's group header is above it.
    if (index === first()) list.current?.scrollToOffset({ offset: 0, animated: false });
    else optionElement(nav.id, index)?.scrollIntoView({ block: 'nearest' });
  };
  /** The chosen option, unless a long list hasn't drawn it yet, else the first. */
  const start = () => {
    for (let i = 0; i < count; i++) if (isChosen(i) && canPick(i) && optionElement(nav.id, i)) return i;
    return first();
  };
  const last = () => stepRow(count, -1, count, (i) => canPick(i) && !!optionElement(nav.id, i));

  const onKey = (key: string) => {
    if (count === 0) return false;
    if (key === KEY.enter || (key === ' ' && !hasField)) {
      if (active < 0) return false;
      pick(active);
      return true;
    }
    if (key === KEY.down) goTo(active < 0 ? start() : stepRow(active, 1, count, canPick));
    else if (key === KEY.up) goTo(active < 0 ? start() : stepRow(active, -1, count, canPick));
    else if (!hasField && key === KEY.home) goTo(first());
    else if (!hasField && key === KEY.end) goTo(last());
    else return false;
    return true;
  };

  useLayoutEffect(() => {
    nav.onKey = onKey;
    nav.onLeave = () => setMoved(null);
    nav.publish(count > 0 ? active : null);
  });

  if (!IS_WEB) {
    return {
      active,
      ring: false,
      listProps: {},
    };
  }
  const stop = {
    tabIndex: 0 as const,
    'aria-activedescendant': active >= 0 ? optionId(nav.id, active) : undefined,
    onFocus: () => {
      onFocus();
      goTo(start());
    },
    onBlur: () => {
      onBlur();
      setMoved(null);
    },
    onKeyDown: (e: KeyDownEvent) => {
      if (!onKey(e.nativeEvent.key)) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };
  return {
    active,
    ring: focusVisible,
    listProps: {
      tabIndex: -1 as const,
      ...KEEP_FOCUS,
      ...(count > 0 && {
        id: nav.id,
        role: GRID_ROLE.listbox,
        'aria-label': label,
        'aria-multiselectable': multiple || undefined,
        ...(hasField ? null : stop),
      }),
    },
  };
};
