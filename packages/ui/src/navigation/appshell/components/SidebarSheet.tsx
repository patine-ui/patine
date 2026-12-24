import { useEffect, useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useEscape } from '@/core/a11y/hooks/useEscape';
import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { focusInside } from '@/core/a11y/keyboard.utils';
import { SPRING } from '@/core/animation/animation.constants';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { useSidePanel } from '@/core/animation/hooks/useSidePanel';
import { cs } from '@/core/core.styles';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import { InertView } from '@/core/primitives/InertView';
import { useBackButton } from '@/core/primitives/useBackButton';
import { Pressable, View } from '@/core/primitives/View';
import { useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { APPSHELL_FORM, APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import type { PanelInfo } from '@/navigation/appshell/appshell.types';
import { getColumnPadding, getPanelInner, getSheetWidth } from '@/navigation/appshell/appshell.utils';
import { PanelContext, useAppShell, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { NavEntries } from './NavEntries';

const GLIDE = { mass: 1, ...SPRING.glide };

/**
 * The whole sidebar over the content: a phone's drawer, a tablet's rail opened out. It follows a finger back out, and while it's
 * open nothing else can be reached. It mounts the first time and stays, so the second opening is instant.
 */
export const SidebarSheet = ({ shellWidth }: { shellWidth: number }) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const words = useLabels();
  const fine = useFinePointer();
  const rtl = useDirection() === 'rtl';
  const { side, label, controls, slots } = useShellInfo();
  const { form, open, setOpen, insets } = useAppShell();
  const drawer = form === APPSHELL_FORM.bar;
  const start = side === 'start';
  const notch = start ? insets.start : insets.end;
  const own = getSheetWidth(shellWidth, drawer);
  const width = own + notch;
  const close = () => setOpen(false);
  const motion = useSidePanel({
    open,
    width,
    from: start === rtl ? 1 : -1,
    spring: GLIDE,
    dim: drawer ? 1 : APPSHELL_LOOK.overlay.dim,
    draggable: !fine,
    onClose: close,
  });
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
  if (!motion.mounted) return null;

  return (
    <InertView inert={!open} style={styles.sheetLayer} pointerEvents="auto">
      <DragRoot style={cs.flex1}>
        <DragArea gesture={motion.gesture} touchAction="pan-y">
          <View style={cs.flex1}>
            <FeelView style={[cs.fill, sheet.scrim, slots?.scrim, motion.scrim]}>
              <Pressable style={cs.fill} onPress={close} tabIndex={-1} aria-label={words.closeMenu} aria-hidden />
            </FeelView>
            <FeelView
              role="dialog"
              aria-modal
              aria-label={label}
              id={controls}
              style={[
                styles.panel,
                start ? styles.panelStart : styles.panelEnd,
                sheet.column,
                sheet.raised,
                drawer ? (start ? sheet.drawerStart : sheet.drawerEnd) : start ? sheet.edgeEnd : sheet.edgeStart,
                extentOf('width', width),
                slots?.sidebar,
                motion.panel,
              ]}
            >
              <View ref={column} style={[cs.flex1, getColumnPadding(insets, side)]}>
                <PanelContext.Provider value={panel}>
                  <NavEntries />
                </PanelContext.Provider>
              </View>
            </FeelView>
          </View>
        </DragArea>
      </DragRoot>
    </InertView>
  );
};
