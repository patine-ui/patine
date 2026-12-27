import { useMemo, useState } from 'react';

import { useFinePointer } from '@/core/hooks/useFinePointer';
import { APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import type { PanelInfo, ShellInfo } from '@/navigation/appshell/appshell.types';
import { useShellInfo } from './useAppShell';

/** A menu beside the rail: the panel its rows are drawn for, and a shell whose choice also closes it. */
export const useRailMenu = () => {
  const fine = useFinePointer();
  const shell = useShellInfo();
  const [open, setOpen] = useState(false);
  const { width, padding } = APPSHELL_LOOK.menu;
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
  return {
    open,
    setOpen,
    panel,
    inside,
  };
};
