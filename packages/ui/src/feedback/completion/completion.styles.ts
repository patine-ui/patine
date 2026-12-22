import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { COMPLETION_SIZE, markScaleOf } from './completion.constants';

const { sm, md, lg } = COMPLETION_SIZE;

const boxOf = (side: number) => ({
  width: side,
  height: side,
  borderRadius: side / 2,
});
const scaled = (side: number) => ({ transform: [{ scale: markScaleOf(side) }] });

export const styles = StyleSheet.create({
  box_sm: boxOf(sm),
  box_md: boxOf(md),
  box_lg: boxOf(lg),
  mark_sm: scaled(sm),
  mark_md: scaled(md),
  mark_lg: scaled(lg),
});

export const themed = createStyles((t) => ({
  success: { backgroundColor: t.colors.primary },
  error: { backgroundColor: t.colors.danger },
}));
