// Formatting helpers. Change LOCALE and CURRENCY to adapt the app.
const LOCALE = 'es-ES';
const CURRENCY = 'EUR';

const money = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY });
const compact = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 2 });

/** Format an amount received from the API (a decimal string) as currency. */
export const formatMoney = (value) => money.format(Number(value));

export const formatCompact = (value) => compact.format(value);

/** "2026-03-05" -> "05/03/2026", without any time zone conversion. */
export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/** Accepts "2026-03" or "2026-03-01". */
export function formatMonth(value, style = 'long') {
  const [year, month] = value.split('-').map(Number);
  const options = style === 'long' ? { month: 'long', year: 'numeric' } : { month: 'short' };
  return new Intl.DateTimeFormat(LOCALE, options).format(new Date(year, month - 1, 1));
}

const pad = (number) => String(number).padStart(2, '0');

/** Today's local date as "YYYY-MM-DD" (toISOString would use UTC). */
export const today = (now = new Date()) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const currentMonth = (now = new Date()) => today(now).slice(0, 7);

/** A "nice" upper bound for a chart axis: 1, 2, 4, 8 or 10 times a power of ten,
 * so that the quarter marks of the axis are round numbers too. */
export function niceMax(value) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 8, 10].find((step) => step * power >= value) * power;
}

/** Build "?a=1&b=2", leaving out empty values. */
export function queryString(params) {
  const entries = Object.entries(params).filter(([, v]) => v !== '' && v != null);
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
}
