import type { StyleProp, ViewStyle } from 'react-native';

import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { Completion } from '@/feedback/completion/Completion';
import { COMPLETION_STATUS } from '@/feedback/completion/completion.constants';
import type { CompletionSize } from '@/feedback/completion/completion.types';

interface Props {
  full: boolean;
  size: CompletionSize;
  theme: Theme;
  style: StyleProp<ViewStyle>;
}

/** The library's one completion moment, once the bar or the ring is full. It keeps its place before that, so nothing moves as it comes. */
export const FullMark = ({ full, size, theme, style }: Props) => (
  <View pointerEvents="none" style={[cs.center, style]}>
    <Completion status={full ? COMPLETION_STATUS.success : COMPLETION_STATUS.idle} size={size} theme={theme} />
  </View>
);
