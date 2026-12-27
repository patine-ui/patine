import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { isTextContent } from '@/core/utils/text.utils';
import { BUBBLE_ARRIVE, MESSAGE_FROM, MESSAGE_VARIANT } from './chat.constants';
import { styles, themed } from './chat.styles';
import type { MessageBubbleProps } from './chat.types';
import { StreamCursor } from './components/StreamCursor';

/**
 * One chat message: mine at the end in the primary color, theirs at the start, with an optional name above and time under it. It arrives from its
 * sender's side. An assistant's answer reads best as `plain` text across the thread, and `streaming` while its words still come.
 */
export const MessageBubble = ({
  from = MESSAGE_FROM.them,
  variant = MESSAGE_VARIANT.bubble,
  streaming = false,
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
  const plain = variant === MESSAGE_VARIANT.plain;
  const side = (from === MESSAGE_FROM.me) === rtl ? -1 : 1;
  const arriving = useArriveStyle(progress, { x: plain ? 0 : side * BUBBLE_ARRIVE.x, y: BUBBLE_ARRIVE.y });
  return (
    <ThemeScope theme={themeProp}>
      <FeelView
        aria-busy={streaming || undefined}
        style={[styles.message, from === MESSAGE_FROM.me ? styles.mine : styles.theirs, arriving, style]}
        {...rest}
      >
        {name ? (
          <Text size="xs" weight="medium" color="textSecondary" style={sheet.caption}>
            {name}
          </Text>
        ) : null}
        <View style={[plain ? styles.plain : sheet[from], slots?.bubble]}>
          {isTextContent(children) ? (
            <Text selectable style={[plain || from === MESSAGE_FROM.them ? sheet.themText : sheet.meText, slots?.text]}>
              {children}
              {streaming ? <StreamCursor theme={theme} /> : null}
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
