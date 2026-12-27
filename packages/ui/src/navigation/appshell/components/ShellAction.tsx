import { PRESS_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { ContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import type { AppShellAction } from '@/navigation/appshell/appshell.types';
import { usePanel, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { RailTip } from './RailTip';

/** The one thing the app is for: a wide button with its word, a round one on the rail. */
export const ShellAction = ({ icon, label, onPress, disabled }: AppShellAction) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const { mode, density, fade } = usePanel();
  const { slots } = useShellInfo();
  const ink = theme.colors.onPrimary;
  const full = mode === 'full';
  const drawer = density === 'drawer';
  return (
    <RailTip label={label}>
      <Touchable
        role="button"
        aria-label={label}
        disabled={disabled}
        onPress={onPress}
        pressFeel={PRESS_FEEL}
        feedbackColor={ink}
        style={[
          styles.action,
          sheet.action,
          full ? [styles.actionFull, drawer ? sheet.actionDrawer : sheet.actionFull] : styles.actionRail,
          mode === 'named' && styles.actionNamed,
          slots?.action,
        ]}
      >
        <ContentColor color={ink}>
          {typeof icon === 'function' ? icon({ selected: false, color: ink, size: APPSHELL_LOOK.action.icon }) : icon}
        </ContentColor>
        {full ? (
          <FeelView style={[styles.actionWord, fade]}>
            <Text size={drawer ? 'md' : 'sm'} weight="semibold" numberOfLines={1} style={sheet.actionLabel}>
              {label}
            </Text>
          </FeelView>
        ) : null}
      </Touchable>
    </RailTip>
  );
};
