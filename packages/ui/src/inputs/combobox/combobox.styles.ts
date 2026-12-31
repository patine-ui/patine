import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { DROPDOWN_MAX_HEIGHT } from '@/overlays/sheet/sheet.constants';

export const styles = StyleSheet.create({
  scroll: { maxHeight: DROPDOWN_MAX_HEIGHT },
  panel: { flexShrink: 1, overflow: 'hidden', borderWidth: 1 },
  empty: { textAlign: 'center' },
});

export const themed = createStyles((t) => ({
  panel: { backgroundColor: t.colors.background, borderColor: t.colors.border, borderRadius: t.radius.md },
  rows: { paddingVertical: t.spacing.xs },
  empty: { padding: t.spacing.lg },
}));
