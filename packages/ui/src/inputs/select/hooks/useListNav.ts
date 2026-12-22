import { createContext, useContext, useId, useState, useSyncExternalStore } from 'react';
import type { TextInputKeyPressEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { comboboxProps } from '@/core/a11y/listbox.utils';
import { IS_WEB } from '@/core/core.constants';
import { createListNav } from '@/inputs/select/listNav';
import type { ListNav } from '@/inputs/select/select.types';

/** Set by Select, so the field it searches in drives the list in its dropdown. */
export const ListNavContext = createContext<ListNav | null>(null);

export const useNewListNav = () => {
  const id = useId();
  const [nav] = useState(() => createListNav(id));
  return nav;
};

export const useListNav = () => {
  const own = useNewListNav();
  const shared = useContext(ListNavContext);
  return {
    nav: shared ?? own,
    /** In a Select, which searches in its own field when it passes a `query` */
    shared: !!shared,
  };
};

/** For the search field of a list, on the web: focus stays in it while the arrow keys move through the rows. */
export const useListField = (nav: ListNav) => {
  const active = useSyncExternalStore(
    nav.subscribe,
    () => nav.active,
    () => null
  );
  if (!IS_WEB) return {};
  return {
    ...comboboxProps(active !== null, nav.id, active ?? -1),
    onKeyPress: (e: TextInputKeyPressEvent) => {
      const { key, isComposing } = e.nativeEvent as { key: string; isComposing?: boolean };
      // Enter would take focus out of the field, even with no row to pick.
      if (!isComposing && (nav.onKey(key) || key === KEY.enter)) e.preventDefault();
    },
    onBlur: () => nav.onLeave(),
  };
};
