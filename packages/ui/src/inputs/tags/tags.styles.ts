import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { MIN_INPUT_WIDTH, TAG_DESIGN } from './tags.constants';

export const styles = StyleSheet.create({
  wrap: { flexWrap: 'wrap', alignContent: 'center' },
  input: { minWidth: MIN_INPUT_WIDTH },
  /** With tags that can't change there's nothing to type, so the text takes no line of its own. */
  inputIdle: { minWidth: 1 },
  /** Shrinks before the text does, and scrolls. */
  row: { flexGrow: 0, flexShrink: 1 },
  tag: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%', borderWidth: 1 },
  tagLabel: { flexShrink: 1 },
  remove: { alignItems: 'center', justifyContent: 'center' },
});

export const themed = createStyles((t) => {
  const look = TAG_DESIGN[t.design];
  return {
    field: { gap: 6 },
    rowContent: { gap: 6 },
    tag: {
      minHeight: look.height,
      borderRadius: t.radius[look.radius],
      backgroundColor: look.outlined ? 'transparent' : t.colors.fill,
      borderColor: look.outlined ? t.colors.outline : 'transparent',
      paddingHorizontal: t.spacing.sm + 2,
    },
    tagRemovable: { paddingEnd: 0 },
    remove: { width: look.height - 2, height: look.height - 2, borderRadius: t.radius[look.radius] },
    suggestions: {
      backgroundColor: t.colors.background,
      borderWidth: 1,
      borderColor: t.colors.border,
      borderRadius: t.radius.md,
      paddingVertical: t.spacing.xs,
      overflow: 'hidden',
    },
    suggestionActive: { backgroundColor: t.colors.hover },
  };
});
