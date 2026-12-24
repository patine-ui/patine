import { KEEP_FOCUS } from '@/core/a11y/listbox.utils';
import { FeelView } from '@/core/animation/feel';
import { useItemPresence } from '@/core/animation/hooks/useItemPresence';
import { usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { Pill } from '@/display/pill/Pill';
import { TAG_GAP } from '@/inputs/tags/tags.constants';
import { styles } from '@/inputs/tags/tags.styles';
import type { TagChipProps } from '@/inputs/tags/tags.types';

/** One tag, a Pill that pops in and folds away. On the web its ✕ is out of the Tab order: arrow keys reach it from the text. */
export const TagChip = ({ tag, fresh, leaving, onGone, removeLabel, onRemove, onKeyDown, buttonRef, slots }: TagChipProps) => {
  const { snap } = useTheme().motion.springs;
  const web = usePlatform() === 'web';
  const presence = useItemPresence({
    fresh,
    leaving,
    gap: TAG_GAP,
    spring: snap,
    onGone,
  });
  return (
    <FeelView
      onLayout={presence.onLayout}
      aria-hidden={leaving}
      pointerEvents={leaving ? 'none' : 'auto'}
      style={[styles.tag, leaving && styles.leaving, presence.style]}
    >
      <Pill
        {...KEEP_FOCUS}
        onRemove={onRemove}
        removeLabel={removeLabel}
        removeProps={{ ref: buttonRef, tabIndex: web ? -1 : 0, onKeyDown }}
        style={slots?.tag}
        styles={{ label: slots?.tagLabel }}
      >
        {tag}
      </Pill>
    </FeelView>
  );
};
