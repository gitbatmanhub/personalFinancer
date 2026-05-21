import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Companion } from '../types/finance';
import { formatCurrency } from '../utils/format';
import { usePalette } from './usePalette';

interface CompanionDebtRowProps {
  companion: Companion;
  balance: number;
  onPress?: () => void;
}

export function CompanionDebtRow({ companion, balance, onPress }: CompanionDebtRowProps) {
  const colors = usePalette();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.86 : 1,
        },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: colors.elevated }]}>
        <Text style={[styles.initial, { color: colors.credit }]}>
          {companion.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.copy}>
        <Text style={[styles.name, { color: colors.text }]}>{companion.name}</Text>
        <Text style={[styles.meta, { color: colors.muted }]}>Pendiente por cobrar</Text>
      </View>
      <Text style={[styles.balance, { color: balance ? colors.warning : colors.available }]}>
        {formatCurrency(balance)}
      </Text>
      {onPress ? <Ionicons name="chevron-forward" size={16} color={colors.muted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 68,
    padding: 12,
  },
  avatar: {
    alignItems: 'center',
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  initial: { fontSize: 18, fontWeight: '900' },
  copy: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 12, fontWeight: '600' },
  balance: { fontSize: 15, fontWeight: '900' },
});
