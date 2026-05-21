import {
  FinanceCard,
  FinancialSummary,
  SharedDebtEntry,
  TransactionDraft,
} from '../types/finance';

export const roundMoney = (value: number) => Math.round(value * 100) / 100;

export const applyTransactionToCard = (
  card: FinanceCard,
  transaction: Pick<TransactionDraft, 'amount' | 'type'>,
) => {
  const amount = Math.max(0, transaction.amount);

  if (card.type === 'credit') {
    if (transaction.type === 'expense') {
      return { ...card, currentDebt: roundMoney(card.currentDebt + amount) };
    }

    if (transaction.type === 'debtPayment' || transaction.type === 'income' || transaction.type === 'adjustment') {
      return { ...card, currentDebt: roundMoney(Math.max(0, card.currentDebt - amount)) };
    }
  }

  if (card.type === 'debit') {
    if (transaction.type === 'expense' || transaction.type === 'debtPayment') {
      return { ...card, availableBalance: roundMoney(card.availableBalance - amount) };
    }

    if (transaction.type === 'income' || transaction.type === 'adjustment') {
      return { ...card, availableBalance: roundMoney(card.availableBalance + amount) };
    }
  }

  return card;
};

export const getAvailableCredit = (card: FinanceCard) =>
  card.type === 'credit' ? roundMoney((card.creditLimit ?? 0) - card.currentDebt) : 0;

export const getCompanionBalances = (entries: SharedDebtEntry[]) => {
  const rawBalances = entries.reduce<Record<string, number>>((balances, entry) => {
    const direction = entry.kind === 'charge' ? 1 : -1;
    balances[entry.companionId] = roundMoney((balances[entry.companionId] ?? 0) + direction * entry.amount);
    return balances;
  }, {});

  return Object.fromEntries(
    Object.entries(rawBalances).map(([companionId, balance]) => [
      companionId,
      roundMoney(Math.max(0, balance)),
    ]),
  );
};

export const getFinancialSummary = (
  cards: FinanceCard[],
  sharedDebtEntries: SharedDebtEntry[],
): FinancialSummary => {
  const creditCards = cards.filter((card) => card.type === 'credit');
  const debitCards = cards.filter((card) => card.type === 'debit');
  const totalCredit = creditCards.reduce((total, card) => total + (card.creditLimit ?? 0), 0);
  const creditDebt = creditCards.reduce((total, card) => total + card.currentDebt, 0);
  const debitBalance = debitCards.reduce(
    (total, card) => total + Math.max(0, card.availableBalance),
    0,
  );
  const debitDebt = debitCards.reduce(
    (total, card) => total + Math.abs(Math.min(0, card.availableBalance)),
    0,
  );
  const receivables = Object.values(getCompanionBalances(sharedDebtEntries)).reduce(
    (total, balance) => total + balance,
    0,
  );
  const availableCredit = totalCredit - creditDebt;
  const totalDebt = creditDebt + debitDebt;

  return {
    totalCredit: roundMoney(totalCredit),
    usedCredit: roundMoney(creditDebt),
    availableCredit: roundMoney(availableCredit),
    creditUsagePercent: totalCredit ? roundMoney((creditDebt / totalCredit) * 100) : 0,
    creditDebt: roundMoney(creditDebt),
    debitBalance: roundMoney(debitBalance),
    debitDebt: roundMoney(debitDebt),
    totalDebt: roundMoney(totalDebt),
    receivables: roundMoney(receivables),
    netBalance: roundMoney(debitBalance + receivables - totalDebt),
  };
};
