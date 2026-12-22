import { StyleSheet } from 'react-native';

import { BUTTON_LOOK } from '@/actions/button/button.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  ellipsis: { textAlign: 'center' },
});

/** Page buttons at least a button's height square. */
export const themed = createStyles((t) => {
  const side = BUTTON_LOOK.heights.default;
  return {
    root: { gap: t.spacing.xs },
    status: { paddingHorizontal: t.spacing.sm },
    page: {
      minWidth: side,
      width: undefined,
      paddingHorizontal: t.spacing.xs,
    },
    ellipsis: { width: side },
  };
});
