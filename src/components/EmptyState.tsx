import { StyleSheet, Text, View } from 'react-native';

import { usePalette } from './usePalette';

export function EmptyState({ title, body }: { title: string; body: string }) {
  const colors = usePalette();

  return (
    <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { borderRadius: 8, borderWidth: 1, gap: 6, padding: 16 },
  title: { fontSize: 15, fontWeight: '900' },
  body: { fontSize: 13, lineHeight: 19 },
});
