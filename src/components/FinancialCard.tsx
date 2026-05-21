import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FinanceCard } from '../types/finance';
import { formatCurrency } from '../utils/format';
import { getAvailableCredit } from '../utils/finance';
import { usePalette } from './usePalette';

interface FinancialCardProps {
  card: FinanceCard;
  onPress?: () => void;
}

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  card: 'card-outline',
  wallet: 'wallet-outline',
  cash: 'cash-outline',
  sparkles: 'sparkles-outline',
};

export function FinancialCard({ card, onPress }: FinancialCardProps) {
  const colors = usePalette();
  const balance =
    card.type === 'credit'
      ? `${formatCurrency(getAvailableCredit(card))} disponible`
      : `${formatCurrency(card.availableBalance)} saldo`;

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: card.color, opacity: pressed ? 0.88 : 1 },
      ]}
    >
      <View style={styles.top}>
        <Ionicons name={iconMap[card.icon] ?? 'card-outline'} color="#ffffff" size={24} />
        <Text style={styles.type}>{card.type === 'credit' ? 'Credito' : 'Debito'}</Text>
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>
          {card.name}
        </Text>
        <Text numberOfLines={1} style={styles.bank}>
          {card.institution}
        </Text>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.balance}>{balance}</Text>
        <Text style={[styles.debt, { color: card.currentDebt ? '#fff2f4' : colors.background }]}>
          {card.type === 'credit' ? `${formatCurrency(card.currentDebt)} usada` : 'Cuenta activa'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 8, gap: 18, minHeight: 168, padding: 18 },
  top: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  type: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 8,
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  copy: { gap: 3 },
  name: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  bank: { color: 'rgba(255,255,255,0.82)', fontSize: 14, fontWeight: '600' },
  bottom: { gap: 5 },
  balance: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  debt: { fontSize: 12, fontWeight: '700' },
});
