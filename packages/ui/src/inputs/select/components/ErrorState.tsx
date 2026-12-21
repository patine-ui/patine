import { Button } from '@/actions/button/Button';
import { View } from '@/core/primitives/View';
import { Alert } from '@/feedback/alert/Alert';
import { styles, themed } from '@/inputs/select/select.styles';
import type { ErrorStateProps } from '@/inputs/select/select.types';

/** In place of the options when `loadOptions` fails: says so, to screen readers too, with a button that asks again. */
export const ErrorState = ({ text, retryLabel, onRetry, theme, slots }: ErrorStateProps) => (
  <View style={[themed(theme).error, slots?.empty]}>
    <Alert
      variant="destructive"
      style={styles.error}
      description={text}
      action={
        <Button variant="outline" size="sm" onPress={onRetry}>
          {retryLabel}
        </Button>
      }
    />
  </View>
);
