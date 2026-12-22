import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /** A wrapper that adds no box, so the app lays out as if it weren't there. */
  contents: { display: 'contents' },
  // Lay out what's inside in one direction. Yoga doesn't hand a direction down through `display: 'contents'`, so these are
  // boxes: they fill a parent with room, and keep their content's size in one without.
  ltr: { flexGrow: 1, flexShrink: 1, direction: 'ltr' },
  rtl: { flexGrow: 1, flexShrink: 1, direction: 'rtl' },
});
