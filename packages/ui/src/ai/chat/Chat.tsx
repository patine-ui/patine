import { FeelView, useArriveStyle, useSpringPresence } from '@/core/animation';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { isTextContent } from '@/core/utils/text.utils';
import { BUBBLE_ARRIVE, MESSAGE_FROM } from './chat.constants';
import { styles, themed } from './chat.styles';
import type { MessageBubbleProps } from './chat.types';

/** One chat message: mine at the end in the primary color, theirs at the start, with an optional name above and time under it. It arrives from its sender's side. */
export const MessageBubble = ({
  from = MESSAGE_FROM.them,
  name,
  meta,
  appear = true,
  theme: themeProp,
  style,
  styles: slots,
  children,
  ...rest
}: MessageBubbleProps) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const rtl = useDirection() === 'rtl';
  const { progress } = useSpringPresence({ visible: true, appear, spring: theme.motion.springs.snap });
  const side = (from === MESSAGE_FROM.me) === rtl ? -1 : 1;
  const arriving = useArriveStyle(progress, { x: side * BUBBLE_ARRIVE.x, y: BUBBLE_ARRIVE.y });
  return (
    <ThemeScope theme={themeProp}>
      <FeelView style={[styles.message, from === MESSAGE_FROM.me ? styles.mine : styles.theirs, arriving, style]} {...rest}>
        {name ? (
          <Text size="xs" weight="medium" color="textSecondary" style={sheet.caption}>
            {name}
          </Text>
        ) : null}
        <View style={[sheet[from], slots?.bubble]}>
          {isTextContent(children) ? (
            <Text selectable style={[from === MESSAGE_FROM.me ? sheet.meText : sheet.themText, slots?.text]}>
              {children}
            </Text>
          ) : (
            children
          )}
        </View>
        {isTextContent(meta) ? (
          <Text size="xs" color="textSecondary" style={sheet.caption}>
            {meta}
          </Text>
        ) : meta ? (
          <View style={sheet.caption}>{meta}</View>
        ) : null}
      </FeelView>
    </ThemeScope>
  );
};
