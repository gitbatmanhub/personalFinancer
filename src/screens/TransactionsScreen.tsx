import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';

export function TransactionsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const cards = useFinanceStore((state) => state.cards);
  const companions = useFinanceStore((state) => state.companions);
  const transactions = useFinanceStore((state) => state.transactions);

  return (
    <ScreenLayout>
      <SectionHeader title="Transacciones" />
      <PrimaryButton label="Nueva transaccion" icon="add" onPress={() => navigation.navigate('TransactionForm')} />
      <View style={styles.list}>
        {transactions.length ? (
          transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              card={cards.find((card) => card.id === transaction.cardId)}
              companionName={companions.find((companion) => companion.id === transaction.companionId)?.name}
            />
          ))
        ) : (
          <EmptyState title="Sin movimientos" body="Crea una transaccion ligada a una tarjeta." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({ list: { gap: 10 } });
