import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { BarChart, ProgressChart } from 'react-native-chart-kit';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ChartSection } from '../components/ChartSection';
import { CompanionDebtRow } from '../components/CompanionDebtRow';
import { EmptyState } from '../components/EmptyState';
import { MetricTile } from '../components/MetricTile';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenLayout } from '../components/ScreenLayout';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { usePalette } from '../components/usePalette';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/financeStore';
import { formatCurrency } from '../utils/format';
import { getCompanionBalances, getFinancialSummary } from '../utils/finance';

export function DashboardScreen() {
  const colors = usePalette();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const cards = useFinanceStore((state) => state.cards);
  const companions = useFinanceStore((state) => state.companions);
  const transactions = useFinanceStore((state) => state.transactions);
  const sharedDebtEntries = useFinanceStore((state) => state.sharedDebtEntries);
  const summary = getFinancialSummary(cards, sharedDebtEntries, transactions);
  const balances = getCompanionBalances(sharedDebtEntries);
  const latestTransactions = transactions.slice(0, 4);
  const chartWidth = Math.max(280, width - 62);
  const creditUsage = summary.totalCredit
    ? Math.min(1, summary.usedCredit / summary.totalCredit)
    : 0;
  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    color: (opacity = 1) => `rgba(36, 107, 253, ${opacity})`,
    labelColor: () => colors.muted,
    decimalPlaces: 0,
    propsForBackgroundLines: { stroke: colors.border },
  };
  const cardDebtData = cards.map((card) =>
    card.type === 'credit' ? card.currentDebt : Math.abs(Math.min(0, card.availableBalance)),
  );
  const companionData = companions.map((companion) => balances[companion.id] ?? 0);

  return (
    <ScreenLayout>
      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={[styles.kicker, { color: colors.muted }]}>Panorama financiero</Text>
          <Text style={[styles.balance, { color: colors.text }]}>{formatCurrency(summary.netBalance)}</Text>
          <Text style={[styles.subline, { color: colors.muted }]}>
            Balance neto con cuentas por cobrar
          </Text>
        </View>
        <PrimaryButton label="Resumen" icon="stats-chart-outline" onPress={() => navigation.navigate('Summary')} />
      </View>

      <View style={styles.metrics}>
        <MetricTile label="Deuda total" value={formatCurrency(summary.totalDebt)} accent={colors.debt} />
        <MetricTile label="Deuda del mes" value={formatCurrency(summary.monthlyDebt)} accent={colors.warning} />
        <MetricTile label="Credito total" value={formatCurrency(summary.totalCredit)} accent={colors.credit} />
        <MetricTile
          label="Credito disponible"
          value={formatCurrency(summary.availableCredit)}
          accent={colors.available}
        />
        <MetricTile label="Uso credito" value={`${summary.creditUsagePercent.toFixed(1)}%`} accent={colors.warning} />
        <MetricTile label="Saldo debito" value={formatCurrency(summary.debitBalance)} accent={colors.debit} />
        <MetricTile label="Por cobrar" value={formatCurrency(summary.receivables)} accent={colors.chart} />
      </View>

      <ChartSection title="Deuda total">
        <BarChart
          data={{
            labels: ['Credito', 'Debito', 'Cobros'],
            datasets: [{ data: [summary.creditDebt, summary.debitDebt, summary.receivables] }],
          }}
          width={chartWidth}
          height={210}
          fromZero
          yAxisLabel="$"
          yAxisSuffix=""
          chartConfig={chartConfig}
          style={styles.chart}
        />
      </ChartSection>

      <ChartSection title="Uso de credito">
        <ProgressChart
          data={{ labels: ['Uso'], data: [creditUsage] }}
          width={chartWidth}
          height={180}
          strokeWidth={18}
          radius={56}
          hideLegend={false}
          chartConfig={chartConfig}
          style={styles.chart}
        />
      </ChartSection>

      <ChartSection title="Deuda por tarjeta">
        {cards.length ? (
          <BarChart
            data={{
              labels: cards.map((card) => card.name.slice(0, 7)),
              datasets: [{ data: cardDebtData.length ? cardDebtData : [0] }],
            }}
            width={chartWidth}
            height={220}
            fromZero
            yAxisLabel="$"
            yAxisSuffix=""
            chartConfig={chartConfig}
            style={styles.chart}
          />
        ) : (
          <EmptyState title="Sin tarjetas" body="Agrega una tarjeta para ver su distribucion." />
        )}
      </ChartSection>

      <ChartSection title="Deudas por companero">
        {companions.length ? (
          <BarChart
            data={{
              labels: companions.map((companion) => companion.name.slice(0, 7)),
              datasets: [{ data: companionData.length ? companionData : [0] }],
            }}
            width={chartWidth}
            height={220}
            fromZero
            yAxisLabel="$"
            yAxisSuffix=""
            chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(227, 138, 23, ${opacity})` }}
            style={styles.chart}
          />
        ) : (
          <EmptyState title="Sin companeros" body="Crea una persona para delegar gastos." />
        )}
      </ChartSection>

      <SectionHeader title="Deudas por companero" />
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
          <EmptyState title="Aun no hay personas" body="Los gastos delegados apareceran aqui." />
        )}
      </View>

      <SectionHeader
        title="Ultimas transacciones"
        actionLabel="Nueva"
        onAction={() => navigation.navigate('TransactionForm')}
      />
      <View style={styles.list}>
        {latestTransactions.length ? (
          latestTransactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              card={cards.find((card) => card.id === transaction.cardId)}
              companionName={companions.find((companion) => companion.id === transaction.companionId)?.name}
            />
          ))
        ) : (
          <EmptyState title="Sin movimientos" body="Registra tu primer ingreso, gasto o pago." />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 14 },
  heroCopy: { gap: 4 },
  kicker: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  balance: { fontSize: 34, fontWeight: '900' },
  subline: { fontSize: 14, fontWeight: '600' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chart: { borderRadius: 8, marginLeft: -12 },
  list: { gap: 10 },
});
