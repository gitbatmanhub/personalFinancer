import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';

import { ChoiceChips } from '../components/ChoiceChips';
import { ColorSwatches } from '../components/ColorSwatches';
import { ControlledField } from '../components/ControlledField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { cardColors } from '../constants/theme';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { CardFormValues, cardSchema } from '../utils/forms';

type Props = NativeStackScreenProps<RootStackParamList, 'CardForm'>;

export function CardFormScreen({ navigation, route }: Props) {
  const card = useFinanceStore((state) =>
    state.cards.find((candidate) => candidate.id === route.params?.cardId),
  );
  const addCard = useFinanceStore((state) => state.addCard);
  const updateCard = useFinanceStore((state) => state.updateCard);
  const { control, handleSubmit, watch } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      name: card?.name ?? '',
      institution: card?.institution ?? '',
      type: card?.type ?? 'credit',
      availableBalance: card?.availableBalance ?? 0,
      creditLimit: card?.creditLimit ?? 1200,
      currentDebt: card?.currentDebt ?? 0,
      monthlyDebtBase: card?.monthlyDebtBase ?? 0,
      color: card?.color ?? cardColors[0],
      icon: card?.icon ?? 'card',
      statementDate: card?.statementDate ?? '',
      paymentDueDate: card?.paymentDueDate ?? '',
    },
  });
  const type = watch('type');

  const onSubmit = (values: CardFormValues) => {
    const draft = {
      ...values,
      availableBalance: values.type === 'credit' ? 0 : values.availableBalance,
      creditLimit: values.type === 'credit' ? values.creditLimit : undefined,
      currentDebt: values.type === 'credit' ? values.currentDebt : 0,
      monthlyDebtBase: values.type === 'credit' ? values.monthlyDebtBase : undefined,
      statementDate: values.type === 'credit' ? values.statementDate : undefined,
      paymentDueDate: values.type === 'credit' ? values.paymentDueDate : undefined,
    };

    if (card) {
      updateCard(card.id, draft);
    } else {
      addCard(draft);
    }
    navigation.goBack();
  };

  return (
    <ScreenLayout>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ChoiceChips
            label="Tipo"
            value={field.value}
            onChange={field.onChange}
            choices={[
              { label: 'Credito', value: 'credit' },
              { label: 'Debito', value: 'debit' },
            ]}
          />
        )}
      />
      <ControlledField control={control} name="name" label="Nombre" placeholder="Visa Azul" />
      <ControlledField control={control} name="institution" label="Banco o entidad" placeholder="Banco" />
      {type === 'credit' ? (
        <>
          <ControlledField control={control} name="creditLimit" label="Credito total" keyboardType="decimal-pad" numeric />
          <ControlledField control={control} name="currentDebt" label="Deuda actual" keyboardType="decimal-pad" numeric />
          <ControlledField
            control={control}
            name="monthlyDebtBase"
            label="Deuda mensual base"
            keyboardType="decimal-pad"
            numeric
          />
          <ControlledField control={control} name="statementDate" label="Dia de corte" keyboardType="number-pad" placeholder="12" />
          <ControlledField control={control} name="paymentDueDate" label="Dia de pago" keyboardType="number-pad" placeholder="28" />
        </>
      ) : (
        <ControlledField control={control} name="availableBalance" label="Saldo disponible" keyboardType="decimal-pad" numeric />
      )}
      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <ColorSwatches colors={cardColors} value={field.value} onChange={field.onChange} />
        )}
      />
      <Controller
        control={control}
        name="icon"
        render={({ field }) => (
          <ChoiceChips
            label="Icono"
            value={field.value}
            onChange={field.onChange}
            choices={[
              { value: 'card', label: 'Tarjeta' },
              { value: 'wallet', label: 'Wallet' },
              { value: 'cash', label: 'Cash' },
              { value: 'sparkles', label: 'Premium' },
            ]}
          />
        )}
      />
      <PrimaryButton label={card ? 'Guardar tarjeta' : 'Crear tarjeta'} icon="checkmark" onPress={handleSubmit(onSubmit)} />
    </ScreenLayout>
  );
}
