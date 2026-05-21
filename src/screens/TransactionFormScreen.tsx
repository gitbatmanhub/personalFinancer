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

export function TransactionFormScreen({ navigation }: Props) {
  const colors = usePalette();
  const cards = useFinanceStore((state) => state.cards);
  const companions = useFinanceStore((state) => state.companions);
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const { control, handleSubmit, watch } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: 0,
      type: 'expense',
      category: categories[0],
      description: '',
      date: toIsoDate(),
      cardId: cards[0]?.id ?? '',
      companionId: '',
    },
  });
  const transactionType = watch('type');

  const onSubmit = (values: TransactionFormValues) => {
    addTransaction({
      ...values,
      companionId:
        values.type === 'expense' && values.companionId ? values.companionId : undefined,
    });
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
      <PrimaryButton label="Guardar movimiento" icon="checkmark" onPress={handleSubmit(onSubmit)} />
    </ScreenLayout>
  );
}
