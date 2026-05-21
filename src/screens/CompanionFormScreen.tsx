import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';

import { ControlledField } from '../components/ControlledField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { CompanionFormValues, companionSchema } from '../utils/forms';

type Props = NativeStackScreenProps<RootStackParamList, 'CompanionForm'>;

export function CompanionFormScreen({ navigation, route }: Props) {
  const companion = useFinanceStore((state) =>
    state.companions.find((candidate) => candidate.id === route.params?.companionId),
  );
  const addCompanion = useFinanceStore((state) => state.addCompanion);
  const updateCompanion = useFinanceStore((state) => state.updateCompanion);
  const { control, handleSubmit } = useForm<CompanionFormValues>({
    resolver: zodResolver(companionSchema),
    defaultValues: { name: companion?.name ?? '', avatarUri: companion?.avatarUri ?? '' },
  });

  const onSubmit = (values: CompanionFormValues) => {
    if (companion) {
      updateCompanion(companion.id, values);
    } else {
      addCompanion(values);
    }
    navigation.goBack();
  };

  return (
    <ScreenLayout>
      <ControlledField control={control} name="name" label="Nombre" placeholder="Carlos" />
      <ControlledField control={control} name="avatarUri" label="Foto o avatar opcional" placeholder="https://..." />
      <PrimaryButton label={companion ? 'Guardar companero' : 'Crear companero'} icon="checkmark" onPress={handleSubmit(onSubmit)} />
    </ScreenLayout>
  );
}
