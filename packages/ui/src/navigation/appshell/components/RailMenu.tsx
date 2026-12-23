import { type ReactNode, useMemo, useState } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import type { AppShellIcon, PanelInfo, ShellInfo } from '@/navigation/appshell/appshell.types';
import { MarkerContext, PanelContext, ShellContext, SubContext, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { Popover, PopoverContent, PopoverTrigger } from '@/overlays/popover/Popover';
import { NavRow } from './NavRow';

interface RailMenuProps {
  rowKey: string;
  label: string;
  icon?: AppShellIcon;
  badge?: number | boolean;
  count?: number | string;
  marked: boolean;
  current?: boolean;
  disabled?: boolean;
  /** The rows it opens */
  children: ReactNode;
}

/** One icon on the rail for a group, or for a place with places under it: its rows open in a menu at its side. */
export const RailMenu = ({ children, current = false, ...row }: RailMenuProps) => {
  const theme = useTheme();
  const rtl = useDirection() === 'rtl';
  const fine = useFinePointer();
  const shell = useShellInfo();
  const [open, setOpen] = useState(false);
  const { width, padding, offset } = APPSHELL_LOOK.menu;
  const panel = useMemo<PanelInfo>(
    () => ({
      mode: 'full',
      density: fine ? 'mouse' : 'touch',
      inner: width - 2 * padding,
    }),
    [fine, padding, width]
  );
  const inside = useMemo<ShellInfo>(
    () => ({
      ...shell,
      select: (value) => {
        setOpen(false);
        shell.select(value);
      },
    }),
    [shell]
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>
        <NavRow {...row} current={current} onForward={() => setOpen(true)} />
      </PopoverTrigger>
      <PopoverContent
        side={(shell.side === 'start') === rtl ? 'left' : 'right'}
        align="start"
        sideOffset={offset}
        aria-label={row.label}
        style={themed(theme).menu}
      >
        <ShellContext.Provider value={inside}>
          <PanelContext.Provider value={panel}>
            <MarkerContext.Provider value={null}>
              <SubContext.Provider value={true}>
                <Text size="xs" weight="medium" color="textSecondary" numberOfLines={1} style={styles.menuHeading}>
                  {row.label}
                </Text>
                <Scroll style={styles.menuList}>
                  <View style={styles.menu} {...ARROW_FOCUS}>
                    {children}
                  </View>
                </Scroll>
              </SubContext.Provider>
            </MarkerContext.Provider>
          </PanelContext.Provider>
        </ShellContext.Provider>
      </PopoverContent>
    </Popover>
  );
};
