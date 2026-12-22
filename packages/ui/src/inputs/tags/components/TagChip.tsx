import { KEEP_FOCUS } from '@/core/a11y/listbox.utils';
import { CloseMark } from '@/core/components/CloseMark';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/tags/tags.styles';
import type { TagChipProps } from '@/inputs/tags/tags.types';

/** One tag and its ✕. On the web the ✕ is out of the Tab order: arrow keys reach it from the text. */
export const TagChip = ({ tag, removeLabel, onRemove, onKeyDown, buttonRef, slots }: TagChipProps) => {
  const theme = useTheme();
  const web = usePlatform() === 'web';
  const sheet = themed(theme);
  return (
    <View style={[styles.tag, sheet.tag, onRemove && sheet.tagRemovable, slots?.tag]} {...KEEP_FOCUS}>
      <Text size="sm" weight="medium" numberOfLines={1} style={[styles.tagLabel, slots?.tagLabel]}>
        {tag}
      </Text>
      {onRemove ? (
        <Touchable
          ref={buttonRef}
          role="button"
          aria-label={removeLabel}
          tabIndex={web ? -1 : 0}
          onPress={onRemove}
          onKeyDown={onKeyDown}
          style={[styles.remove, sheet.remove]}
        >
          <CloseMark size="sm" color={theme.colors.textSecondary} />
        </Touchable>
      ) : null}
    </View>
  );
};
