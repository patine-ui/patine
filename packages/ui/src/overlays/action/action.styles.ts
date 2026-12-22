import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { DROPDOWN_PADDING } from '@/overlays/sheet/sheet.constants';

export const styles = StyleSheet.create({
  sheet: { flexShrink: 1, overflow: 'hidden' },
  list: { flexGrow: 0, flexShrink: 1 },
  header: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  separator: { height: StyleSheet.hairlineWidth },
  text: { flex: 1 },
});

export const themed = createStyles((t) => ({
  header: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm },
  /** Inset blocks with corners of their own, whose text still lines up with the header's. */
  row: {
    marginHorizontal: DROPDOWN_PADDING,
    paddingHorizontal: t.spacing.lg - DROPDOWN_PADDING,
    paddingVertical: t.spacing.sm,
    gap: t.spacing.md,
    borderRadius: t.radius.sm,
  },
  compactRow: { paddingHorizontal: t.spacing.md - DROPDOWN_PADDING, paddingVertical: t.spacing.xs, gap: t.spacing.sm },
  groupHeading: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md, paddingBottom: t.spacing.xs },
  compactHeader: { paddingHorizontal: t.spacing.md, paddingTop: t.spacing.sm, paddingBottom: t.spacing.xs },
  separator: { marginVertical: t.spacing.xs, backgroundColor: t.colors.border },
  label: { color: t.colors.text },
  destructive: { color: t.colors.danger },
}));
