import { useWindowDimensions } from 'react-native';

import { PLATFORM } from '@/core/core.constants';
import { useDirection, usePlatform } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { barUnder } from '@/core/utils/window.utils';
import { DIALOG_RISE } from '@/overlays/dialog/dialog.constants';
import { DRAWER_SIDE, FULL_SCREEN_RISE, MODAL_LAYOUT, MODAL_LOOK, MODAL_SIZE } from '@/overlays/modal/modal.constants';
import { styles } from '@/overlays/modal/modal.styles';
import type { DrawerSide, ModalFrame, ModalLayout, ModalSize } from '@/overlays/modal/modal.types';
import { getDrawerWidth } from '@/overlays/modal/modal.utils';
import { EXPANDED_TOP_INSET, IOS_BOTTOM_INSET } from '@/overlays/sheet/sheet.constants';

interface FrameOptions {
  layout: ModalLayout;
  size: ModalSize;
  side?: DrawerSide;
  theme: Theme;
}

/**
 * Where the panel sits and how it enters. Centered: a card that grows in. Full screen: the whole screen, below the status
 * bar and above the home indicator or Android's bar, rising in. Drawer: a full-height side panel sliding in from its edge.
 */
// ponytail: fixed status-bar and home-indicator insets (core has no safe-area API), the same ones BottomSheet uses.
export const useModalFrame = ({ layout, size, side = DRAWER_SIDE.end, theme }: FrameOptions): ModalFrame => {
  const rtl = useDirection() === 'rtl';
  const window = useWindowDimensions();
  const platform = usePlatform();
  const insets = {
    paddingTop: EXPANDED_TOP_INSET[platform] ?? 0,
    paddingBottom: platform === PLATFORM.ios ? IOS_BOTTOM_INSET : barUnder(window.height),
  };
  const surface = { backgroundColor: theme.colors.sheet, boxShadow: theme.shadows[MODAL_LOOK.shadow] };

  if (layout === MODAL_LAYOUT.centered)
    return {
      layout,
      container: styles.centered,
      panel: [styles.centeredPanel, surface, { maxWidth: MODAL_SIZE[size].modal, borderRadius: theme.radius[MODAL_LOOK.radius] }],
      from: { y: DIALOG_RISE, scaleFrom: MODAL_LOOK.scaleFrom },
    };
  if (layout === MODAL_LAYOUT.fullScreen)
    return {
      layout,
      container: styles.fill,
      panel: [styles.fullPanel, surface, insets],
      from: { y: FULL_SCREEN_RISE, tight: true },
    };

  const width = getDrawerWidth(size, window.width);
  const atStart = side === DRAWER_SIDE.start;
  // Start is the left edge in LTR, the right in RTL; the slide comes from off that edge.
  const offscreen = (atStart ? -width : width) * (rtl ? -1 : 1);
  return {
    layout,
    container: [styles.drawerRow, { justifyContent: atStart ? 'flex-start' : 'flex-end' }],
    panel: [styles.drawerPanel, surface, insets, { width }],
    from: { x: offscreen, tight: true },
  };
};
