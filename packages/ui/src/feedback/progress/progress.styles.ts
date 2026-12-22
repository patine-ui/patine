import { StyleSheet } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { COMPLETION_SIZE } from '@/feedback/completion/completion.constants';
import { PROGRESS_LOOK } from './progress.constants';

// Clockwise from the top in every language, so left and right mustn't swap inside the ring.
const leftToRight = IS_WEB ? {} : ({ direction: 'ltr' } as const);

/** The label's line, in points. */
const LABEL_LINE = 16;

export const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden', flexDirection: 'row' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { flexShrink: 1 },
  end: { flexDirection: 'row', alignItems: 'center' },
  /** A line of text's own height, so a bar doesn't move down as its check comes. */
  mark: { marginVertical: (LABEL_LINE - COMPLETION_SIZE.sm) / 2 },
  circle: { alignItems: 'center', justifyContent: 'center', ...leftToRight },
  ring: { position: 'absolute', top: 0, left: 0 },
  half: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  /** A ring with two sides colored is a half circle, a quarter turn askew; the hook's rotation puts it right. */
  arc: { position: 'absolute', top: 0, borderLeftColor: 'transparent', borderBottomColor: 'transparent' },
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0 },
});

export const themed = createStyles((t) => ({
  track: { backgroundColor: t.colors[PROGRESS_LOOK.track] },
  labelled: { gap: t.spacing.sm },
  header: { gap: t.spacing.md },
  end: { gap: t.spacing.xs },
  ring: { borderColor: t.colors[PROGRESS_LOOK.track] },
  indicator: { backgroundColor: t.colors[PROGRESS_LOOK.fill] },
}));
