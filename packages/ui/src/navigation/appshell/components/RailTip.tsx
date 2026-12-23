import type { ReactElement } from 'react';
import { useContext } from 'react';

import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import { styles } from '@/navigation/appshell/appshell.styles';
import { PanelContext, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { Tooltip } from '@/overlays/tooltip/Tooltip';

/** Names an icon on the rail, beside it. Off wherever the label is on screen, and for a finger. */
export const RailTip = ({ label, count, children }: { label: string; count?: number | string; children: ReactElement }) => {
  const rail = useContext(PanelContext)?.mode === 'rail';
  const fine = useFinePointer();
  const rtl = useDirection() === 'rtl';
  const { side } = useShellInfo();
  return (
    <Tooltip
      open={rail && fine ? undefined : false}
      side={(side === 'start') === rtl ? 'left' : 'right'}
      sideOffset={APPSHELL_LOOK.menu.offset}
      content={
        // The icon already has this name; it's here for the eye.
        <View aria-hidden style={styles.tip}>
          <Text size="xs" weight="medium" color="background">
            {label}
          </Text>
          {count === undefined ? null : (
            <Text size="xs" weight="medium" color="background" font="numeric" style={styles.tipCount}>
              {count}
            </Text>
          )}
        </View>
      }
    >
      {children}
    </Tooltip>
  );
};
