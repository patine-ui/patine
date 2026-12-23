import { isValidElement } from 'react';

import { AppShellAccount } from '@/navigation/appshell/AppShellAccount';
import type { AppShellAccountProps } from '@/navigation/appshell/appshell.types';
import { useShellInfo } from './useAppShell';

/** The signed-in person, when the sidebar's footer is an `AppShellAccount`: a phone's header shows their picture as the menu. */
export const useAccount = (): AppShellAccountProps | undefined => {
  const { footer } = useShellInfo();
  const node = typeof footer === 'function' ? footer({ collapsed: false }) : footer;
  return isValidElement<AppShellAccountProps>(node) && node.type === AppShellAccount ? node.props : undefined;
};
