import { DateTime } from 'luxon';

export const scales = { Seconds: 1000000000n, Milliseconds: 1000000n, Microseconds: 1000n, Nanoseconds: 1n };
export type Unit = 'Auto' | keyof typeof scales;
export function timestampText(input: string, unit: Unit, zone: string) {
  const raw = input.trim();
  if (!/^[+-]?\d+$/.test(raw)) throw new Error('Expected an integer timestamp');
  const length = raw.replace(/^[+-]/, '').length;
  const selected =
    unit !== 'Auto'
      ? unit
      : length <= 10
        ? 'Seconds'
        : length <= 13
          ? 'Milliseconds'
          : length <= 16
            ? 'Microseconds'
            : 'Nanoseconds';
  const ns = BigInt(raw) * scales[selected];
  const fraction = ((ns % 1000000000n) + 1000000000n) % 1000000000n;
  const time = DateTime.fromMillis(Number((ns - fraction) / 1000000n), { zone });
  if (!time.isValid) throw new Error('Invalid time zone or timestamp outside date range');
  const places = { Seconds: 0, Milliseconds: 3, Microseconds: 6, Nanoseconds: 9 }[selected];
  const suffix = places ? '.' + String(fraction).padStart(9, '0').slice(0, places) : '';
  return time.toFormat('yyyy-MM-dd HH:mm:ss') + suffix + ' ' + time.toFormat('ZZ');
}

export function dateToEpoch(input: string, zone: string) {
  const text = input
    .trim()
    .replace(/^(\d{4}-\d\d-\d\d) /, '$1T')
    .replace(/ ([+-]\d\d:\d\d)$/, '$1');
  const date = DateTime.fromISO(text, { zone, setZone: true });
  if (!date.isValid || !/^\d{4}-\d\d-\d\d(?:T|$)/.test(text))
    throw new Error('Enter a valid ISO date or date and time');
  if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(text)) {
    if (text.includes('T') && text.slice(11, 16) !== date.toFormat('HH:mm'))
      throw new Error('This local time does not exist. Check the daylight saving transition.');
    if (date.getPossibleOffsets().length > 1)
      throw new Error('This time occurs twice. Include a UTC offset to disambiguate.');
  }
  return date.toMillis();
}

export function batchTimes(input: string, unit: Unit, zone: string, reverse: boolean) {
  return input
    .split(/\r?\n/)
    .map((line, i) => {
      if (!line.trim()) return '';
      try {
        return reverse ? String(dateToEpoch(line, zone)) : timestampText(line, unit, zone);
      } catch (e) {
        return 'Line ' + (i + 1) + ' · ' + (e instanceof Error ? e.message : 'Invalid value');
      }
    })
    .join('\n');
}
