import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

import { CompanionDebtRow } from '../components/CompanionDebtRow';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { getCompanionBalances } from '../utils/finance';

export function CompanionsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const companions = useFinanceStore((state) => state.companions);
  const entries = useFinanceStore((state) => state.sharedDebtEntries);
  const balances = getCompanionBalances(entries);

  return (
    <ScreenLayout>
      <SectionHeader title="Companeros" />
      <PrimaryButton label="Agregar companero" icon="person-add-outline" onPress={() => navigation.navigate('CompanionForm')} />
      <View style={styles.list}>
        {companions.length ? (
          companions.map((companion) => (
            <CompanionDebtRow
              key={companion.id}
              companion={companion}
              balance={balances[companion.id] ?? 0}
              onPress={() => navigation.navigate('CompanionDetail', { companionId: companion.id })}
            />
          ))
        ) : (
          <EmptyState title="Sin companeros" body="Crea una persona para delegar un gasto." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({ list: { gap: 10 } });
