import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { mono, styles, themed } from './chat.styles';
import type { ChatStatusProps } from './chat.types';

/** A quiet line across the thread for something that happened and nobody said, such as an assistant that connected to a server. */
export const ChatStatus = ({ title, description, theme: themeProp, style, styles: slots, ...rest }: ChatStatusProps) => {
  const theme = useTheme(themeProp);
  const text = [mono(theme).text, styles.statusText];
  return (
    <ThemeScope theme={themeProp}>
      <View aria-live="polite" style={[styles.status, themed(theme).status, style]} {...rest}>
        <Text weight="medium" style={[text, slots?.title]}>
          {title}
        </Text>
        {description ? (
          <Text color="textSecondary" style={[text, slots?.description]}>
            {description}
          </Text>
        ) : null}
      </View>
    </ThemeScope>
  );
};
