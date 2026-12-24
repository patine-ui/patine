import { memo, useMemo } from 'react';

import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useWidthStyle } from '@/core/animation/hooks/useWidthStyle';
import { cs } from '@/core/core.styles';
import { InertView } from '@/core/primitives/InertView';
import { useTheme } from '@/core/theme/ThemeProvider';
import { APPSHELL_LOOK, LABEL_DELAY_MS } from '@/navigation/appshell/appshell.constants';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import type { PanelDensity, PanelInfo, PanelMode } from '@/navigation/appshell/appshell.types';
import { getColumnPadding, getPanelInner } from '@/navigation/appshell/appshell.utils';
import { PanelContext, useAppShellLayout, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { NavEntries } from './NavEntries';

interface DockedSidebarProps {
  id: string;
  mode: PanelMode;
  density: PanelDensity;
  /** 0 when it's collapsed away */
  width: number;
  /** The width changed with the form, not by a press: it cuts */
  cut: boolean;
}

/** The column beside the content. Its width closes over the labels; the icons stay where they are. */
export const DockedSidebar = memo(({ id, mode, density, width, cut }: DockedSidebarProps) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const { side, label, slots } = useShellInfo();
  const { insets } = useAppShellLayout();
  const start = side === 'start';
  const notch = start ? insets.start : insets.end;
  const column = useWidthStyle(width === 0 ? 0 : width + notch, { duration: DURATION.base, cut });
  const full = mode === 'full' && width > 0;
  const fade = useGlowStyle(useEaseTo(full ? 1 : 0, cut ? 0 : DURATION.fast, full && !cut ? LABEL_DELAY_MS : 0));
  const panel = useMemo<PanelInfo>(
    () => ({
      mode,
      density,
      inner: getPanelInner(APPSHELL_LOOK.width.full, true),
      fade,
    }),
    [density, fade, mode]
  );
  return (
    <FeelView
      role="navigation"
      aria-label={label}
      id={id}
      style={[styles.column, sheet.column, width > 0 && (start ? sheet.edgeEnd : sheet.edgeStart), slots?.sidebar, column]}
    >
      <InertView inert={width === 0} style={[cs.flex1, getColumnPadding(insets, side)]}>
        <PanelContext.Provider value={panel}>
          <NavEntries />
        </PanelContext.Provider>
      </InertView>
    </FeelView>
  );
});
