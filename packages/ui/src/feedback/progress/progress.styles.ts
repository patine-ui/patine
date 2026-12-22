import { StyleSheet } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { PROGRESS_DESIGN } from './progress.constants';

// Clockwise from the top in every language, so left and right mustn't swap inside the ring.
const leftToRight = IS_WEB ? {} : ({ direction: 'ltr' } as const);

export const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden', flexDirection: 'row' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { flexShrink: 1 },
  circle: { alignItems: 'center', justifyContent: 'center', ...leftToRight },
  ring: { position: 'absolute', top: 0, left: 0 },
  half: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  /** A ring with two sides colored is a half circle, a quarter turn askew; the hook's rotation puts it right. */
  arc: { position: 'absolute', top: 0, borderLeftColor: 'transparent', borderBottomColor: 'transparent' },
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0 },
});

export const themed = createStyles((t) => ({
  track: { backgroundColor: t.colors[PROGRESS_DESIGN[t.design].track] },
  labelled: { gap: t.spacing.sm },
  header: { gap: t.spacing.md },
  ring: { borderColor: t.colors[PROGRESS_DESIGN[t.design].track] },
  indicator: { backgroundColor: t.colors.primary },
}));
