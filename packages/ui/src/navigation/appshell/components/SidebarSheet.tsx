import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { InertView } from '@/core/primitives/InertView';
import { Pressable, View } from '@/core/primitives/View';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import { getColumnPadding } from '@/navigation/appshell/appshell.utils';
import { PanelContext, useAppShell, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { useSidebarSheet } from '@/navigation/appshell/hooks/useSidebarSheet';
import { NavEntries } from './NavEntries';

// Android's screen reader passes over a box that nothing says can take the focus.
const TAKES_FOCUS = IS_WEB ? null : { focusable: true };

/**
 * The whole sidebar over the content: a phone's drawer, a tablet's rail opened out. It follows a finger back out, and while it's
 * open nothing else can be reached. It mounts the first time and stays, so the second opening is instant.
 */
export const SidebarSheet = ({ shellWidth }: { shellWidth: number }) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const words = useLabels();
  const { side, label, controls, slots } = useShellInfo();
  const { open, insets } = useAppShell();
  const { drawer, start, width, close, motion, panel, column, dialog } = useSidebarSheet(shellWidth);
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
              ref={dialog}
              {...TAKES_FOCUS}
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
