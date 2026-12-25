import { ChevronMark } from '@/core/components/ChevronMark';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { Heading } from '@/foundations/text/Heading';
import { Breadcrumbs } from '@/navigation/breadcrumbs/Breadcrumbs';
import { Header } from '@/navigation/header/Header';
import { AppShellTrigger } from './AppShellTrigger';
import { APPSHELL_FORM } from './appshell.constants';
import { styles, themed } from './appshell.styles';
import type { AppShellHeaderProps } from './appshell.types';
import { findTrail, getCrumbs, getInsetPadding } from './appshell.utils';
import { useAppShellLayout, useShellInfo } from './hooks/useAppShell';

/**
 * A view's top bar, drawn for the shell around it: beside a sidebar or a rail, the toggle, the way here and the view's actions;
 * on a phone the `Header`, with the menu on a section's root and a back button on a pushed view. It leaves room for the status bar.
 */
export const AppShellHeader = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  onBack,
  size,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: AppShellHeaderProps) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const { form, insets } = useAppShellLayout();
  const { nav, value, canToggle } = useShellInfo();
  const top = getInsetPadding({ top: insets.top, bottom: 0, start: 0, end: 0 });

  if (form === APPSHELL_FORM.bar) {
    const last = breadcrumbs?.[breadcrumbs.length - 1];
    const back = onBack ?? breadcrumbs?.[breadcrumbs.length - 2]?.onPress;
    return (
      <Header
        title={title ?? last?.label}
        subtitle={subtitle}
        actions={actions}
        onBack={back}
        leading={back || !canToggle ? undefined : <AppShellTrigger />}
        size={size}
        theme={themeProp}
        styles={slots}
        style={[top, style]}
        {...rest}
      />
    );
  }

  const section = findTrail(nav, value)?.item.label;
  const crumbs = getCrumbs({ title, breadcrumbs, onBack, section });
  return (
    <ThemeScope theme={themeProp}>
      <View style={[sheet.headerBar, top, style]} {...rest}>
        <View style={styles.headerBar}>
          {canToggle ? (
            <>
              <AppShellTrigger />
              <View style={sheet.headerRule} />
            </>
          ) : null}
          <View style={styles.headerTitle}>
            {crumbs.length > 1 ? (
              <Breadcrumbs
                items={crumbs}
                separator={<ChevronMark color={theme.colors.textDisabled} />}
                styles={{ current: styles.crumb }}
              />
            ) : crumbs[0] ? (
              <Heading level={1} size="sm" weight="semibold" font="body" numberOfLines={1} style={styles.heading}>
                {crumbs[0].label}
              </Heading>
            ) : null}
            {subtitle ? (
              <Text size="xs" color="textSecondary" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {actions ? <View style={styles.headerActions}>{actions}</View> : null}
        </View>
      </View>
    </ThemeScope>
  );
};
