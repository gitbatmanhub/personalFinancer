export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);

export const formatShortDate = (isoDate: string) =>
  new Intl.DateTimeFormat('es-EC', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(isoDate));

export const toIsoDate = (value = new Date()) => value.toISOString();
