import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { PAGINATION_LOOK } from './pagination.constants';

export const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  pages: { flexDirection: 'row', flexWrap: 'wrap', flexShrink: 1 },
  marker: { position: 'absolute' },
  ellipsis: { alignItems: 'center', justifyContent: 'center' },
});

/** Page numbers at least a button's height square. */
export const themed = createStyles((t) => {
  const look = PAGINATION_LOOK;
  return {
    root: { gap: t.spacing.xs },
    status: { paddingHorizontal: t.spacing.sm },
    page: { borderRadius: t.radius[look.radius] },
    current: { color: t.colors[look.current] },
    marker: { height: look.side, borderRadius: t.radius[look.radius], backgroundColor: t.colors[look.marker] },
    ellipsis: { height: look.side },
  };
});
