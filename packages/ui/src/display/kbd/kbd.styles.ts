import { Platform, StyleSheet, type TextStyle } from 'react-native';

import type { Theme } from '@/core/theme/theme.types';
import { createStyles, fontFace } from '@/core/theme/theme.utils';
import { KBD_LOOK, KBD_SIZE, MONO_FONT } from './kbd.constants';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 2 },
  key: { alignItems: 'center', justifyContent: 'center' },
  sm: { height: KBD_SIZE.sm.height, minWidth: KBD_SIZE.sm.minWidth, paddingHorizontal: KBD_SIZE.sm.paddingX },
  md: { height: KBD_SIZE.md.height, minWidth: KBD_SIZE.md.minWidth, paddingHorizontal: KBD_SIZE.md.paddingX },
});

/** The theme's own mono face, or the system's. */
const monoFace = (t: Theme): TextStyle =>
  t.typography.fonts?.mono
    ? fontFace(t, 'medium', 'mono')
    : { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: MONO_FONT }) };

export const themed = createStyles((t) => {
  const look = KBD_LOOK;
  const text: TextStyle = { ...monoFace(t), lineHeight: undefined };
  return {
    key: {
      borderRadius: look.radius,
      backgroundColor: t.colors[look.fill],
      borderWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: 2,
      borderColor: t.colors.border,
    },
    text,
  };
});
