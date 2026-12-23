import { Scroll } from '@/core/primitives/Scroll';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from './chat.styles';
import type { ChatThreadProps } from './chat.types';
import { useFollow } from './hooks/useFollow';

/**
 * A conversation that scrolls: messages, tool calls and events, oldest first. It stays on the newest one as answers stream in, and
 * lets go when the user scrolls up to read. For thousands of messages use an inverted `VirtualList`.
 */
export const ChatThread = ({ follow = true, theme: themeProp, contentContainerStyle, children, ...rest }: ChatThreadProps) => {
  const theme = useTheme(themeProp);
  const following = useFollow(follow, rest);
  return (
    <ThemeScope theme={themeProp}>
      <Scroll
        scrollEventThrottle={16}
        {...rest}
        {...following}
        contentContainerStyle={[styles.thread, themed(theme).thread, contentContainerStyle]}
      >
        {children}
      </Scroll>
    </ThemeScope>
  );
};
