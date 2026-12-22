import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { GROUP_RING, STATUS_DOT } from './avatar.constants';

export const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  frame: { alignSelf: 'flex-start' },
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 },
  status: { position: 'absolute', bottom: -STATUS_DOT.ring, end: -STATUS_DOT.ring, padding: STATUS_DOT.ring },
  dot: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  group: { flexDirection: 'row', alignItems: 'center' },
  more: { alignItems: 'center', justifyContent: 'center' },
});

export const themed = createStyles((t) => ({
  fill: { backgroundColor: t.colors.primaryMuted },
  dot: { borderRadius: t.radius.full },
  online: { backgroundColor: t.colors.success },
  away: { backgroundColor: t.colors.warning },
  busy: { backgroundColor: t.colors.danger },
  offline: { backgroundColor: t.colors.textSecondary },
  cutout: { backgroundColor: t.colors.background },
  crescent: { position: 'absolute', top: '-10%', start: '-10%', width: '70%', height: '70%', borderRadius: t.radius.full },
  bar: { width: '56%', height: 2, borderRadius: 1 },
  hollow: { position: 'absolute', top: 2, bottom: 2, start: 2, end: 2, borderRadius: t.radius.full },
  ring: { borderWidth: GROUP_RING, borderColor: t.colors.background },
  // The tint under initials is see-through, and the avatar before would show in it.
  backing: { backgroundColor: t.colors.background },
  moreFill: { backgroundColor: t.colors.surface },
}));
