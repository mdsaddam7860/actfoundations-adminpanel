import { Currency } from '@/types/api';

export function formatMinorCurrency(amountMinor: number, currency: Currency): string {
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}

export function formatIstDateTime(isoUtc: string | null): string {
  if (!isoUtc) return '—';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoUtc)) + ' IST'
  );
}
