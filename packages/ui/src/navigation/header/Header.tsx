import { Button } from '@/actions/button/Button';
import { ChevronMark } from '@/core/components/ChevronMark';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Heading } from '@/foundations/text/Heading';
import { HEADER_LOOK, HEADER_SIZE } from './header.constants';
import { styles, themed } from './header.styles';
import type { HeaderProps } from './header.types';

/**
 * A screen's top bar: a back button, the title and actions; `size="large"` adds a big title under
 * it. Leaves the safe area to the screen.
 */
export const Header = ({
  title,
  subtitle,
  onBack,
  backLabel: backLabelProp,
  leading,
  actions,
  size = HEADER_SIZE.default,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: HeaderProps) => {
  const theme = useTheme(themeProp);
  const look = HEADER_LOOK;
  const sheet = themed(theme);
  const words = useLabels();
  const backLabel = backLabelProp ?? words.back;
  const titleText = title ? (
    <View>
      <Heading level={1} size={look.titleSize} weight={look.titleWeight} numberOfLines={1} style={[styles.heading, slots?.title]}>
        {title}
      </Heading>
      {subtitle ? (
        <Text size="xs" color="textSecondary" numberOfLines={1} style={slots?.subtitle}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  ) : null;
  const back = onBack ? (
    <Button variant="ghost" size="icon" aria-label={backLabel} onPress={onBack}>
      <ChevronMark direction="back" color={theme.colors.text} />
    </Button>
  ) : null;
  return (
    <ThemeScope theme={themeProp}>
      <View
        // A <header> landmark on the web, so assistive tech and crawlers find the page's title bar.
        role="banner"
        style={[sheet.root, style]}
        {...rest}
      >
        <View style={[styles.bar, sheet.bar, slots?.bar]}>
          <View style={styles.side}>{leading ?? back}</View>
          <View style={[styles.title, !(leading || back) && sheet.titleAlone]}>{size === HEADER_SIZE.large ? null : titleText}</View>
          {actions ? <View style={[styles.side, sheet.actions, slots?.actions]}>{actions}</View> : null}
        </View>
        {size === HEADER_SIZE.large && title ? (
          <View style={sheet.large}>
            <Heading level={1} size={look.largeSize} weight="semibold" style={[styles.heading, slots?.title]}>
              {title}
            </Heading>
            {subtitle ? (
              <Text size="sm" color="textSecondary" style={slots?.subtitle}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </ThemeScope>
  );
};
