import { useMemo } from 'react';

import { FeelView } from '@/core/animation/feel';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import type { TextProps } from '@/foundations/text/text.types';
import { AlertContext, useAlertText, useAlertTitleStyle } from './AlertContext';
import { ALERT_LOOK, ALERT_VARIANT } from './alert.constants';
import { styles, themed } from './alert.styles';
import type { AlertProps } from './alert.types';
import { getAlertAccent } from './alert.utils';
import { useAlertAnnouncement } from './hooks/useAlertAnnouncement';
import { useAlertPresence } from './hooks/useAlertPresence';

/**
 * A message that needs attention: give it `title`, `description` and an `action` such as a dismiss ✕, or put AlertTitle and
 * AlertDescription inside.
 * Destructive alerts (or any with `live`) are read out by screen readers when they appear, on every platform. It lands as it
 * appears, and leaves when `open` turns to false.
 */
export const Alert = ({ open = true, ...props }: AlertProps) => {
  const presence = useAlertPresence(open, props.style);
  return presence.mounted ? <AlertCard {...props} open={open} presence={presence} /> : null;
};

/** Mounted anew each time the alert appears, so it's announced each time. */
const AlertCard = ({
  open,
  presence,
  variant = ALERT_VARIANT.default,
  icon,
  live,
  title,
  description,
  action,
  theme: themeProp,
  style,
  children,
  onLayout,
  ...rest
}: AlertProps & { presence: ReturnType<typeof useAlertPresence> }) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const titleStyle = sheet[`${variant}Title`];
  const announce = live ?? variant === ALERT_VARIANT.destructive;
  const register = useAlertAnnouncement(announce);
  const ctx = useMemo(
    () => ({
      titleStyle,
      register,
    }),
    [titleStyle, register]
  );
  return (
    <ThemeScope theme={themeProp}>
      <AlertContext.Provider value={ctx}>
        <FeelView
          role={announce ? 'alert' : undefined}
          aria-live={announce ? 'assertive' : undefined}
          // On its way out nothing in it can be pressed again.
          pointerEvents={open ? 'auto' : 'none'}
          {...rest}
          onLayout={(event) => {
            presence.onLayout(event);
            onLayout?.(event);
          }}
          style={[styles.alert, sheet.alert, sheet[variant], style, presence.style]}
        >
          <ContentColor color={getAlertAccent(theme.colors, variant)}>{icon}</ContentColor>
          <View style={styles.body}>
            {title ? <AlertTitle>{title}</AlertTitle> : null}
            {description ? <AlertDescription>{description}</AlertDescription> : null}
            {children}
          </View>
          {action}
        </FeelView>
      </AlertContext.Provider>
    </ThemeScope>
  );
};

/** The alert's first line, in its variant's color. */
export const AlertTitle = ({ weight = ALERT_LOOK.titleWeight, style, ...rest }: TextProps) => {
  const titleStyle = useAlertTitleStyle();
  useAlertText(rest.children);
  return <Text weight={weight} style={[titleStyle, style]} {...rest} />;
};

/** The detail under the title. */
export const AlertDescription = ({ size = ALERT_LOOK.textSize, color = 'textSecondary', ...rest }: TextProps) => {
  useAlertText(rest.children);
  return <Text size={size} color={color} {...rest} />;
};
