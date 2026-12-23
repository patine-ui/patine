import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';
import {
  MARK_LABEL_BOX_WIDTH,
  MARK_LABEL_OFFSET,
  SLIDER_DISABLED_OPACITY,
  SLIDER_LOOK,
  VALUE_LABEL_BOX_WIDTH,
  VALUE_LABEL_SPACE,
} from './slider.constants';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  disabled: { opacity: SLIDER_DISABLED_OPACITY },
  noCursor: { cursor: 'auto' },
  column: { flex: 1 },
  reserveValueLabel: { paddingTop: VALUE_LABEL_SPACE },
  track: { height: MIN_TOUCH_TARGET, ...Platform.select({ web: { cursor: 'grab' } as object, default: {} }) },
  markLabels: { marginTop: MARK_LABEL_OFFSET, minHeight: 20 },
  markLabelBox: { position: 'absolute', width: MARK_LABEL_BOX_WIDTH, alignItems: 'center' },
  rail: { position: 'absolute', start: 0, end: 0 },
  /** Both parts of the track, the filled one over the rest. */
  segment: { position: 'absolute', start: 0, top: 0, bottom: 0 },
  whole: { end: 0 },
  mark: { position: 'absolute' },
  thumb: { position: 'absolute' },
  valueLabelBox: { position: 'absolute', width: VALUE_LABEL_BOX_WIDTH, alignItems: 'center' },
  valueLabel: { paddingHorizontal: 12, paddingVertical: 6 },
});

export const themed = createStyles((t) => ({
  fill: { backgroundColor: t.colors.primary },
  inactive: { backgroundColor: t.colors[SLIDER_LOOK.inactiveTrack] },
  markOn: { backgroundColor: t.colors.onPrimary },
  row: { gap: t.spacing.md },
  valueLabel: { backgroundColor: t.colors.text, borderRadius: t.radius.full },
}));
