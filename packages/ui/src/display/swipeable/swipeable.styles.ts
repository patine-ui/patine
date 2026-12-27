import { StyleSheet, type ViewStyle } from 'react-native';

import { ROW_BAR } from '@/core/components/softRow.constants';
import { IS_WEB } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { SWIPE_LOOK } from './swipeable.constants';

const { chip, tab, bar, labelWidth } = SWIPE_LOOK;

export const styles = StyleSheet.create({
  // `clip`, where a browser has it: focusing an action would scroll what is only hidden.
  clip: { overflow: IS_WEB ? ('clip' as ViewStyle['overflow']) : 'hidden' },
  front: { zIndex: 5 },
  bar: { position: 'absolute', top: '50%', marginTop: -ROW_BAR.height / 2 },
  barStart: { start: bar },
  barEnd: { end: bar },
  chips: { position: 'absolute', top: 0, bottom: 0, width: chip.width, justifyContent: 'center', gap: chip.gap },
  chipsStart: { start: chip.inset },
  chipsEnd: { end: chip.inset },
  /** With reduce motion the row doesn't draw back from them */
  chipsAbove: { zIndex: 6 },
  chip: { width: chip.width, borderRadius: chip.width / 2 },
  tab: { position: 'absolute', top: 0, bottom: 0, width: tab, zIndex: 6 },
  tabStart: { start: 0 },
  tabEnd: { end: 0 },
  sheets: { zIndex: 1 },
  label: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: labelWidth,
    marginLeft: -labelWidth / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  labelRing: { position: 'absolute', top: 3, bottom: 3, start: 3, end: 3, borderWidth: 2 },
  /** Under the row, for a phone's screen reader to find: invisible, but not so much that it's skipped */
  spoken: { flexDirection: 'row', opacity: 0.02, zIndex: 0 },
  spokenAction: { flex: 1 },
});

export const themed = createStyles((t) => ({
  // In a List the rows stand in its frame, concentric with it.
  inList: { marginHorizontal: t.spacing.xs },
  first: { marginTop: t.spacing.xs },
  last: { marginBottom: t.spacing.xs },
  line: { bottom: undefined, top: 0 },
  edge: { backgroundColor: 'transparent' },
}));
