import { ROW_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { Avatar } from '@/display/avatar/Avatar';
import { DropdownMenu } from '@/overlays/action/DropdownMenu';
import { APPSHELL_LOOK } from './appshell.constants';
import { styles, themed } from './appshell.styles';
import type { AppShellAccountProps } from './appshell.types';
import { UpDownMark } from './components/Glyphs';
import { RailTip } from './components/RailTip';
import { usePanel } from './hooks/useAppShell';

/** The signed-in person at the foot of the sidebar, with the account's menu. The rail keeps the avatar; a phone's header takes it too. */
export const AppShellAccount = ({
  avatar,
  name,
  description,
  items,
  onPress,
  trailing,
  'aria-label': label = name,
  style,
}: AppShellAccountProps) => {
  const sheet = themed(useTheme());
  const fine = useFinePointer();
  const { mode, inner, fade } = usePanel();
  const row = (press?: () => void, expanded?: boolean) => {
    const inside = (
      <View style={[styles.account, extentOf('width', inner)]}>
        <Avatar src={avatar} name={name} size={APPSHELL_LOOK.account.avatar} />
        <FeelView style={[styles.accountText, fade]}>
          <View style={styles.rowLabel}>
            <Text size="sm" weight="semibold" numberOfLines={1}>
              {name}
            </Text>
            {description ? (
              <Text size="xs" color="textSecondary" numberOfLines={1}>
                {description}
              </Text>
            ) : null}
          </View>
          {items ? <UpDownMark /> : trailing}
        </FeelView>
      </View>
    );
    const box = [styles.clip, sheet.account, mode === 'named' && styles.accountNamed, style];
    return (
      <RailTip label={name}>
        {press ? (
          <Touchable
            role="button"
            aria-label={label}
            aria-expanded={expanded}
            aria-haspopup={items ? 'menu' : undefined}
            onPress={press}
            hover={fine}
            pressFeel={ROW_FEEL}
            focusRing="inset"
            style={box}
          >
            {inside}
          </Touchable>
        ) : (
          <View style={box}>{inside}</View>
        )}
      </RailTip>
    );
  };
  if (!items) return row(onPress);
  return (
    <DropdownMenu actions={items} width={APPSHELL_LOOK.menu.width} align="start">
      {({ open, visible }) => row(open, visible)}
    </DropdownMenu>
  );
};
