import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { EMPTY_LOOK } from './empty.constants';

export const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center' },
  icon: { width: EMPTY_LOOK.icon, height: EMPTY_LOOK.icon, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 28 },
  text: { alignItems: 'center', maxWidth: EMPTY_LOOK.maxWidth },
  center: { textAlign: 'center' },
  // On the web a heading is an <h3>, which a page's stylesheet may give margins.
  heading: { margin: 0 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});

export const themed = createStyles((t) => ({
  root: { padding: t.spacing.xl, gap: t.spacing.md },
  icon: { backgroundColor: t.colors[EMPTY_LOOK.iconFill], borderRadius: t.radius.full },
  text: { gap: t.spacing.xs },
  actions: { gap: t.spacing.sm, marginTop: t.spacing.xs },
}));
