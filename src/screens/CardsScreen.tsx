import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { FinancialCard } from '../components/FinancialCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';

export function CardsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const cards = useFinanceStore((state) => state.cards);

  return (
    <ScreenLayout>
      <SectionHeader title="Tarjetas" />
      <PrimaryButton label="Agregar tarjeta" icon="add" onPress={() => navigation.navigate('CardForm')} />
      <View style={styles.list}>
        {cards.length ? (
          cards.map((card) => (
            <FinancialCard
              key={card.id}
              card={card}
              onPress={() => navigation.navigate('CardDetail', { cardId: card.id })}
            />
          ))
        ) : (
          <EmptyState title="Sin tarjetas" body="Agrega credito o debito para empezar." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({ list: { gap: 12 } });
