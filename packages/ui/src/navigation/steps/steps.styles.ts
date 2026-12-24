import { StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { STEP_STATUS, STEPS_LOOK } from './steps.constants';
import { getStepColors } from './steps.utils';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  column: { flexDirection: 'column' },
  item: { flex: 1, alignItems: 'center', minHeight: MIN_TOUCH_TARGET },
  itemSlot: { flex: 1 },
  itemVertical: { flexDirection: 'row', minHeight: MIN_TOUCH_TARGET },
  rail: { alignItems: 'center' },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  line: { flex: 1, overflow: 'hidden' },
  lineVertical: { flex: 1, minHeight: 16, overflow: 'hidden' },
  /** A ring, the number in it, and over both the fill a done or failed step springs in. */
  circle: { alignItems: 'center', justifyContent: 'center' },
  layer: { alignItems: 'center', justifyContent: 'center' },
  text: { alignItems: 'center' },
  textVertical: { flex: 1, paddingBottom: 16 },
  textOver: { minHeight: STEPS_LOOK.size, justifyContent: 'center' },
  holder: { flex: 1 },
  content: { paddingTop: 8, paddingBottom: 24 },
  center: { textAlign: 'center' },
  hidden: { opacity: 0 },
});

/** The circles per status (`complete`, `current`…, and their marks `completeMark`…). */
export const themed = createStyles((t) => {
  const look = STEPS_LOOK;
  return {
    circle: { width: look.size, height: look.size, borderRadius: look.size / 2 },
    ...Object.fromEntries(
      Object.values(STEP_STATUS).flatMap((status) => {
        const colors = getStepColors(t.colors, look, status);
        return [
          [
            status,
            {
              borderRadius: look.size / 2,
              backgroundColor: colors.fill,
              borderWidth: status === STEP_STATUS.current ? 2 : 1,
              borderColor: colors.border,
            },
          ],
          [`${status}Mark`, { color: colors.ink }],
        ];
      })
    ),
  };
});

export const lineStyles = createStyles((t) => {
  const look = STEPS_LOOK;
  return {
    across: { height: look.connector },
    down: { width: look.connector, marginVertical: t.spacing.xs, borderRadius: look.connector / 2 },
    onAcross: { height: '100%', backgroundColor: t.colors.primary },
    onDown: { width: '100%', backgroundColor: t.colors.primary },
    pressable: { borderRadius: t.radius.sm },
    off: { backgroundColor: t.colors.border },
    textAcross: { paddingHorizontal: t.spacing.xs, marginTop: t.spacing.xs },
    textDown: { paddingStart: t.spacing.md },
  };
});

export const layoutStyles = createStyles((t) => ({
  progress: { gap: t.spacing.sm },
}));
