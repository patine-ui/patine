import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { useBlockPresence } from '@/core/animation/hooks/useBlockPresence';
import { useHydrated } from '@/core/hooks/useHydrated';
import { useTheme } from '@/core/theme/ThemeProvider';
import { getBottomMargin } from '@/feedback/alert/alert.utils';

/** An alert that comes and goes. One in the server's HTML is there from the first draw, so it's read before the page wakes up. */
export const useAlertPresence = (open: boolean, style: StyleProp<ViewStyle>) =>
  useBlockPresence({
    visible: open,
    appear: useHydrated(),
    spring: useTheme().motion.springs.heavy,
    margin: getBottomMargin(StyleSheet.flatten(style)),
  });
