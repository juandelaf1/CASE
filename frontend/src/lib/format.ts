export function formatDate(value: unknown, locale: string) {
  if (!value || typeof value !== 'string') return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
}
export function formatNumber(value: unknown, locale: string, opts?: Intl.NumberFormatOptions) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-ES', opts).format(value);
}
