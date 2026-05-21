import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  mockCards,
  mockCompanions,
  mockSharedDebtEntries,
  mockTransactions,
} from '../services/mockData';
import { financeStorage } from '../services/storage';
import {
  CardDraft,
  Companion,
  CompanionDraft,
  FinanceCard,
  SharedDebtEntry,
  ThemeMode,
  Transaction,
  TransactionDraft,
} from '../types/finance';
import { applyTransactionToCard, reverseTransactionFromCard } from '../utils/finance';
import { createId } from '../utils/ids';
import { toIsoDate } from '../utils/format';

interface CompanionPaymentDraft {
  companionId: string;
  cardId: string;
  amount: number;
  date?: string;
  description?: string;
}

interface FinanceState {
  cards: FinanceCard[];
  transactions: Transaction[];
  companions: Companion[];
  sharedDebtEntries: SharedDebtEntry[];
  themeMode: ThemeMode;
  addCard: (draft: CardDraft) => void;
  updateCard: (id: string, draft: CardDraft) => void;
  deleteCard: (id: string) => void;
  addTransaction: (draft: TransactionDraft) => void;
  updateTransaction: (id: string, draft: TransactionDraft) => void;
  deleteTransaction: (id: string) => void;
  addCompanion: (draft: CompanionDraft) => void;
  updateCompanion: (id: string, draft: CompanionDraft) => void;
  deleteCompanion: (id: string) => void;
  recordCompanionPayment: (draft: CompanionPaymentDraft) => void;
  setThemeMode: (themeMode: ThemeMode) => void;
  resetToMocks: () => void;
}

const seedState = () => ({
  cards: mockCards,
  transactions: mockTransactions,
  companions: mockCompanions,
  sharedDebtEntries: mockSharedDebtEntries,
});

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      ...seedState(),
      themeMode: 'system',
      addCard: (draft) =>
        set((state) => ({ cards: [{ ...draft, id: createId('card') }, ...state.cards] })),
      updateCard: (id, draft) =>
        set((state) => ({
          cards: state.cards.map((card) => (card.id === id ? { ...draft, id } : card)),
        })),
      deleteCard: (id) =>
        set((state) => {
          const transactionIds = new Set(
            state.transactions
              .filter((transaction) => transaction.cardId === id)
              .map((transaction) => transaction.id),
          );

          return {
            cards: state.cards.filter((card) => card.id !== id),
            transactions: state.transactions.filter((transaction) => transaction.cardId !== id),
            sharedDebtEntries: state.sharedDebtEntries.filter(
              (entry) => !entry.transactionId || !transactionIds.has(entry.transactionId),
            ),
          };
        }),
      addTransaction: (draft) =>
        set((state) => {
          const id = createId('tx');
          const transaction = { ...draft, id };
          return {
            cards: state.cards.map((card) =>
              card.id === draft.cardId ? applyTransactionToCard(card, draft) : card,
            ),
            transactions: [transaction, ...state.transactions],
            sharedDebtEntries:
              draft.type === 'expense' && draft.companionId
                ? [
                    {
                      id: createId('debt'),
                      companionId: draft.companionId,
                      kind: 'charge',
                      amount: draft.amount,
                      date: draft.date,
                      transactionId: id,
                      description: draft.description,
                    },
                    ...state.sharedDebtEntries,
                  ]
                : state.sharedDebtEntries,
          };
        }),
      updateTransaction: (id, draft) =>
        set((state) => {
          const previous = state.transactions.find((transaction) => transaction.id === id);
          if (!previous) {
            return state;
          }

          const linkedEntry = state.sharedDebtEntries.find((entry) => entry.transactionId === id);
          const transaction: Transaction = {
            ...draft,
            id,
            companionId:
              linkedEntry?.kind === 'payment' ? previous.companionId : draft.companionId,
          };
          const reversedCards = state.cards.map((card) =>
            card.id === previous.cardId ? reverseTransactionFromCard(card, previous) : card,
          );

          return {
            cards: reversedCards.map((card) =>
              card.id === transaction.cardId ? applyTransactionToCard(card, transaction) : card,
            ),
            transactions: state.transactions.map((candidate) =>
              candidate.id === id ? transaction : candidate,
            ),
            sharedDebtEntries: updateLinkedDebtEntries(
              state.sharedDebtEntries,
              previous,
              transaction,
            ),
          };
        }),
      deleteTransaction: (id) =>
        set((state) => {
          const transaction = state.transactions.find((candidate) => candidate.id === id);
          if (!transaction) {
            return state;
          }

          return {
            cards: state.cards.map((card) =>
              card.id === transaction.cardId ? reverseTransactionFromCard(card, transaction) : card,
            ),
            transactions: state.transactions.filter((candidate) => candidate.id !== id),
            sharedDebtEntries: state.sharedDebtEntries.filter(
              (entry) => entry.transactionId !== id,
            ),
          };
        }),
      addCompanion: (draft) =>
        set((state) => ({
          companions: [{ ...draft, id: createId('comp') }, ...state.companions],
        })),
      updateCompanion: (id, draft) =>
        set((state) => ({
          companions: state.companions.map((companion) =>
            companion.id === id ? { ...draft, id } : companion,
          ),
        })),
      deleteCompanion: (id) =>
        set((state) => ({
          companions: state.companions.filter((companion) => companion.id !== id),
          sharedDebtEntries: state.sharedDebtEntries.filter((entry) => entry.companionId !== id),
          transactions: state.transactions.map((transaction) =>
            transaction.companionId === id
              ? { ...transaction, companionId: undefined }
              : transaction,
          ),
        })),
      recordCompanionPayment: (draft) =>
        set((state) => {
          const card = state.cards.find((candidate) => candidate.id === draft.cardId);
          if (!card) {
            return state;
          }

          const transaction: Transaction = {
            id: createId('tx'),
            amount: draft.amount,
            type: card.type === 'credit' ? 'debtPayment' : 'income',
            category: 'Reembolso',
            description: draft.description?.trim() || 'Pago de companero',
            date: draft.date ?? toIsoDate(),
            cardId: draft.cardId,
            companionId: draft.companionId,
          };

          return {
            cards: state.cards.map((candidate) =>
              candidate.id === card.id ? applyTransactionToCard(candidate, transaction) : candidate,
            ),
            transactions: [transaction, ...state.transactions],
            sharedDebtEntries: [
              {
                id: createId('debt'),
                companionId: draft.companionId,
                kind: 'payment',
                amount: draft.amount,
                date: transaction.date,
                transactionId: transaction.id,
                description: transaction.description,
              },
              ...state.sharedDebtEntries,
            ],
          };
        }),
      setThemeMode: (themeMode) => set({ themeMode }),
      resetToMocks: () => set(seedState()),
    }),
    {
      name: 'personal-financer-store',
      storage: financeStorage,
    },
  ),
);

const updateLinkedDebtEntries = (
  entries: SharedDebtEntry[],
  previous: Transaction,
  next: Transaction,
): SharedDebtEntry[] => {
  const linkedEntry = entries.find((entry) => entry.transactionId === previous.id);

  if (linkedEntry?.kind === 'payment') {
    return entries.map((entry) =>
      entry.id === linkedEntry.id
        ? {
            ...entry,
            amount: next.amount,
            date: next.date,
            description: next.description,
          }
        : entry,
    );
  }

  const remainsDelegatedExpense = next.type === 'expense' && Boolean(next.companionId);

  if (linkedEntry?.kind === 'charge') {
    if (!remainsDelegatedExpense || !next.companionId) {
      return entries.filter((entry) => entry.id !== linkedEntry.id);
    }

    const companionId = next.companionId;
    return entries.map((entry) =>
      entry.id === linkedEntry.id
        ? {
            ...entry,
            companionId,
            amount: next.amount,
            date: next.date,
            description: next.description,
          }
        : entry,
    );
  }

  if (remainsDelegatedExpense && next.companionId) {
    return [
      {
        id: createId('debt'),
        companionId: next.companionId,
        kind: 'charge',
        amount: next.amount,
        date: next.date,
        transactionId: next.id,
        description: next.description,
      },
      ...entries,
    ];
  }

  return entries;
};
