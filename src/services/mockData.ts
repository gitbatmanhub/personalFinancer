import { Companion, FinanceCard, SharedDebtEntry, Transaction } from '../types/finance';

export const mockCards: FinanceCard[] = [
  {
    id: 'card-visa',
    name: 'Visa Azul',
    institution: 'Banco Pacifico',
    type: 'credit',
    availableBalance: 0,
    creditLimit: 3200,
    currentDebt: 870.45,
    color: '#246bfd',
    icon: 'card',
    statementDate: '12',
    paymentDueDate: '28',
  },
  {
    id: 'card-master',
    name: 'Master Travel',
    institution: 'Produbanco',
    type: 'credit',
    availableBalance: 0,
    creditLimit: 1800,
    currentDebt: 240,
    color: '#7c4dff',
    icon: 'sparkles',
    statementDate: '05',
    paymentDueDate: '20',
  },
  {
    id: 'card-debit',
    name: 'Debito Diario',
    institution: 'Banco Pichincha',
    type: 'debit',
    availableBalance: 935.8,
    currentDebt: 0,
    color: '#00a37a',
    icon: 'wallet',
  },
];

export const mockCompanions: Companion[] = [
  { id: 'comp-carlos', name: 'Carlos' },
  { id: 'comp-lucia', name: 'Lucia' },
];

export const mockTransactions: Transaction[] = [
  {
    id: 'tx-market',
    amount: 50,
    type: 'expense',
    category: 'Comida',
    description: 'Compra compartida',
    date: '2026-05-18T19:12:00.000Z',
    cardId: 'card-visa',
    companionId: 'comp-carlos',
  },
  {
    id: 'tx-salary',
    amount: 1200,
    type: 'income',
    category: 'Ingreso',
    description: 'Pago quincenal',
    date: '2026-05-16T14:00:00.000Z',
    cardId: 'card-debit',
  },
  {
    id: 'tx-stream',
    amount: 18.9,
    installments: 1,
    type: 'expense',
    category: 'Servicios',
    description: 'Suscripcion',
    date: '2026-05-15T08:10:00.000Z',
    cardId: 'card-master',
  },
];

export const mockSharedDebtEntries: SharedDebtEntry[] = [
  {
    id: 'debt-carlos-charge',
    companionId: 'comp-carlos',
    kind: 'charge',
    amount: 50,
    date: '2026-05-18T19:12:00.000Z',
    transactionId: 'tx-market',
    description: 'Compra compartida',
  },
  {
    id: 'debt-lucia-charge',
    companionId: 'comp-lucia',
    kind: 'charge',
    amount: 92,
    date: '2026-05-13T12:00:00.000Z',
    description: 'Reserva de cena',
  },
  {
    id: 'debt-lucia-payment',
    companionId: 'comp-lucia',
    kind: 'payment',
    amount: 30,
    date: '2026-05-19T12:00:00.000Z',
    description: 'Abono',
  },
];
