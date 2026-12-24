import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { Pressable } from '@/core/primitives/View';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { fontSizeOf } from '@/core/utils/style.utils';
import { EMOJI_FEEL, SKIN_TONES, TONE_POPOVER_RISE } from '@/pickers/emoji/emoji.constants';
import { styles, themed } from '@/pickers/emoji/emoji.styles';
import type { SkinTonePopoverProps } from '@/pickers/emoji/emoji.types';
import { getPopoverPlace, squareOf, withSkinTone } from '@/pickers/emoji/emoji.utils';

/** One emoji in every skin tone, over the emoji that was long-pressed; a tap outside closes it. */
export const SkinTonePopover = ({
  emoji,
  left,
  top,
  size,
  fontSize,
  renderEmoji,
  onSelect,
  onClose,
  theme,
  slots,
}: SkinTonePopoverProps) => {
  const words = useLabels();
  const rtl = useDirection() === 'rtl';
  const { progress } = useSpringPresence({ visible: true, spring: theme.motion.springs.snap });
  const arrived = useArriveStyle(progress, { y: TONE_POPOVER_RISE, scaleFrom: 0.9 });
  return (
    <>
      <Pressable style={styles.fillArea} onPress={onClose} tabIndex={-1} role="button" aria-label={words.close} />
      <FeelView
        style={[
          styles.tonePopover,
          getPopoverPlace(left, top, rtl),
          styles.popoverPad,
          themed(theme).popover,
          slots?.skinTonePopover,
          arrived,
        ]}
      >
        {SKIN_TONES.map((tone) => {
          const char = withSkinTone(emoji, tone);
          return (
            <Touchable
              key={tone}
              theme={theme}
              pressFeel={EMOJI_FEEL}
              onPress={() => onSelect(tone)}
              role="button"
              aria-label={`${emoji.name}, skin tone ${tone}`}
              style={[styles.cell, squareOf(size), themed(theme).cell]}
            >
              {renderEmoji ? (
                renderEmoji(char, emoji, fontSize)
              ) : (
                <Text selectable={false} style={[fontSizeOf(fontSize), slots?.emojiText]}>
                  {char}
                </Text>
              )}
            </Touchable>
          );
        })}
      </FeelView>
    </>
  );
};
