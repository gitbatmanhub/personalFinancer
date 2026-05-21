import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { ChoiceChips } from '../components/ChoiceChips';
import { ControlledField } from '../components/ControlledField';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { usePalette } from '../components/usePalette';
import { categories, transactionTypes } from '../constants/finance';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { toIsoDate } from '../utils/format';
import { TransactionFormValues, transactionSchema } from '../utils/forms';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionForm'>;

export function TransactionFormScreen({ navigation, route }: Props) {
  const colors = usePalette();
  const cards = useFinanceStore((state) => state.cards);
  const companions = useFinanceStore((state) => state.companions);
  const transactions = useFinanceStore((state) => state.transactions);
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const updateTransaction = useFinanceStore((state) => state.updateTransaction);
  const transaction = transactions.find((candidate) => candidate.id === route.params?.transactionId);
  const { control, handleSubmit, watch } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: transaction?.amount ?? 0,
      installments: transaction?.installments ?? 1,
      type: transaction?.type ?? 'expense',
      category: transaction?.category ?? categories[0],
      description: transaction?.description ?? '',
      date: transaction?.date ?? toIsoDate(),
      cardId: transaction?.cardId ?? cards[0]?.id ?? '',
      companionId: transaction?.companionId ?? '',
    },
  });
  const transactionType = watch('type');
  const selectedCardId = watch('cardId');
  const selectedCard = cards.find((card) => card.id === selectedCardId);
  const supportsInstallments = transactionType === 'expense' && selectedCard?.type === 'credit';

  const onSubmit = (values: TransactionFormValues) => {
    const draft = {
      ...values,
      installments: supportsInstallments ? values.installments ?? 1 : undefined,
      companionId:
        values.type === 'expense' && values.companionId
          ? values.companionId
          : transaction && transaction.type !== 'expense'
            ? transaction.companionId
            : undefined,
    };

    if (transaction) {
      updateTransaction(transaction.id, draft);
    } else {
      addTransaction(draft);
    }
    navigation.goBack();
  };

  if (!cards.length) {
    return (
      <ScreenLayout>
        <EmptyState title="Falta una tarjeta" body="Crea una tarjeta antes de registrar movimientos." />
        <PrimaryButton label="Crear tarjeta" icon="card-outline" onPress={() => navigation.navigate('CardForm')} />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout>
      <ControlledField control={control} name="amount" label="Monto" keyboardType="decimal-pad" placeholder="50.00" numeric />
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ChoiceChips
            label="Tipo"
            value={field.value}
            onChange={field.onChange}
            choices={transactionTypes.map((type) => ({ label: type.label, value: type.value }))}
          />
        )}
      />
      <Controller
        control={control}
        name="category"
        render={({ field }) => (
          <ChoiceChips
            label="Categoria"
            value={field.value}
            onChange={field.onChange}
            choices={categories.map((category) => ({ label: category, value: category }))}
          />
        )}
      />
      <ControlledField control={control} name="description" label="Descripcion" placeholder="Supermercado" />
      <ControlledField control={control} name="date" label="Fecha ISO" placeholder={toIsoDate()} />
      <Controller
        control={control}
        name="cardId"
        render={({ field }) => (
          <ChoiceChips
            label="Tarjeta"
            value={field.value}
            onChange={field.onChange}
            choices={cards.map((card) => ({ label: card.name, value: card.id }))}
          />
        )}
      />
      {supportsInstallments ? (
        <ControlledField
          control={control}
          name="installments"
          label="Cuotas"
          keyboardType="number-pad"
          placeholder="1"
          numeric
        />
      ) : null}
      {transactionType === 'expense' && companions.length ? (
        <Controller
          control={control}
          name="companionId"
          render={({ field }) => (
            <ChoiceChips
              label="Delegar gasto"
              value={field.value}
              onChange={field.onChange}
              choices={[
                { label: 'Sin companero', value: '' },
                ...companions.map((companion) => ({ label: companion.name, value: companion.id })),
              ]}
            />
          )}
        />
      ) : (
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '700' }}>
          Solo los gastos pueden crear deuda compartida.
        </Text>
      )}
      <PrimaryButton
        label={transaction ? 'Actualizar movimiento' : 'Guardar movimiento'}
        icon="checkmark"
        onPress={handleSubmit(onSubmit)}
      />
    </ScreenLayout>
  );
}
