import { describe, expect, it } from 'vitest';

import { FinanceCard, SharedDebtEntry } from '../types/finance';
import {
  applyTransactionToCard,
  getCompanionBalances,
  getFinancialSummary,
  getInstallmentDueForMonth,
  getMonthlyDebt,
  reverseTransactionFromCard,
} from './finance';

const creditCard: FinanceCard = {
  id: 'credit',
  name: 'Visa',
  institution: 'Bank',
  type: 'credit',
  availableBalance: 0,
  creditLimit: 1000,
  currentDebt: 200,
  color: '#000000',
  icon: 'card',
};

const debitCard: FinanceCard = {
  id: 'debit',
  name: 'Debit',
  institution: 'Bank',
  type: 'debit',
  availableBalance: 40,
  currentDebt: 0,
  color: '#000000',
  icon: 'wallet',
};

describe('financial card effects', () => {
  it('adds credit expenses and caps credit payments at zero', () => {
    expect(applyTransactionToCard(creditCard, { amount: 80, type: 'expense' }).currentDebt).toBe(
      280,
    );
    expect(
      applyTransactionToCard(creditCard, { amount: 500, type: 'debtPayment' }).currentDebt,
    ).toBe(0);
  });

  it('reverses card effects before a transaction edit or delete', () => {
    const charged = applyTransactionToCard(creditCard, { amount: 80, type: 'expense' });
    expect(reverseTransactionFromCard(charged, { amount: 80, type: 'expense' }).currentDebt).toBe(
      creditCard.currentDebt,
    );
    const deposited = applyTransactionToCard(debitCard, { amount: 25, type: 'income' });
    expect(reverseTransactionFromCard(deposited, { amount: 25, type: 'income' }).availableBalance).toBe(
      debitCard.availableBalance,
    );
  });

  it('allows debit accounts to go negative and recover with income', () => {
    const spent = applyTransactionToCard(debitCard, { amount: 90, type: 'expense' });
    expect(spent.availableBalance).toBe(-50);
    expect(applyTransactionToCard(spent, { amount: 75, type: 'income' }).availableBalance).toBe(25);
  });
});

describe('financial summary', () => {
  const sharedEntries: SharedDebtEntry[] = [
    { id: 'charge', companionId: 'ana', kind: 'charge', amount: 100, date: '2026-05-20' },
    { id: 'partial', companionId: 'ana', kind: 'payment', amount: 35, date: '2026-05-21' },
    { id: 'full-charge', companionId: 'leo', kind: 'charge', amount: 20, date: '2026-05-20' },
    { id: 'full-pay', companionId: 'leo', kind: 'payment', amount: 20, date: '2026-05-21' },
  ];

  it('tracks partial and full companion payments', () => {
    expect(getCompanionBalances(sharedEntries)).toEqual({ ana: 65, leo: 0 });
    expect(getCompanionBalances([...sharedEntries].reverse())).toEqual({ leo: 0, ana: 65 });
  });

  it('includes receivables, debit overdraft, and changed credit limits', () => {
    const summary = getFinancialSummary(
      [{ ...creditCard, creditLimit: 1200 }, { ...debitCard, availableBalance: -15 }],
      sharedEntries,
    );

    expect(summary.availableCredit).toBe(1000);
    expect(summary.debitDebt).toBe(15);
    expect(summary.receivables).toBe(65);
    expect(summary.totalDebt).toBe(215);
    expect(summary.netBalance).toBe(-150);
  });

  it('calculates net credit debt movements for the selected month', () => {
    expect(
      getMonthlyDebt(
        [creditCard, debitCard],
        [
          {
            id: 'this-month-expense',
            cardId: creditCard.id,
            amount: 508.32,
            installments: 4,
            type: 'expense',
            category: 'Compras',
            description: 'Laptop cuota',
            date: '2026-05-03T10:00:00.000Z',
          },
          {
            id: 'this-month-payment',
            cardId: creditCard.id,
            amount: 25,
            type: 'debtPayment',
            category: 'Pago',
            description: 'Abono',
            date: '2026-05-06T10:00:00.000Z',
          },
          {
            id: 'debit-expense',
            cardId: debitCard.id,
            amount: 80,
            type: 'expense',
            category: 'Comida',
            description: 'No es deuda credito',
            date: '2026-05-07T10:00:00.000Z',
          },
        ],
        new Date('2026-05-21T12:00:00.000Z'),
      ),
    ).toBe(102.08);
  });

  it('spreads credit installments across active months', () => {
    const purchase = {
      amount: 508.32,
      date: '2026-05-03T10:00:00.000Z',
      installments: 4,
    };

    expect(getInstallmentDueForMonth(purchase, new Date('2026-05-21T12:00:00.000Z'))).toBe(
      127.08,
    );
    expect(getInstallmentDueForMonth(purchase, new Date('2026-08-21T12:00:00.000Z'))).toBe(
      127.08,
    );
    expect(getInstallmentDueForMonth(purchase, new Date('2026-09-21T12:00:00.000Z'))).toBe(0);
  });

  it('includes preloaded monthly card debt for balances not created by a transaction', () => {
    expect(
      getMonthlyDebt(
        [{ ...creditCard, currentDebt: 508.32, monthlyDebtBase: 127.08 }],
        [],
        new Date('2026-05-21T12:00:00.000Z'),
      ),
    ).toBe(127.08);
  });
});
