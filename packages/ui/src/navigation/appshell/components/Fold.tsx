import type { ReactNode } from 'react';

import { FeelView, useUnfold } from '@/core/animation';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';

/** Rows that open and shut under their label, as a Collapsible does. */
export const Fold = ({ open, id, children }: { open: boolean; id: string; children: ReactNode }) => {
  const theme = useTheme();
  const fold = useUnfold(open, theme.motion.springs.heavy);
  return (
    <FeelView id={id} style={fold.style}>
      {fold.mounted ? <View onLayout={fold.onContentLayout}>{children}</View> : null}
    </FeelView>
  );
};
