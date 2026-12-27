import { FeelView } from '@/core/animation/feel';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { styles, themed } from './appshell.styles';
import type { AppShellBrandProps } from './appshell.types';
import { usePanel } from './hooks/useAppShell';

/** The app at the top of its sidebar: its mark, its name and a line under it. The rail keeps the mark. */
export const AppShellBrand = ({ mark, title, subtitle, style, ...rest }: AppShellBrandProps) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const { mode, inner, fade } = usePanel();
  const named = mode === 'named';
  return (
    <View accessible aria-label={title} style={[styles.brand, named ? styles.named : extentOf('width', inner), style]} {...rest}>
      <View style={[styles.mark, sheet.mark]}>
        <ContentColor color={theme.colors.onPrimary}>{mark}</ContentColor>
      </View>
      {named ? null : (
        <FeelView style={[styles.rowLabel, fade]}>
          <Text size="sm" weight="semibold" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text size="xs" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </FeelView>
      )}
    </View>
  );
};
