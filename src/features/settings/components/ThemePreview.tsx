import { StyleSheet, View } from 'react-native';

import { palettes, useTheme, type ThemePreference } from '@/theme';

/** Muted line colour per scheme for the mock subtitle. */
const SOFT = { light: '#C9C9CF', dark: '#3A3A42', amoled: '#2A2A30' } as const;

/** Mini screen preview drawn in the target theme's own colours; "system" shows light | dark. */
export function ThemePreview({ value }: { value: ThemePreference }) {
  const theme = useTheme();
  if (value === 'system') {
    return (
      <View style={[styles.split, { borderColor: theme.colors.border }]}>
        <View style={[styles.half, { backgroundColor: palettes.light.ground }]} />
        <View style={[styles.half, { backgroundColor: palettes.dark.ground }]} />
      </View>
    );
  }
  const p = palettes[value];
  const card = value === 'dark' ? '#17171B' : p.surface;
  return (
    <View style={[styles.screen, { backgroundColor: p.ground, borderColor: p.border }]}>
      <View style={[styles.title, { backgroundColor: p.text }]} />
      <View style={[styles.subtitle, { backgroundColor: SOFT[value] }]} />
      <View style={[styles.card, styles.firstCard, { backgroundColor: card }]} />
      <View style={[styles.card, { backgroundColor: card }]} />
      <View style={[styles.fab, { backgroundColor: theme.colors.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  split: { flex: 1, borderRadius: 11, overflow: 'hidden', flexDirection: 'row', borderWidth: 1 },
  half: { flex: 1 },
  screen: { flex: 1, borderRadius: 11, paddingVertical: 10, paddingHorizontal: 8, gap: 5, borderWidth: 1 },
  title: { width: '60%', height: 7, borderRadius: 4 },
  subtitle: { width: '36%', height: 4, borderRadius: 2 },
  card: { height: 18, borderRadius: 6 },
  firstCard: { marginTop: 4 },
  fab: { alignSelf: 'flex-end', marginTop: 'auto', width: 16, height: 16, borderRadius: 8 },
});
