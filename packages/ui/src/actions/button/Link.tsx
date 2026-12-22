import { useState } from 'react';

import { Text } from '@/core/primitives/Text';
import { getAnchorProps, openHref } from '@/core/utils/href.utils';
import { styles } from './button.styles';
import { EXTERNAL_MARK, LINK_UNDERLINE } from './link.constants';
import type { LinkProps } from './link.types';

/**
 * A text link, inline in a sentence or on its own. With `href` it's a real `<a>` on the web (open in a new tab, copy the
 * address) and opens the browser on iOS and Android. Underlined on hover, always, or not at all.
 */
export const Link = ({
  children,
  href,
  onPress,
  external = false,
  underline = LINK_UNDERLINE.hover,
  disabled = false,
  theme: themeProp,
  style,
  weight = 'medium',
  color,
  ...rest
}: LinkProps) => {
  const [hovered, setHovered] = useState(false);
  const underlined = underline === LINK_UNDERLINE.always || (underline === LINK_UNDERLINE.hover && hovered);
  return (
    <Text
      theme={themeProp}
      role="link"
      color={disabled ? 'textDisabled' : (color ?? 'primary')}
      weight={weight}
      aria-disabled={disabled}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPress={
        disabled
          ? undefined
          : (e) => {
              onPress?.(e);
              openHref(e, href);
            }
      }
      style={[underlined && styles.underline, style]}
      {...getAnchorProps(href, external, disabled)}
      {...rest}
    >
      {children}
      {external ? EXTERNAL_MARK : null}
    </Text>
  );
};
