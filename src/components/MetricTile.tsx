import { StyleSheet, Text, View } from 'react-native';

import { usePalette } from './usePalette';

interface MetricTileProps {
  label: string;
  value: string;
  accent?: string;
  compact?: boolean;
}

export function MetricTile({ label, value, accent, compact }: MetricTileProps) {
  const colors = usePalette();

  return (
    <View
      style={[
        styles.tile,
        compact && styles.compact,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: accent ?? colors.credit }]} />
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <Text numberOfLines={2} adjustsFontSizeToFit style={[styles.value, { color: colors.text }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: 6,
    minHeight: 110,
    minWidth: 146,
    overflow: 'hidden',
    padding: 14,
  },
  compact: { minHeight: 92 },
  accent: { height: 4, left: 0, position: 'absolute', right: 0, top: 0 },
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  value: { fontSize: 23, fontWeight: '900' },
});
