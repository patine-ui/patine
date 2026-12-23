import { memo } from 'react';

import { GridCell } from '@/core/components/GridCell';
import { Text } from '@/core/primitives/Text';
import { fontSizeOf } from '@/core/utils/style.utils';
import { EMOJI_FEEL } from '@/pickers/emoji/emoji.constants';
import { styles, themed } from '@/pickers/emoji/emoji.styles';
import type { EmojiCellProps } from '@/pickers/emoji/emoji.types';
import { squareOf } from '@/pickers/emoji/emoji.utils';

export const EmojiCell = memo(({ grid, emoji, char, size, fontSize, renderEmoji, onSelect, onLongPress, theme, slots }: EmojiCellProps) => (
  <GridCell
    grid={grid}
    theme={theme}
    pressFeel={EMOJI_FEEL}
    onPress={() => onSelect(emoji, char)}
    onLongPress={onLongPress && (() => onLongPress(emoji))}
    aria-label={emoji.name}
    style={[styles.cell, squareOf(size), themed(theme).cell, slots?.emojiCell]}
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
