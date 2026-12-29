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
  toastStage: { height: 280 },
  centered: { alignSelf: 'center' },
  atStart: { alignSelf: 'flex-start' },
  signInDemo: { width: '100%' },
  signIn: { flex: 0, height: 700, borderRadius: 24 },
  shell: { height: 560, width: '100%' },
  shellView: { padding: 24 },
});
