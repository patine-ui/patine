import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { STEP_SIZE, STEPPER_LOOK } from './field.constants';

export const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  stepButton: { alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  glyph: { textAlign: 'center', lineHeight: undefined },
  value: { alignItems: 'center' },
  number: { alignSelf: 'center' },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'center' },
  clip: { overflow: 'hidden' },
  splitButton: { width: STEP_SIZE, height: STEP_SIZE },
});

/** The stepper's outlined pill and NumberField's buttons. */
export const themed = createStyles((t) => {
  const look = STEPPER_LOOK;
  const radius = t.radius[look.radius];
  return {
    stepper: { height: look.height, borderRadius: radius },
    outlined: { borderWidth: 1, borderColor: t.colors.border },
    /** Round, so its tint stays clear of the pill's edge as it gives. */
    button: { width: look.buttonWidth, borderRadius: radius },
    value: { minWidth: look.buttonWidth, paddingHorizontal: t.spacing.xs },
    divider: { height: look.height / 2, backgroundColor: t.colors.textSecondary },
    numberButton: { borderRadius: t.radius.sm },
  };
});
