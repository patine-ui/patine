import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { MIN_INPUT_WIDTH, TAG_GAP } from './tags.constants';

export const styles = StyleSheet.create({
  /** One line sits in the middle, as with `center`, which a phone would push a second line out over the label with. */
  wrap: { flexWrap: 'wrap', alignContent: 'space-around' },
  input: { minWidth: MIN_INPUT_WIDTH },
  /** With tags that can't change there's nothing to type, so the text takes no line of its own. */
  inputIdle: { minWidth: 1 },
  /** Shrinks before the text does, and scrolls. */
  row: { flexGrow: 0, flexShrink: 1 },
  /** Pills are taller than a line of text, so the box gives them its padding: it's as tall with one as without. */
  field: { gap: TAG_GAP, paddingVertical: 4 },
  rowContent: { gap: TAG_GAP },
  tag: { maxWidth: '100%' },
  leaving: { overflow: 'hidden' },
});

export const themed = createStyles((t) => ({
  suggestions: {
    flexShrink: 1,
    backgroundColor: t.colors.background,
    borderWidth: 1,
    borderColor: t.colors.border,
    borderRadius: t.radius.md,
    paddingVertical: t.spacing.xs,
    overflow: 'hidden',
  },
  suggestionActive: { backgroundColor: t.colors.hover },
}));
