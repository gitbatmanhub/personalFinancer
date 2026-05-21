export type CardType = 'credit' | 'debit';
export type TransactionType = 'income' | 'expense' | 'debtPayment' | 'adjustment';
export type SharedDebtKind = 'charge' | 'payment';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface FinanceCard {
  id: string;
  name: string;
  institution: string;
  type: CardType;
  availableBalance: number;
  creditLimit?: number;
  currentDebt: number;
  monthlyDebtBase?: number;
  color: string;
  icon: string;
  statementDate?: string;
  paymentDueDate?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  installments?: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string;
  cardId: string;
  companionId?: string;
}

export interface Companion {
  id: string;
  name: string;
  avatarUri?: string;
}

export interface SharedDebtEntry {
  id: string;
  companionId: string;
  kind: SharedDebtKind;
  amount: number;
  date: string;
  transactionId?: string;
  description?: string;
}

export interface FinancialSummary {
  totalCredit: number;
  usedCredit: number;
  availableCredit: number;
  creditUsagePercent: number;
  creditDebt: number;
  monthlyDebt: number;
  debitBalance: number;
  debitDebt: number;
  totalDebt: number;
  receivables: number;
  netBalance: number;
}

export type CardDraft = Omit<FinanceCard, 'id'>;
export type CompanionDraft = Omit<Companion, 'id'>;
export type TransactionDraft = Omit<Transaction, 'id'>;
