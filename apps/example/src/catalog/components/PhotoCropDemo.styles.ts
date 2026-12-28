import { StyleSheet } from 'react-native';

export const demoStyles = StyleSheet.create({
  piece: { overflow: 'hidden' },
  point: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 },
  laid: { position: 'absolute' },
  words: { flex: 1 },
  places: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  header: { width: 300, overflow: 'hidden' },
  logo: { position: 'absolute', start: 12, bottom: 12, borderWidth: 3, borderRadius: 30 },
  under: { marginStart: 76, marginVertical: 8 },
  page: { alignSelf: 'stretch', maxWidth: 960, width: '100%', borderWidth: 1, overflow: 'hidden' },
  homeWide: { flexDirection: 'row', alignItems: 'center', gap: 20, padding: 24, paddingTop: 0 },
  homeNarrow: { alignItems: 'flex-start', gap: 12, padding: 20, paddingTop: 0 },
  bigLogo: { borderWidth: 5, borderRadius: 72, marginTop: -40, alignSelf: 'flex-start' },
});
