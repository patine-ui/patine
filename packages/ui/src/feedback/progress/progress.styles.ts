import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { COMPLETION_SIZE } from '@/feedback/completion/completion.constants';
import { PROGRESS_LOOK } from './progress.constants';

/** The label's line, in points. */
const LABEL_LINE = 16;

export const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  part: { position: 'absolute', top: 0, start: 0, width: '100%', overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { flexShrink: 1 },
  /** The amount, and in its place at the end, the mark. */
  end: { minHeight: LABEL_LINE, alignItems: 'flex-end', justifyContent: 'center' },
  marked: { minWidth: COMPLETION_SIZE.sm },
  /** Taller than the line, over it: a bar doesn't move down as its mark comes. */
  mark: { position: 'absolute', top: (LABEL_LINE - COMPLETION_SIZE.sm) / 2, end: 0 },
  circle: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', top: 0, left: 0 },
});

export const themed = createStyles((t) => ({
  track: { backgroundColor: t.colors[PROGRESS_LOOK.track] },
  labelled: { gap: t.spacing.sm },
  header: { gap: t.spacing.md },
  indicator: { backgroundColor: t.colors[PROGRESS_LOOK.fill] },
  danger: { backgroundColor: t.colors[PROGRESS_LOOK.danger] },
}));
