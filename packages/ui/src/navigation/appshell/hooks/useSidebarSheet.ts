import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useEscape } from '@/core/a11y/hooks/useEscape';
import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { focusInside } from '@/core/a11y/keyboard.utils';
import { focusReader } from '@/core/a11y/readerFocus';
import { SPRING } from '@/core/animation/animation.constants';
import { useSidePanel } from '@/core/animation/hooks/useSidePanel';
import { IS_WEB } from '@/core/core.constants';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import { useBackButton } from '@/core/primitives/useBackButton';
import { useDirection } from '@/core/theme/ThemeProvider';
import { APPSHELL_FORM, APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import type { PanelInfo } from '@/navigation/appshell/appshell.types';
import { getPanelInner, getSheetWidth } from '@/navigation/appshell/appshell.utils';
import { useAppShell, useShellInfo } from './useAppShell';

const GLIDE = { mass: 1, ...SPRING.glide };

interface SidebarSheetState {
  drawer: boolean;
  start: boolean;
  width: number;
  close: () => void;
  motion: ReturnType<typeof useSidePanel>;
  panel: PanelInfo;
  column: RefObject<HostInstance | null>;
  /** The drawer itself, where a phone's screen reader goes once it has come in */
  dialog: RefObject<HostInstance | null>;
}

/** The sidebar over the content: its width, its slide, and what a layer over a page owes it (focus, scroll, Escape, back). */
export const useSidebarSheet = (shellWidth: number): SidebarSheetState => {
  const fine = useFinePointer();
  const rtl = useDirection() === 'rtl';
  const { side } = useShellInfo();
  const { form, open, setOpen, insets } = useAppShell();
  const drawer = form === APPSHELL_FORM.bar;
  const start = side === 'start';
  const notch = start ? insets.start : insets.end;
  const own = getSheetWidth(shellWidth, drawer);
  const width = own + notch;
  const close = () => setOpen(false);
  const dialog = useRef<HostInstance>(null);
  const drop = useRef(() => {});
  const motion = useSidePanel({
    open,
    width,
    from: start === rtl ? 1 : -1,
    spring: GLIDE,
    dim: drawer ? 1 : APPSHELL_LOOK.overlay.dim,
    draggable: !fine,
    onClose: close,
    onShown: () => {
      if (open && !IS_WEB && dialog.current) drop.current = focusReader(dialog.current);
    },
  });
  useEffect(() => {
    if (open) return () => drop.current();
  }, [open]);
  const panel = useMemo<PanelInfo>(
    () => ({
      mode: 'full',
      density: drawer ? 'drawer' : fine ? 'mouse' : 'touch',
      inner: getPanelInner(own, !drawer),
    }),
    [drawer, fine, own]
  );
  const column = useRef<HostInstance>(null);
  const shown = open && motion.mounted;
  useReturnFocus(open);
  useScrollLock(open);
  useEscape(open ? close : undefined);
  useBackButton(open ? close : undefined);
  useEffect(() => {
    if (shown) focusInside(column.current);
  }, [shown]);
  return {
    drawer,
    start,
    width,
    close,
    motion,
    panel,
    column,
    dialog,
  };
};
