import { z } from 'zod';

export const positiveAmount = z.number().positive('Ingresa un monto mayor a cero');

export const cardSchema = z
  .object({
    name: z.string().trim().min(1, 'El nombre es obligatorio'),
    institution: z.string().trim().min(1, 'El banco es obligatorio'),
    type: z.enum(['credit', 'debit']),
    availableBalance: z.number().min(0, 'El saldo inicial no puede ser negativo'),
    creditLimit: z.number().optional(),
    currentDebt: z.number().min(0, 'La deuda no puede ser negativa'),
    monthlyDebtBase: z.number().min(0, 'La deuda mensual no puede ser negativa').optional(),
    color: z.string().min(1),
    icon: z.string().min(1),
    statementDate: z.string().optional(),
    paymentDueDate: z.string().optional(),
  })
  .superRefine((card, context) => {
    if (card.type === 'credit' && (!card.creditLimit || card.creditLimit <= 0)) {
      context.addIssue({
        code: 'custom',
        path: ['creditLimit'],
        message: 'El credito total es obligatorio',
      });
    }

    if (
      card.type === 'credit' &&
      card.monthlyDebtBase !== undefined &&
      card.monthlyDebtBase > card.currentDebt
    ) {
      context.addIssue({
        code: 'custom',
        path: ['monthlyDebtBase'],
        message: 'La deuda mensual no puede superar la deuda actual',
      });
    }
  });

export const transactionSchema = z.object({
  amount: positiveAmount,
  installments: z.number().int('Usa cuotas completas').min(1, 'Debe existir al menos una cuota').optional(),
  type: z.enum(['income', 'expense', 'debtPayment', 'adjustment']),
  category: z.string().trim().min(1, 'La categoria es obligatoria'),
  description: z.string().trim().min(1, 'La descripcion es obligatoria'),
  date: z.string().trim().min(1, 'La fecha es obligatoria'),
  cardId: z.string().trim().min(1, 'Selecciona una tarjeta'),
  companionId: z.string().optional(),
});

export const companionSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  avatarUri: z.string().trim().optional(),
});

export const paymentSchema = z.object({
  amount: positiveAmount,
  cardId: z.string().trim().min(1, 'Selecciona la tarjeta destino'),
  description: z.string().trim().optional(),
});

export type CardFormValues = z.infer<typeof cardSchema>;
export type TransactionFormValues = z.infer<typeof transactionSchema>;
export type CompanionFormValues = z.infer<typeof companionSchema>;
export type PaymentFormValues = z.infer<typeof paymentSchema>;
