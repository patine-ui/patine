import { Platform, StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { TOAST_ICON_SIZE, TOAST_LOOK, TOAST_MIN_HEIGHT, TOAST_TYPE } from './toast.constants';
import { getToastAccent } from './toast.utils';

export const styles = StyleSheet.create({
  toaster: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  fromTop: { flexDirection: 'column' },
  fromBottom: { flexDirection: 'column-reverse' },
  item: { width: '100%' },
  /** A mouse that drags it off would select its words, and the browser would then take the drag away. */
  drag: Platform.select({ web: { cursor: 'grab', userSelect: 'none' } as object, default: {} }),
  card: { flexDirection: 'row', alignItems: 'center', minHeight: TOAST_MIN_HEIGHT },
  body: { flex: 1, gap: 2 },
  iconBox: { width: TOAST_ICON_SIZE, height: TOAST_ICON_SIZE },
  icon: {
    width: TOAST_ICON_SIZE,
    height: TOAST_ICON_SIZE,
    borderRadius: TOAST_ICON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** The library's check at the size of the disc. */
  check: { transform: [{ scale: 0.68 }] },
  glyph: { fontSize: 12, lineHeight: 14, fontWeight: '700' },
});

/** The toaster and its toasts; the type only changes the icon's color. */
export const themed = createStyles((t) => {
  const look = TOAST_LOOK;
  return {
    toaster: { alignItems: look.align, gap: t.spacing.sm },
    item: { maxWidth: look.maxWidth },
    card: {
      gap: t.spacing.md,
      paddingVertical: t.spacing.sm,
      paddingStart: t.spacing.lg,
      paddingEnd: t.spacing.md,
      borderRadius: t.radius[look.radius],
      backgroundColor: t.colors.sheet,
      borderWidth: 1,
      borderColor: t.colors.border,
      boxShadow: t.shadows[look.shadow],
    },
    text: { color: t.colors.text },
    secondary: { color: t.colors.textSecondary },
    glyph: { color: t.colors.background },
  };
});

/** Each toast type's icon fill. */
export const accentStyles = createStyles((t) =>
  Object.fromEntries(Object.values(TOAST_TYPE).map((type) => [type, { backgroundColor: getToastAccent(t.colors, type) }]))
);
