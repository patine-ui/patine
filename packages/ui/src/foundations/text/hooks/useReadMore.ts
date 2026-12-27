import { useId } from 'react';

import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useShownLines } from '@/core/animation/hooks/useShownLines';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import type { ReadMoreProps } from '@/foundations/text/text.types';

/** Open or shut (controlled or its own), the motion between, and what its button says. */
export const useReadMore = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  moreLabel,
  lessLabel,
  theme: themeProp,
}: Pick<ReadMoreProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'moreLabel' | 'lessLabel' | 'theme'>) => {
  const { giveFeedback } = useFeedback();
  const theme = useTheme(themeProp);
  const labels = useLabels();
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  return {
    theme,
    open,
    toggle: () => {
      giveFeedback(open ? 'drop' : 'lift');
      setOpen(!open);
    },
    label: open ? (lessLabel ?? labels.showLess) : (moreLabel ?? labels.showMore),
    textId: useId(),
    feel: usePressFeel(theme),
    shown: useShownLines(open, theme.motion.springs.heavy),
  };
};
