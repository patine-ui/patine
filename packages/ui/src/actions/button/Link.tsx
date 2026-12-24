import { focusRing } from '@/core/a11y/a11y.utils';
import { DURATION } from '@/core/animation/animation.constants';
import { useHoverTransition } from '@/core/animation/hooks/useHoverTransition';
import { Span } from '@/core/primitives/Span';
import { Text } from '@/core/primitives/Text';
import { useTheme } from '@/core/theme/ThemeProvider';
import { getAnchorProps, openHref } from '@/core/utils/href.utils';
import { linkStyles, styles } from './button.styles';
import { useLink } from './hooks/useLink';
import { EXTERNAL_MARK, LINK_TRANSITION, LINK_UNDERLINE } from './link.constants';
import type { LinkProps } from './link.types';

/**
 * A text link, inline in a sentence or on its own. With `href` it's a real `<a>` on the web (open in a new tab, copy the
 * address) and opens the browser on iOS and Android. In the text's own ink, with a quiet underline that comes up to full
 * strength under a mouse; `underline` can keep it for hover, or leave it out.
 */
export const Link = ({
  children,
  href,
  onPress,
  external = false,
  underline = LINK_UNDERLINE.always,
  disabled = false,
  theme: themeProp,
  style,
  weight = 'medium',
  color,
  ...rest
}: LinkProps) => {
  const theme = useTheme(themeProp);
  const { hovered, held, focusVisible, handlers } = useLink(disabled);
  const eased = useHoverTransition(DURATION.fast, LINK_TRANSITION);
  const sheet = linkStyles(theme);
  const underlined = underline === LINK_UNDERLINE.always || (underline === LINK_UNDERLINE.hover && hovered);
  return (
    <Text
      theme={themeProp}
      role="link"
      color={disabled ? 'textDisabled' : held ? 'textSecondary' : color === 'primary' ? 'primaryText' : (color ?? 'text')}
      weight={weight}
      aria-disabled={disabled}
      {...handlers}
      onPress={
        disabled
          ? undefined
          : (e) => {
              onPress?.(e);
              openHref(e, href);
            }
      }
      style={[
        eased,
        underlined && styles.underline,
        underlined && !hovered && sheet.quiet,
        focusVisible && [sheet.focused, focusRing(theme.colors.primary)],
        style,
      ]}
      {...getAnchorProps(href, external, disabled)}
      {...rest}
    >
      {children}
      {external ? <Span aria-hidden>{EXTERNAL_MARK}</Span> : null}
    </Text>
  );
};
