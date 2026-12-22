import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  sheet: { flexShrink: 1, overflow: 'hidden' },
  list: { flexGrow: 0, flexShrink: 1 },
  header: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  separator: { borderTopWidth: StyleSheet.hairlineWidth },
  text: { flex: 1 },
});

export const themed = createStyles((t) => ({
  header: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm },
  row: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm, gap: t.spacing.md },
  compactRow: { paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.xs, gap: t.spacing.sm },
  groupHeading: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md, paddingBottom: t.spacing.xs },
  compactHeader: { paddingHorizontal: t.spacing.md, paddingTop: t.spacing.sm, paddingBottom: t.spacing.xs },
  separator: { borderColor: t.colors.border },
  label: { color: t.colors.text },
  destructive: { color: t.colors.danger },
}));
