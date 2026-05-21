import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { usePalette } from '../components/usePalette';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';

export function TransactionsScreen() {
  const colors = usePalette();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const cards = useFinanceStore((state) => state.cards);
  const companions = useFinanceStore((state) => state.companions);
  const transactions = useFinanceStore((state) => state.transactions);
  const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);

  const confirmDelete = (transactionId: string) =>
    Alert.alert('Eliminar movimiento', 'Se revertira su efecto en la tarjeta y deudas asociadas.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteTransaction(transactionId) },
    ]);

  return (
    <ScreenLayout>
      <SectionHeader title="Transacciones" />
      <PrimaryButton label="Nueva transaccion" icon="add" onPress={() => navigation.navigate('TransactionForm')} />
      <View style={styles.list}>
        {transactions.length ? (
          transactions.map((transaction) => (
            <View key={transaction.id} style={styles.item}>
              <TransactionRow
                transaction={transaction}
                card={cards.find((card) => card.id === transaction.cardId)}
                companionName={companions.find((companion) => companion.id === transaction.companionId)?.name}
                onPress={() => navigation.navigate('TransactionForm', { transactionId: transaction.id })}
              />
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigation.navigate('TransactionForm', { transactionId: transaction.id })}
                  style={[styles.action, { backgroundColor: colors.elevated }]}
                >
                  <Ionicons name="create-outline" size={17} color={colors.credit} />
                  <Text style={[styles.actionLabel, { color: colors.text }]}>Editar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => confirmDelete(transaction.id)}
                  style={[styles.action, { backgroundColor: colors.elevated }]}
                >
                  <Ionicons name="trash-outline" size={17} color={colors.debt} />
                  <Text style={[styles.actionLabel, { color: colors.text }]}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          ))
        ) : (
          <EmptyState title="Sin movimientos" body="Crea una transaccion ligada a una tarjeta." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  item: { gap: 8 },
  actions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
  action: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 10,
  },
  actionLabel: { fontSize: 12, fontWeight: '800' },
});
