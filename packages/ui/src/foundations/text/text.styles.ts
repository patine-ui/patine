import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  /** The copy that only gives its height, over the one that shows, at the same width. */
  measured: { position: 'absolute', top: 0, start: 0, end: 0, opacity: 0 },
  // Here the label is as wide as its words, so the chevron follows them.
  label: { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' },
});

export const themed = createStyles((t) => ({
  // The hover and focus fill reaches past the words, which stay in line with the text over them.
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 44,
    gap: t.spacing.xs,
    paddingHorizontal: t.spacing.sm,
    marginHorizontal: -t.spacing.sm,
    borderRadius: t.radius.sm,
  },
}));
