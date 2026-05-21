export const transactionTypes = [
  { value: 'expense', label: 'Gasto' },
  { value: 'income', label: 'Ingreso' },
  { value: 'debtPayment', label: 'Pago deuda' },
  { value: 'adjustment', label: 'Ajuste' },
] as const;

export const categories = [
  'Comida',
  'Transporte',
  'Servicios',
  'Compras',
  'Pago',
  'Reembolso',
  'Ajuste',
];

export const cardIcons = ['card', 'wallet', 'cash', 'sparkles'];
