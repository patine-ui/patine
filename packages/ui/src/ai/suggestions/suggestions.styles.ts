import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';

export const chipStyles = createStyles((t) => ({
  chip: { borderRadius: t.radius.full },
}));

/** Only as tall as its chips: a scroll view would otherwise fill the column it's in. */
export const styles = StyleSheet.create({ row: { flexGrow: 0 } });
