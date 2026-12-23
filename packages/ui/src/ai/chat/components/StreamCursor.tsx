import { styles, themed } from '@/ai/chat/chat.styles';
import type { Theme } from '@/core';
import { View } from '@/core/primitives/View';

/** Where the next word of an answer comes. */
export const StreamCursor = ({ theme }: { theme: Theme }) => <View aria-hidden style={[styles.cursor, themed(theme).cursor]} />;
