import { StyleSheet, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { COMPLETION_LOOK } from './completion.constants';
import { getMarkScale } from './completion.utils';

export const styles = StyleSheet.create({
  part: { position: 'absolute' },
});

export const discOf = (side: number): ViewStyle => ({
  width: side,
  height: side,
  borderRadius: side / 2,
});

export const markOf = (core: number): ViewStyle => ({ transform: [{ scale: getMarkScale(core) }] });

export const themed = createStyles((t) => ({
  success: { backgroundColor: t.colors[COMPLETION_LOOK.core.success] },
  error: { backgroundColor: t.colors[COMPLETION_LOOK.core.error] },
}));
