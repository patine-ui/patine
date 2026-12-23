import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  sheetActions: { padding: 16, gap: 12 },
  menuTrigger: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  pill: { borderRadius: 999 },
  sortRow: { flexDirection: 'row', alignItems: 'center', paddingStart: 16, minHeight: 52 },
  grow: { flex: 1 },
  shell: { height: 560, width: '100%' },
  shellView: { padding: 24 },
});
