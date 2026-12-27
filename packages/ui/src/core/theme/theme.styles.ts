import { StyleSheet } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** React Native Web spells CSS `direction` as `writingDirection`, and logs an error for the other. */
const direction = (dir: 'ltr' | 'rtl') => (IS_WEB ? { writingDirection: dir } : { direction: dir }) as { direction: typeof dir };

export const styles = StyleSheet.create({
  /** A wrapper that adds no box, so the app lays out as if it weren't there. */
  contents: { display: 'contents' },
  // Lay out what's inside in one direction. Yoga doesn't hand a direction down through `display: 'contents'`, so these are
  // boxes: they fill a parent with room, and keep their content's size in one without.
  ltr: { flexGrow: 1, flexShrink: 1, ...direction('ltr') },
  rtl: { flexGrow: 1, flexShrink: 1, ...direction('rtl') },
});
