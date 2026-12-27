import { SpinRing } from '@/core/components/SpinRing';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles, themed } from '@/inputs/select/select.styles';
import type { LoadingStateProps } from '@/inputs/select/select.types';

export const LoadingState = ({ text, renderLoading, theme, slots }: LoadingStateProps) => (
  <View style={[styles.loading, themed(theme).loading, slots?.loading]} role="progressbar" aria-label={text}>
    {renderLoading ? (
      renderLoading(theme)
    ) : (
      <>
        <SpinRing color={theme.colors.primaryText} />
        <Text size="sm" color="textSecondary" style={slots?.loadingText}>
          {text}
        </Text>
      </>
    )}
  </View>
);
