import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { FinancialCard } from '../components/FinancialCard';
import { MetricTile } from '../components/MetricTile';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { usePalette } from '../components/usePalette';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { formatCurrency } from '../utils/format';
import { getAvailableCredit } from '../utils/finance';

type Props = NativeStackScreenProps<RootStackParamList, 'CardDetail'>;

export function CardDetailScreen({ navigation, route }: Props) {
  const colors = usePalette();
  const cards = useFinanceStore((state) => state.cards);
  const transactions = useFinanceStore((state) => state.transactions);
  const companions = useFinanceStore((state) => state.companions);
  const deleteCard = useFinanceStore((state) => state.deleteCard);
  const card = cards.find((candidate) => candidate.id === route.params.cardId);
  const cardTransactions = transactions.filter((transaction) => transaction.cardId === card?.id);

  if (!card) {
    return (
      <ScreenLayout>
        <EmptyState title="Tarjeta no encontrada" body="Puede haber sido eliminada." />
      </ScreenLayout>
    );
  }

  const confirmDelete = () =>
    Alert.alert('Eliminar tarjeta', 'Tambien se quitaran sus transacciones locales.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          deleteCard(card.id);
          navigation.goBack();
        },
      },
    ]);

  return (
    <ScreenLayout>
      <FinancialCard card={card} />
      <View style={styles.metrics}>
        <MetricTile
          compact
          label={card.type === 'credit' ? 'Limite' : 'Saldo'}
          value={formatCurrency(card.type === 'credit' ? card.creditLimit ?? 0 : card.availableBalance)}
          accent={card.type === 'credit' ? colors.credit : colors.debit}
        />
        <MetricTile
          compact
          label={card.type === 'credit' ? 'Disponible' : 'Deuda debito'}
          value={formatCurrency(
            card.type === 'credit' ? getAvailableCredit(card) : Math.abs(Math.min(0, card.availableBalance)),
          )}
          accent={colors.available}
        />
        <MetricTile compact label="Deuda" value={formatCurrency(card.currentDebt)} accent={colors.debt} />
        {card.type === 'credit' ? (
          <MetricTile
            compact
            label="Deuda mensual base"
            value={formatCurrency(card.monthlyDebtBase ?? 0)}
            accent={colors.warning}
          />
        ) : null}
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Editar" icon="create-outline" onPress={() => navigation.navigate('CardForm', { cardId: card.id })} />
        <PrimaryButton label="Eliminar" icon="trash-outline" tone="danger" onPress={confirmDelete} />
      </View>
      <Text style={[styles.meta, { color: colors.muted }]}>
        Corte: {card.statementDate || 'No aplica'} · Pago: {card.paymentDueDate || 'No aplica'}
      </Text>
      <SectionHeader title="Historial de tarjeta" />
      <View style={styles.list}>
        {cardTransactions.length ? (
          cardTransactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              card={card}
              companionName={companions.find((companion) => companion.id === transaction.companionId)?.name}
            />
          ))
        ) : (
          <EmptyState title="Sin transacciones" body="Los movimientos de esta tarjeta apareceran aqui." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actions: { gap: 10 },
  meta: { fontSize: 13, fontWeight: '700' },
  list: { gap: 10 },
});
