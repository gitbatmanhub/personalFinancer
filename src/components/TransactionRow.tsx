import { StyleSheet, Text, View } from 'react-native';

import { FinanceCard, Transaction } from '../types/finance';
import { formatCurrency, formatShortDate } from '../utils/format';
import { usePalette } from './usePalette';

interface TransactionRowProps {
  transaction: Transaction;
  card?: FinanceCard;
  companionName?: string;
}

export function TransactionRow({ transaction, card, companionName }: TransactionRowProps) {
  const colors = usePalette();
  const positive = transaction.type === 'income' || transaction.type === 'debtPayment';

  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.marker, { backgroundColor: positive ? colors.available : colors.debt }]} />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {transaction.description}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: colors.muted }]}>
          {transaction.category} · {card?.name ?? 'Tarjeta eliminada'}
          {companionName ? ` · ${companionName}` : ''}
        </Text>
      </View>
      <View style={styles.amountWrap}>
        <Text style={[styles.amount, { color: positive ? colors.available : colors.debt }]}>
          {positive ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </Text>
        <Text style={[styles.date, { color: colors.muted }]}>{formatShortDate(transaction.date)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 72,
    padding: 12,
  },
  marker: { borderRadius: 8, height: 42, width: 5 },
  copy: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 12, fontWeight: '600' },
  amountWrap: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 14, fontWeight: '900' },
  date: { fontSize: 12, fontWeight: '600' },
});
