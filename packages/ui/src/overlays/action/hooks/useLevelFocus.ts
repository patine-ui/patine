import { type RefObject, useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { focusInside } from '@/core/a11y/keyboard.utils';
import type { ActionRowsProps } from '@/overlays/action/action.types';
import { getRowLabel } from '@/overlays/action/action.utils';

/** The pressed row is gone with its level, and focus with it: on to the first row, or back to the submenu's own. Goes on the list. */
export const useLevelFocus = ({ rows, parent, left }: ActionRowsProps['level'], compact: boolean): RefObject<HostInstance | null> => {
  const list = useRef<HostInstance>(null);
  const shown = useRef(parent);
  const target = rows.find((row) => row.label === left) ?? rows[0];
  const targetLabel = target && getRowLabel(target, compact ? target.shortcut : undefined);
  // biome-ignore lint/correctness/useExhaustiveDependencies: moves focus when the level changes only.
  useEffect(() => {
    if (shown.current === parent) return;
    shown.current = parent;
    focusInside(list.current, targetLabel);
  }, [parent]);
  return list;
};
