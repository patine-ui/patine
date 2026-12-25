import { StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  // No wider than what it sits in, so the stars know the room they have.
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH_TARGET, maxWidth: '100%', flexShrink: 1 },
  pointer: { cursor: 'pointer' },
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0, overflow: 'hidden' },
  glyph: { textAlign: 'center', includeFontPadding: false },
});

/** Round corners for the focus ring around the row. */
export const themed = createStyles((t) => ({ row: { borderRadius: t.radius.md } }));
