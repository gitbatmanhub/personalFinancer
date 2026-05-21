import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { usePalette } from './usePalette';

interface ChartSectionProps extends PropsWithChildren {
  title: string;
}

export function ChartSection({ title, children }: ChartSectionProps) {
  const colors = usePalette();

  return (
    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderRadius: 8, borderWidth: 1, gap: 12, overflow: 'hidden', padding: 14 },
  title: { fontSize: 16, fontWeight: '900' },
});
