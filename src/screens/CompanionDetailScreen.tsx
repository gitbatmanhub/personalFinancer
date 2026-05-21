import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { ChoiceChips } from '../components/ChoiceChips';
import { ControlledField } from '../components/ControlledField';
import { EmptyState } from '../components/EmptyState';
import { MetricTile } from '../components/MetricTile';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { usePalette } from '../components/usePalette';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { formatCurrency, formatShortDate } from '../utils/format';
import { getCompanionBalances } from '../utils/finance';
import { PaymentFormValues, paymentSchema } from '../utils/forms';

type Props = NativeStackScreenProps<RootStackParamList, 'CompanionDetail'>;

export function CompanionDetailScreen({ navigation, route }: Props) {
  const colors = usePalette();
  const cards = useFinanceStore((state) => state.cards);
  const companion = useFinanceStore((state) =>
    state.companions.find((candidate) => candidate.id === route.params.companionId),
  );
  const sharedDebtEntries = useFinanceStore((state) => state.sharedDebtEntries);
  const allTransactions = useFinanceStore((state) => state.transactions);
  const deleteCompanion = useFinanceStore((state) => state.deleteCompanion);
  const recordCompanionPayment = useFinanceStore((state) => state.recordCompanionPayment);
  const entries = useMemo(
    () =>
      sharedDebtEntries.filter((entry) => entry.companionId === route.params.companionId),
    [route.params.companionId, sharedDebtEntries],
  );
  const transactions = useMemo(
    () =>
      allTransactions.filter(
        (transaction) => transaction.companionId === route.params.companionId,
      ),
    [allTransactions, route.params.companionId],
  );
  const { control, handleSubmit, reset } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: 0, cardId: cards[0]?.id ?? '', description: '' },
  });

  if (!companion) {
    return (
      <ScreenLayout>
        <EmptyState title="Companero no encontrado" body="Puede haber sido eliminado." />
      </ScreenLayout>
    );
  }

  const balance = getCompanionBalances(entries)[companion.id] ?? 0;
  const chargeTotal = entries
    .filter((entry) => entry.kind === 'charge')
    .reduce((total, entry) => total + entry.amount, 0);
  const paidTotal = entries
    .filter((entry) => entry.kind === 'payment')
    .reduce((total, entry) => total + entry.amount, 0);

  const onPayment = (values: PaymentFormValues) => {
    recordCompanionPayment({ ...values, companionId: companion.id });
    reset({ amount: 0, cardId: values.cardId, description: '' });
  };

  const confirmDelete = () =>
    Alert.alert('Eliminar companero', 'Se quitaran sus entradas de deuda compartida.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          deleteCompanion(companion.id);
          navigation.goBack();
        },
      },
    ]);

  return (
    <ScreenLayout>
      <Text style={[styles.name, { color: colors.text }]}>{companion.name}</Text>
      <View style={styles.metrics}>
        <MetricTile label="Pendiente" value={formatCurrency(balance)} accent={colors.warning} compact />
        <MetricTile label="Cargos" value={formatCurrency(chargeTotal)} accent={colors.debt} compact />
        <MetricTile label="Pagado" value={formatCurrency(paidTotal)} accent={colors.available} compact />
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Editar" icon="create-outline" onPress={() => navigation.navigate('CompanionForm', { companionId: companion.id })} />
        <PrimaryButton label="Eliminar" icon="trash-outline" tone="danger" onPress={confirmDelete} />
      </View>

      <SectionHeader title="Registrar pago" />
      {cards.length ? (
        <>
          <ControlledField control={control} name="amount" label="Monto pagado" keyboardType="decimal-pad" numeric />
          <ControlledField control={control} name="description" label="Descripcion" placeholder="Abono" />
          <Controller
            control={control}
            name="cardId"
            render={({ field }) => (
              <ChoiceChips
                label="Tarjeta destino"
                value={field.value}
                onChange={field.onChange}
                choices={cards.map((card) => ({ label: card.name, value: card.id }))}
              />
            )}
          />
          <PrimaryButton label="Aplicar pago" icon="cash-outline" onPress={handleSubmit(onPayment)} />
        </>
      ) : (
        <EmptyState title="Sin tarjeta destino" body="Crea una tarjeta para recibir el pago." />
      )}

      <SectionHeader title="Historial de deuda" />
      <View style={styles.list}>
        {entries.length ? (
          entries.map((entry) => (
            <View
              key={entry.id}
              style={[styles.entry, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.entryCopy}>
                <Text style={[styles.entryTitle, { color: colors.text }]}>
                  {entry.kind === 'charge' ? 'Cargo' : 'Pago'} · {entry.description || 'Sin detalle'}
                </Text>
                <Text style={[styles.entryDate, { color: colors.muted }]}>{formatShortDate(entry.date)}</Text>
              </View>
              <Text style={{ color: entry.kind === 'charge' ? colors.debt : colors.available, fontWeight: '900' }}>
                {entry.kind === 'charge' ? '+' : '-'}
                {formatCurrency(entry.amount)}
              </Text>
            </View>
          ))
        ) : (
          <EmptyState title="Sin historial" body="Los cargos delegados y pagos apareceran aqui." />
        )}
      </View>

      <SectionHeader title="Transacciones asignadas" />
      <View style={styles.list}>
        {transactions.length ? (
          transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              card={cards.find((card) => card.id === transaction.cardId)}
              companionName={companion.name}
            />
          ))
        ) : (
          <EmptyState title="Sin movimientos" body="Asigna un gasto a esta persona." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 29, fontWeight: '900' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actions: { gap: 10 },
  list: { gap: 10 },
  entry: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    minHeight: 62,
    padding: 12,
  },
  entryCopy: { flex: 1, gap: 3 },
  entryTitle: { fontSize: 14, fontWeight: '800' },
  entryDate: { fontSize: 12, fontWeight: '700' },
});
