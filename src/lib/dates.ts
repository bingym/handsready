import { DateTime } from 'luxon';

export function calendarDay(value: string) {
  const date = DateTime.fromISO(value, { zone: 'UTC' });
  if (!date.isValid || date.toISODate() !== value) throw new Error('Enter a valid calendar date.');
  return date;
}

export function interval(start: string, end: string) {
  const first = calendarDay(start);
  const last = calendarDay(end);
  const days = last.diff(first, 'days').days;
  const weeks = Math.floor(Math.abs(days) / 7);
  let weekdays = weeks * 5;
  const earlier = days < 0 ? last : first;
  for (let i = 1; i <= Math.abs(days) % 7; i++) {
    if (earlier.plus({ days: i }).weekday <= 5) weekdays++;
  }
  return { days, weeks, remainder: Math.abs(days) % 7, weekdays };
}

export function shiftDate(start: string, amount: string, unit: 'days' | 'weeks' | 'months' | 'years') {
  if (!/^[+-]?\d+$/.test(amount) || !Number.isSafeInteger(Number(amount)))
    throw new Error('Enter a whole number.');
  const result = calendarDay(start).plus({ [unit]: Number(amount) });
  if (!result.isValid || result.year < 1 || result.year > 9999)
    throw new Error('Result outside years 1–9999.');
  return result.toISODate()!;
}
