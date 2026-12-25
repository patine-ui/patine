import { type RefObject, useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';
import { useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { focusInside } from '@/core/a11y/keyboard.utils';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import type { Theme } from '@/core/theme/theme.types';
import { DROPDOWN_DROP, DROPDOWN_MAX_HEIGHT, DROPDOWN_SCALE } from '@/overlays/sheet/sheet.constants';
import type { AnchorRect, DropdownProps, FieldAnchor } from '@/overlays/sheet/sheet.types';
import { getDropdownFrame, toLocalRect } from '@/overlays/sheet/sheet.utils';
import { useModalRoot } from './useAnchor';

interface DropdownOptions extends Pick<DropdownProps, 'visible' | 'anchor' | 'ready' | 'maxHeight' | 'minWidth' | 'onClosed'> {
  theme: Theme;
}

interface DropdownPlace {
  mounted: boolean;
  root: FieldAnchor;
  list: RefObject<HostInstance | null>;
  fade: ReturnType<typeof useGlowStyle>;
  field: AnchorRect | null;
  frame: ReturnType<typeof getDropdownFrame> | null;
  above: boolean;
  arrive: ReturnType<typeof useArriveStyle>;
}

/** Where a dropdown goes, how it comes and leaves, and the focus it takes and gives back. */
export const useDropdown = ({
  visible,
  anchor,
  ready = true,
  maxHeight = DROPDOWN_MAX_HEIGHT,
  minWidth,
  onClosed,
  theme,
}: DropdownOptions): DropdownPlace => {
  const windowSize = useWindowDimensions();
  const { mounted, progress } = useSpringPresence({ visible, spring: theme.motion.springs.snap, onHidden: onClosed });
  // In an app the modal covers the window. A page that pins modals over a smaller area, like a phone preview, moves it.
  const root = useModalRoot();
  useReturnFocus(mounted);
  const list = useRef<HostInstance>(null);
  const open = mounted && visible && ready && !!root.rect;
  // The modal gives focus to the first thing in it, the backdrop; the list is what arrow keys should start from.
  useEffect(() => {
    if (open) focusInside(list.current);
  }, [open]);
  const fade = useGlowStyle(progress);
  const area = root.rect ?? { x: 0, y: 0, ...windowSize };
  const field = anchor && toLocalRect(anchor, area);
  const frame = field && getDropdownFrame(field, area, maxHeight, minWidth);
  // Over the field when there's no room under it, and then it comes up out of it.
  const above = frame?.bottom !== undefined;
  const arrive = useArriveStyle(progress, { y: above ? DROPDOWN_DROP : -DROPDOWN_DROP, scaleFrom: DROPDOWN_SCALE });
  return {
    mounted,
    root,
    list,
    fade,
    field,
    frame,
    above,
    arrive,
  };
};
