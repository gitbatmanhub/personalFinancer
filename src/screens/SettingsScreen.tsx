import { Alert, StyleSheet, Text, View } from 'react-native';

import { ChoiceChips } from '../components/ChoiceChips';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { usePalette } from '../components/usePalette';
import { useFinanceStore } from '../store/financeStore';
import { ThemeMode } from '../types/finance';

export function SettingsScreen() {
  const colors = usePalette();
  const themeMode = useFinanceStore((state) => state.themeMode);
  const setThemeMode = useFinanceStore((state) => state.setThemeMode);
  const resetToMocks = useFinanceStore((state) => state.resetToMocks);

  return (
    <ScreenLayout>
      <SectionHeader title="Configuracion" />
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <ChoiceChips<ThemeMode>
          label="Tema"
          value={themeMode}
          onChange={setThemeMode}
          choices={[
            { label: 'Sistema', value: 'system' },
            { label: 'Claro', value: 'light' },
            { label: 'Oscuro', value: 'dark' },
          ]}
        />
      </View>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Datos locales</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          El MVP guarda tarjetas, movimientos y deudas compartidas en el dispositivo.
        </Text>
        <PrimaryButton
          label="Restaurar mocks"
          icon="refresh-outline"
          tone="ghost"
          onPress={() =>
            Alert.alert('Restaurar datos', 'Se reemplazaran los datos financieros locales.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Restaurar', onPress: resetToMocks },
            ])
          }
        />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 8, borderWidth: 1, gap: 12, padding: 14 },
  title: { fontSize: 17, fontWeight: '900' },
  body: { fontSize: 13, lineHeight: 19, fontWeight: '600' },
});
