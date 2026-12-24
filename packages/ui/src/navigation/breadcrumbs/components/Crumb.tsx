import type { ReactNode, Ref } from 'react';
import type { HostInstance, StyleProp, TextStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { CRUMB_FEEL, CRUMB_REST, CRUMB_SLOP } from '@/navigation/breadcrumbs/breadcrumbs.constants';
import { styles, themed } from '@/navigation/breadcrumbs/breadcrumbs.styles';

interface Props {
  label: string;
  onPress?: () => void;
  href?: string;
  external?: boolean;
  accessibilityName?: string;
  icon?: ReactNode;
  labelStyle?: StyleProp<TextStyle>;
  /** 'button' for the '…', which unfolds the trail where it is. Default: 'link' */
  role?: 'link' | 'button';
  ref?: Ref<HostInstance>;
}

/** One level of the trail: a link back up, or plain text when it has nowhere to go. */
export const Crumb = ({ label, onPress, href, external, accessibilityName, icon, labelStyle, role = 'link', ref }: Props) => {
  const theme = useTheme();
  const style = [styles.crumb, themed(theme).crumb];
  // A crumb without onPress is plain text, not a disabled link.
  const pressable = !!(onPress || href);
  const feel = usePressFeel(theme);
  // A colour of the caller's own stays at full strength.
  const warmed = useGlowStyle(feel.hover, { from: labelStyle ? 1 : CRUMB_REST });
  const content = (
    <FeelView style={[style, warmed]}>
      {icon}
      <Text size="sm" style={labelStyle}>
        {label}
      </Text>
    </FeelView>
  );
  if (!pressable) return <View aria-label={accessibilityName}>{content}</View>;
  return (
    <Touchable
      ref={ref}
      pressFeel={CRUMB_FEEL}
      // The word comes up to full strength, so a tint would be a second answer.
      hover={false}
      role={role}
      aria-label={accessibilityName}
      onPress={onPress}
      href={href}
      external={external}
      hitSlop={CRUMB_SLOP}
      onHoverIn={feel.handlers.onHoverIn}
      onHoverOut={feel.handlers.onHoverOut}
      style={themed(theme).crumb}
    >
      {content}
    </Touchable>
  );
};
