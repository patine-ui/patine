import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { ACCORDION_LOOK } from './accordion.constants';

export const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center' },
  shut: { display: 'none' },
});

export const themed = createStyles((t) => ({
  trigger: {
    minHeight: ACCORDION_LOOK.minHeight,
    gap: t.spacing.sm,
    paddingVertical: t.spacing.sm,
    // The hover and focus fill reaches past the label, which stays in line with the content under it.
    paddingHorizontal: t.spacing.sm,
    marginHorizontal: -t.spacing.sm,
    borderRadius: t.radius.sm,
  },
  content: { paddingBottom: t.spacing.lg },
  line: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.colors.border },
}));
