import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { TONE_COLOR } from './stat.utils';

export const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
});

export const themed = createStyles((t) => ({
  root: { gap: t.spacing.xs },
  header: { gap: t.spacing.sm },
  footer: { gap: t.spacing.xs },
  good: { color: t.colors[TONE_COLOR.good] },
  bad: { color: t.colors[TONE_COLOR.bad] },
  neutral: { color: t.colors[TONE_COLOR.neutral] },
}));
