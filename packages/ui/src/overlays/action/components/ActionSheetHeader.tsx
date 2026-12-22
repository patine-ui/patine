import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { Heading } from '@/foundations/text/Heading';
import { styles, themed } from '@/overlays/action/action.styles';
import type { ActionSheetHeaderProps } from '@/overlays/action/action.types';

export const ActionSheetHeader = ({ title, message, compact = false, theme, slots }: ActionSheetHeaderProps) => {
  if (!title && !message) return null;
  return (
    <View style={[styles.header, themed(theme).header, compact && themed(theme).compactHeader, slots?.header]}>
      {title && compact ? (
        <Text size="xs" weight="medium" color="textSecondary" numberOfLines={1} style={slots?.title}>
          {title}
        </Text>
      ) : title ? (
        <Heading level={2} theme={theme} size="md" weight="semibold" style={slots?.title}>
          {title}
        </Heading>
      ) : null}
      {message ? (
        <Text size="sm" color="textSecondary" style={slots?.message}>
          {message}
        </Text>
      ) : null}
    </View>
  );
};
