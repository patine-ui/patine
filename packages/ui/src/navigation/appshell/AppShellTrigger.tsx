import { cs } from '@/core/core.styles';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { useHydrated } from '@/core/hooks/useHydrated';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { Avatar } from '@/display/avatar/Avatar';
import { Kbd } from '@/display/kbd/Kbd';
import { Tooltip } from '@/overlays/tooltip/Tooltip';
import { APPSHELL_FORM, APPSHELL_LOOK } from './appshell.constants';
import { styles } from './appshell.styles';
import type { AppShellTriggerProps } from './appshell.types';
import { isApple, shortcutKeys } from './appshell.utils';
import { MenuMark, PanelMark } from './components/Glyphs';
import { useAccount } from './hooks/useAccount';
import { useAppShell, useShellInfo } from './hooks/useAppShell';

/**
 * What opens and closes the navigation, for a header of your own: the sidebar's toggle, and on a phone the drawer's, which is the
 * account's avatar when the shell has one. Draws nothing where there is nothing to open.
 */
export const AppShellTrigger = ({ style }: AppShellTriggerProps) => {
  const theme = useTheme();
  const words = useLabels();
  const fine = useFinePointer();
  const web = usePlatform() === 'web';
  const drawn = useHydrated();
  const { side, shortcut, controls, hasSheet, canToggle } = useShellInfo();
  const { form, collapsed, open, toggle } = useAppShell();
  const account = useAccount();
  if (!canToggle) return null;

  if (form === APPSHELL_FORM.bar) {
    return (
      <Touchable
        role="button"
        aria-label={words.openMenu}
        aria-expanded={open}
        aria-controls={controls}
        aria-haspopup="dialog"
        onPress={toggle}
        hover={fine}
        style={[styles.trigger, !!account && styles.picture, style]}
      >
        {account ? (
          <Avatar src={account.avatar} name={account.name} size={APPSHELL_LOOK.triggerAvatar} />
        ) : (
          <MenuMark color={theme.colors.text} />
        )}
      </Touchable>
    );
  }

  const expanded = hasSheet ? open : !collapsed;
  const label = expanded ? words.collapseSidebar : words.expandSidebar;
  const button = (
    <Touchable
      role="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      onPress={toggle}
      hover={fine}
      style={[styles.headerButton, style]}
    >
      <PanelMark expanded={expanded} end={side === 'end'} />
    </Touchable>
  );
  if (!web || !fine) return button;
  return (
    <Tooltip
      side="bottom"
      align="start"
      content={
        <View aria-hidden style={cs.rowCenter}>
          <Text size="xs" weight="medium" color="background">
            {label}
          </Text>
          {shortcut ? <Kbd keys={shortcutKeys(shortcut, drawn && isApple())} size="sm" style={styles.tipKeys} /> : null}
        </View>
      }
    >
      {button}
    </Tooltip>
  );
};
