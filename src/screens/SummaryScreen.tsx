import { StyleSheet, Text, View } from 'react-native';

import { MetricTile } from '../components/MetricTile';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { usePalette } from '../components/usePalette';
import { useFinanceStore } from '../store/financeStore';
import { formatCurrency } from '../utils/format';
import { getAvailableCredit, getFinancialSummary } from '../utils/finance';

export function SummaryScreen() {
  const colors = usePalette();
  const cards = useFinanceStore((state) => state.cards);
  const entries = useFinanceStore((state) => state.sharedDebtEntries);
  const transactions = useFinanceStore((state) => state.transactions);
  const summary = getFinancialSummary(cards, entries, transactions);

  return (
    <ScreenLayout>
      <SectionHeader title="Resumen financiero" />
      <View style={styles.metrics}>
        <MetricTile label="Balance neto" value={formatCurrency(summary.netBalance)} accent={colors.chart} />
        <MetricTile label="Deuda total" value={formatCurrency(summary.totalDebt)} accent={colors.debt} />
        <MetricTile label="Deuda del mes" value={formatCurrency(summary.monthlyDebt)} accent={colors.warning} />
        <MetricTile label="Por cobrar" value={formatCurrency(summary.receivables)} accent={colors.warning} />
        <MetricTile label="Saldo debito" value={formatCurrency(summary.debitBalance)} accent={colors.debit} />
      </View>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Credito</Text>
        <SummaryLine label="Limite total" value={formatCurrency(summary.totalCredit)} />
        <SummaryLine label="Usado" value={formatCurrency(summary.usedCredit)} />
        <SummaryLine label="Deuda del mes" value={formatCurrency(summary.monthlyDebt)} />
        <SummaryLine label="Disponible" value={formatCurrency(summary.availableCredit)} />
        <SummaryLine label="Uso" value={`${summary.creditUsagePercent.toFixed(1)}%`} />
      </View>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Tarjetas</Text>
        {cards.map((card) => (
          <SummaryLine
            key={card.id}
            label={`${card.name} · ${card.type === 'credit' ? 'credito' : 'debito'}`}
            value={
              card.type === 'credit'
                ? `${formatCurrency(card.currentDebt)} usada / ${formatCurrency(getAvailableCredit(card))} disp.`
                : formatCurrency(card.availableBalance)
            }
          />
        ))}
      </View>
    </ScreenLayout>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  const colors = usePalette();
  return (
    <View style={styles.line}>
      <Text style={[styles.lineLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.lineValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  panel: { borderRadius: 8, borderWidth: 1, gap: 12, padding: 14 },
  title: { fontSize: 17, fontWeight: '900' },
  line: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  lineLabel: { flex: 1, fontSize: 13, fontWeight: '700' },
  lineValue: { flex: 1, fontSize: 13, fontWeight: '900', textAlign: 'right' },
});
