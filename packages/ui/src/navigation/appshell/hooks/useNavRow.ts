import { useCallback, useContext, useState } from 'react';
import type { HostInstance, KeyDownEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { NavRowProps } from '@/navigation/appshell/appshell.types';
import { MarkerContext } from './useAppShell';

/** A row's place under the sliding marker, the mouse over it, and the arrow keys that open and fold it. */
export const useNavRow = ({ rowKey, onForward, onBackward }: Pick<NavRowProps, 'rowKey' | 'onForward' | 'onBackward'>) => {
  const rtl = useDirection() === 'rtl';
  const marker = useContext(MarkerContext);
  const [hovered, setHovered] = useState(false);
  const register = marker?.register;
  const ref = useCallback((node: HostInstance | null) => register?.(rowKey, node), [register, rowKey]);
  const onKeyDown = (e: KeyDownEvent) => {
    const { key } = e.nativeEvent;
    const go = key === (rtl ? KEY.left : KEY.right) ? onForward : key === (rtl ? KEY.right : KEY.left) ? onBackward : undefined;
    if (!go) return;
    e.preventDefault();
    e.stopPropagation();
    go();
  };
  return {
    ref,
    /** The marker rests on this row, or no marker slides here. */
    rests: !marker || marker.restsAt === rowKey,
    hovered,
    hover: {
      onHoverIn: () => setHovered(true),
      onHoverOut: () => setHovered(false),
    },
    onKeyDown: onForward || onBackward ? onKeyDown : undefined,
  };
};
