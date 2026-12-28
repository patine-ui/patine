import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  centerOverlay: { ...StyleSheet.absoluteFill, justifyContent: 'center' },
  row: { justifyContent: 'center' },
  /** Its label is measured without the row's height: Android fits text to both, and one a little too tall shrinks to a dot */
  fitted: { overflow: 'scroll' },
  /** Rows of wheels that share a narrow phone */
  tight: { paddingHorizontal: 4 },
  /** Two digits and their padding, however many wheels there are */
  digits: { minWidth: 32 },
  /** Beside the band, under a mouse */
  up: { transform: [{ scale: 1.1 }] },
  bandRing: { borderWidth: 2 },
  hiddenInput: { position: 'absolute', width: 1, height: 1 },
  columns: { flexDirection: 'row', flex: 1 },
  separator: { justifyContent: 'center', paddingHorizontal: 2 },
});

/** The selection band, rows, labels and the ring around the chosen row in the theme's colors. */
export const themed = createStyles((t) => ({
  indicator: { borderRadius: t.radius.md, backgroundColor: t.colors.indicator, marginHorizontal: t.spacing.xs },
  row: { paddingHorizontal: t.spacing.sm },
  // A unit after the last wheel stays clear of the band's end.
  lastUnit: { paddingEnd: t.spacing.md },
  label: { color: t.colors.textSecondary },
  labelOn: { color: t.colors.text },
  labelOff: { color: t.colors.textDisabled },
  bandRing: { borderRadius: t.radius.md, borderColor: t.colors.primary, marginHorizontal: t.spacing.xs },
}));
