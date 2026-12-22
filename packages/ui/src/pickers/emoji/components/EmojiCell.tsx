import { memo } from 'react';

import { GridCell } from '@/core/components/GridCell';
import { Text } from '@/core/primitives/Text';
import { fontSizeOf } from '@/core/utils/style.utils';
import { styles } from '@/pickers/emoji/emoji.styles';
import type { EmojiCellProps } from '@/pickers/emoji/emoji.types';

export const EmojiCell = memo(({ grid, emoji, char, size, fontSize, renderEmoji, onSelect, onLongPress, theme, slots }: EmojiCellProps) => (
  <GridCell
    grid={grid}
    theme={theme}
    onPress={() => onSelect(emoji, char)}
    onLongPress={onLongPress && (() => onLongPress(emoji))}
    aria-label={emoji.name}
    style={({ pressed }) => [
      styles.cell,
      { width: size, height: size, borderRadius: theme.radius.sm },
      pressed && styles.cellPressed,
      slots?.emojiCell,
    ]}
  >
    {renderEmoji ? (
      renderEmoji(char, emoji, fontSize)
    ) : (
      <Text selectable={false} style={[fontSizeOf(fontSize), slots?.emojiText]}>
        {char}
      </Text>
    )}
  </GridCell>
));
